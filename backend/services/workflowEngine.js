const Workflow     = require('../models/Workflow');
const Step         = require('../models/Step');
const Rule         = require('../models/Rule');
const Execution    = require('../models/Execution');
const ExecutionLog = require('../models/ExecutionLog');

const { evaluateRules }            = require('./ruleEngineService');
const logger                       = require('../utils/logger');
const AppError                     = require('../utils/AppError');
const { EXECUTION_STATUS, LOG_STATUS, MAX_STEPS_PER_EXECUTION } = require('../constants');

// ─── Step Type Handlers ───────────────────────────────────────────────────────
// Each handler receives the Step document and the live data payload.
// Its return value is shallow-merged into the execution data object so
// downstream steps and rules can reference the output.
//
// Swap these for real integrations (HTTP calls, queue messages, approval
// webhooks) without touching the engine loop.

const stepHandlers = {
  /** task — general-purpose action step. */
  [require('../constants').STEP_TYPES.TASK]: async (step) => {
    logger.info(`  [TASK] Executing "${step.name}"`);
    return { [`${step.name}_executed`]: true };
  },

  /**
   * approval — human-in-the-loop gate.
   * Auto-approves by default; set step.metadata.auto_approve = false
   * to pause and wait for an external callback (future enhancement).
   */
  [require('../constants').STEP_TYPES.APPROVAL]: async (step) => {
    logger.info(`  [APPROVAL] Processing "${step.name}"`);
    const approved = step.metadata?.auto_approve !== false;
    return { [`${step.name}_approved`]: approved };
  },

  /** notification — extend to call SendGrid, Slack, webhooks, etc. */
  [require('../constants').STEP_TYPES.NOTIFICATION]: async (step) => {
    logger.info(`  [NOTIFICATION] Sending "${step.name}"`);
    return { [`${step.name}_notified`]: true };
  },
};

// ─── executeStep ─────────────────────────────────────────────────────────────
const executeStep = async (step, data) => {
  const handler = stepHandlers[step.step_type];

  if (!handler) {
    throw new AppError(
      `No handler registered for step_type "${step.step_type}" (step: ${step._id})`, 500
    );
  }

  return handler(step, data);
};

// ─── runWorkflow ──────────────────────────────────────────────────────────────
/**
 * Executes a complete workflow from its start step to completion.
 *
 * @param  {string} workflowId  – MongoDB ObjectId string
 * @param  {object} inputData   – Initial runtime payload from the caller
 * @returns {Execution}         – Final sealed Execution document
 */
const runWorkflow = async (workflowId, inputData = {}) => {
  // ── 1. Load & validate workflow ─────────────────────────────────────
  const workflow = await Workflow.findById(workflowId);

  if (!workflow) {
    throw new AppError(`Workflow not found: ${workflowId}`, 404);
  }
  if (!workflow.is_active) {
    throw new AppError(`Workflow "${workflow.name}" is inactive and cannot be executed`, 422);
  }
  if (!workflow.start_step_id) {
    throw new AppError(`Workflow "${workflow.name}" has no start step configured`, 422);
  }

  // ── 2. Resolve start step ────────────────────────────────────────────
  const startStep = await Step.findById(workflow.start_step_id);
  if (!startStep) {
    throw new AppError(
      `Start step ${workflow.start_step_id} not found for workflow "${workflow.name}"`, 422
    );
  }

  // ── 3. Create Execution record ───────────────────────────────────────
  const execution = await Execution.create({
    workflow_id:     workflowId,
    status:          EXECUTION_STATUS.RUNNING,
    data:            inputData,
    current_step_id: startStep._id,
    started_at:      new Date(),
  });

  logger.info(`▶ Execution [${execution._id}] — Workflow: "${workflow.name}"`);

  // ── 4. Engine loop ───────────────────────────────────────────────────
  let currentStep  = startStep;
  let currentData  = { ...inputData };
  let stepCount    = 0;
  const visitedIds = new Set(); // cycle detection

  try {
    while (currentStep) {
      // Guard: step limit
      if (stepCount >= MAX_STEPS_PER_EXECUTION) {
        throw new AppError(
          `Execution [${execution._id}] exceeded MAX_STEPS (${MAX_STEPS_PER_EXECUTION}). ` +
          `Possible cycle detected.`, 422
        );
      }

      // Guard: cycle detection
      const stepKey = currentStep._id.toString();
      if (visitedIds.has(stepKey)) {
        throw new AppError(
          `Cycle detected at step "${currentStep.name}" (${currentStep._id}) ` +
          `in execution [${execution._id}]`, 422
        );
      }
      visitedIds.add(stepKey);
      stepCount++;

      logger.info(`  Step ${stepCount}: "${currentStep.name}" [${currentStep.step_type}]`);

      // a. Execute step → merge result into data
      const stepResult = await executeStep(currentStep, currentData);
      currentData = { ...currentData, ...stepResult };

      // b. Fetch this step's rules sorted by priority ASC
      const rules = await Rule.find({ step_id: currentStep._id }).sort({ priority: 1 });

      // c. Evaluate rules
      const { matchedRule, nextStepId, evaluatedLog } = evaluateRules(rules, currentData);

      logger.info(
        matchedRule
          ? `    ✓ Rule matched: "${matchedRule.condition}" → ${nextStepId}`
          : `    ✗ No rule matched — workflow will end after this step`
      );

      // d. Resolve next step name for the log (single query, cached)
      let nextStepName = null;
      if (nextStepId) {
        const nextStepDoc = await Step.findById(nextStepId).select('name');
        nextStepName = nextStepDoc?.name ?? null;
      }

      // e. Write ExecutionLog entry
      await ExecutionLog.create({
        execution_id:    execution._id,
        step_name:       currentStep.name,
        status:          LOG_STATUS.SUCCESS,
        evaluated_rules: evaluatedLog,
        next_step:       nextStepName,
      });

      // f. Advance Execution document
      await Execution.findByIdAndUpdate(execution._id, {
        current_step_id: nextStepId ?? null,
        data:            currentData,
      });

      // g. Resolve next step or break
      if (!nextStepId) {
        currentStep = null;
      } else {
        currentStep = await Step.findById(nextStepId);
        if (!currentStep) {
          throw new AppError(
            `Rule pointed to next_step_id ${nextStepId} which does not exist ` +
            `(execution: ${execution._id})`, 500
          );
        }
      }
    }

    // ── 5a. Seal Execution as completed ──────────────────────────────
    const completed = await Execution.findByIdAndUpdate(
      execution._id,
      { status: EXECUTION_STATUS.COMPLETED, data: currentData, ended_at: new Date() },
      { new: true }
    );

    logger.info(`✅ Execution [${execution._id}] completed — ${stepCount} step(s)`);
    return completed;

  } catch (err) {
    // ── 5b. Seal Execution as failed ─────────────────────────────────
    logger.error(`❌ Execution [${execution._id}] failed — ${err.message}`);

    if (currentStep) {
      await ExecutionLog.create({
        execution_id:    execution._id,
        step_name:       currentStep.name,
        status:          LOG_STATUS.FAILED,
        evaluated_rules: [],
        next_step:       null,
      }).catch(() => {});
    }

    const failed = await Execution.findByIdAndUpdate(
      execution._id,
      { status: EXECUTION_STATUS.FAILED, data: currentData, ended_at: new Date() },
      { new: true }
    );

    const engineErr      = new Error(err.message);
    engineErr.execution  = failed;
    engineErr.statusCode = err.statusCode || 500;
    throw engineErr;
  }
};

module.exports = { runWorkflow };
