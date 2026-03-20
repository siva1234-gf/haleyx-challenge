/**
 * Seed Script — Expense Approval Workflow
 *
 * Creates a complete, ready-to-execute workflow with steps and rules.
 *
 * Usage (once Node.js is installed):
 *   node scripts/seed.js
 *
 * Safe to re-run — clears previous seed data for this workflow name
 * before inserting fresh records.
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');

const Workflow = require('../models/Workflow');
const Step     = require('../models/Step');
const Rule     = require('../models/Rule');

// ─── Helpers ─────────────────────────────────────────────────────────────────

const log  = (msg)     => console.log(`  ✔  ${msg}`);
const warn = (msg)     => console.warn(`  ⚠  ${msg}`);
const head = (title)   => console.log(`\n── ${title} ${'─'.repeat(50 - title.length)}`);
const divider = ()     => console.log('─'.repeat(54));

// ─── Seed Definition ──────────────────────────────────────────────────────────

const WORKFLOW_NAME = 'Expense Approval Workflow';

/**
 * Step definitions.
 * 'key' is used internally to wire up rule next_step references.
 */
const STEP_DEFINITIONS = [
  {
    key:       'manager_approval',
    name:      'Manager Approval',
    step_type: 'approval',
    order:     1,
    metadata:  {
      description: 'First-level approval by the direct manager',
      auto_approve: false,
    },
  },
  {
    key:       'finance_notification',
    name:      'Finance Notification',
    step_type: 'notification',
    order:     2,
    metadata:  {
      description: 'Notify the Finance team of high-priority, high-amount expenses',
      channel:     'email',
    },
  },
  {
    key:       'ceo_approval',
    name:      'CEO Approval',
    step_type: 'approval',
    order:     3,
    metadata:  {
      description: 'Final sign-off for low-amount expenses routed to the CEO',
      auto_approve: false,
    },
  },
  {
    key:       'task_rejection',
    name:      'Task Rejection',
    step_type: 'task',
    order:     4,
    metadata:  {
      description: 'Reject the expense and notify the submitter',
      action:      'reject_and_notify',
    },
  },
];

/**
 * Rule definitions attached to the Manager Approval step.
 * 'next_step_key' maps to a step key above.
 * Lower priority number = evaluated first.
 *
 * Flow:
 *   amount > 100 && priority == "High"  →  Finance Notification   (priority 1)
 *   amount <= 100                        →  CEO Approval           (priority 2)
 *   DEFAULT (true)                       →  Task Rejection         (priority 3)
 */
const RULE_DEFINITIONS = [
  {
    step_key:      'manager_approval',
    condition:     'amount > 100 && priority == "High"',
    next_step_key: 'finance_notification',
    priority:      1,
  },
  {
    step_key:      'manager_approval',
    condition:     'amount <= 100',
    next_step_key: 'ceo_approval',
    priority:      2,
  },
  {
    step_key:      'manager_approval',
    condition:     'true',          // DEFAULT — always matches if above rules fail
    next_step_key: 'task_rejection',
    priority:      3,
  },
];

// ─── Seed Function ────────────────────────────────────────────────────────────

const seed = async () => {
  await connectDB();

  divider();
  console.log('  WORKFLOW AUTOMATION ENGINE — SEED SCRIPT');
  console.log(`  ${new Date().toISOString()}`);
  divider();

  // ── Cleanup: remove previous records for this workflow ──────────────────────
  head('Cleanup');

  const existingWorkflow = await Workflow.findOne({ name: WORKFLOW_NAME });

  if (existingWorkflow) {
    const existingSteps = await Step.find({ workflow_id: existingWorkflow._id });
    const stepIds = existingSteps.map((s) => s._id);

    await Rule.deleteMany({ step_id: { $in: stepIds } });
    log(`Deleted rules for ${stepIds.length} step(s)`);

    await Step.deleteMany({ workflow_id: existingWorkflow._id });
    log(`Deleted ${existingSteps.length} step(s)`);

    await Workflow.findByIdAndDelete(existingWorkflow._id);
    log('Deleted existing workflow');
  } else {
    warn('No existing workflow found — skipping cleanup');
  }

  // ── 1. Create Workflow (without start_step_id for now) ──────────────────────
  head('Creating Workflow');

  const workflow = await Workflow.create({
    name:         WORKFLOW_NAME,
    version:      1,
    is_active:    true,
    input_schema: {
      amount:   { type: 'number',  required: true  },
      priority: { type: 'string',  required: true  },  // "High" | "Normal" | "Low"
      reason:   { type: 'string',  required: false },
    },
  });

  log(`Workflow created — id: ${workflow._id}`);

  // ── 2. Create Steps ─────────────────────────────────────────────────────────
  head('Creating Steps');

  /**
   * stepMap: key → Mongoose Step document
   * Used to resolve next_step_key references when creating rules.
   */
  const stepMap = {};

  for (const def of STEP_DEFINITIONS) {
    const step = await Step.create({
      workflow_id: workflow._id,
      name:        def.name,
      step_type:   def.step_type,
      order:       def.order,
      metadata:    def.metadata,
    });
    stepMap[def.key] = step;
    log(`Step [${def.order}] "${def.name}" (${def.step_type}) — id: ${step._id}`);
  }

  // ── 3. Set start_step_id on the Workflow ────────────────────────────────────
  head('Setting Start Step');

  await Workflow.findByIdAndUpdate(workflow._id, {
    start_step_id: stepMap['manager_approval']._id,
  });

  log(
    `start_step_id → "${stepMap['manager_approval'].name}" (${stepMap['manager_approval']._id})`
  );

  // ── 4. Create Rules ─────────────────────────────────────────────────────────
  head('Creating Rules');

  for (const def of RULE_DEFINITIONS) {
    const parentStep = stepMap[def.step_key];
    const nextStep   = stepMap[def.next_step_key];

    const rule = await Rule.create({
      step_id:      parentStep._id,
      condition:    def.condition,
      next_step_id: nextStep._id,
      priority:     def.priority,
    });

    log(
      `Rule [priority ${def.priority}]: "${def.condition}"` +
      `  →  "${nextStep.name}" — id: ${rule._id}`
    );
  }

  // ── Summary ─────────────────────────────────────────────────────────────────
  head('Seed Complete');
  console.log();
  console.log('  Workflow Execution Flow:');
  console.log();
  console.log('  [START] Manager Approval');
  console.log('      │');
  console.log('      ├─ amount > 100 && priority == "High"  →  Finance Notification  (end)');
  console.log('      ├─ amount <= 100                        →  CEO Approval          (end)');
  console.log('      └─ DEFAULT (true)                       →  Task Rejection        (end)');
  console.log();
  console.log('  Example POST body to trigger this workflow:');
  console.log('  POST /api/executions/run/' + workflow._id);
  console.log('  {');
  console.log('    "data": { "amount": 250, "priority": "High", "reason": "Team offsite" }');
  console.log('  }');
  console.log();
  divider();

  await mongoose.disconnect();
  console.log('  MongoDB disconnected. Seed finished.\n');
  process.exit(0);
};

// ─── Run ──────────────────────────────────────────────────────────────────────

seed().catch((err) => {
  console.error('\n  ❌ Seed failed:', err.message);
  mongoose.disconnect();
  process.exit(1);
});
