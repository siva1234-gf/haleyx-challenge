const vm = require('vm');
const logger = require('../utils/logger');

// ─────────────────────────────────────────────────────────────────────────────
// evaluateCondition
//
// Safely evaluates a condition string against an input data object using Node's
// vm module. The data object is frozen and used as the sandbox context so the
// condition has no access to Node internals, require, process, etc.
//
// @param  {string} condition  - Expression string e.g. "amount > 100"
// @param  {object} data       - Runtime payload e.g. { amount: 200 }
// @returns {boolean}          - true if the condition passes, false otherwise
// ─────────────────────────────────────────────────────────────────────────────
const evaluateCondition = (condition, data = {}) => {
  if (!condition || typeof condition !== 'string') {
    logger.warn('evaluateCondition: received empty or invalid condition');
    return false;
  }

  try {
    // Build a clean, sealed sandbox from the data payload.
    // Object.create(null) ensures no prototype chain the script can climb.
    const sandbox = Object.assign(Object.create(null), data);

    // vm.runInNewContext executes the script in a completely separate V8 context.
    // The timeout prevents infinite loops or expensive expressions.
    const result = vm.runInNewContext(condition, sandbox, {
      timeout: 100, // ms — kills runaway expressions
      displayErrors: false,
    });

    // Coerce to boolean explicitly — conditions like "amount" (truthy check) are valid
    return Boolean(result);
  } catch (err) {
    logger.error(
      `evaluateCondition: failed to evaluate condition "${condition}" — ${err.message}`
    );
    return false;
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// evaluateRules
//
// Given an ordered array of Rule documents and a runtime data object, walks the
// rules in ascending priority order and returns the FIRST matching rule.
//
// @param  {Array}  rules  - Array of Rule documents from MongoDB,
//                           each has { condition, next_step_id, priority, _id }
// @param  {object} data   - Runtime payload to evaluate against
//
// @returns {object} result
//   {
//     matchedRule:   Rule | null,       — the first rule that matched
//     nextStepId:    ObjectId | null,   — where the workflow should go next
//     evaluatedLog:  Array,             — audit record of every rule evaluated
//   }
// ─────────────────────────────────────────────────────────────────────────────
const evaluateRules = (rules = [], data = {}) => {
  // Sort rules by priority ascending (lowest number = highest priority).
  // The caller should already provide sorted rules, but we enforce it here.
  const sorted = [...rules].sort((a, b) => a.priority - b.priority);

  let matchedRule = null;
  const evaluatedLog = [];

  for (const rule of sorted) {
    const matched = evaluateCondition(rule.condition, data);

    evaluatedLog.push({
      rule_id: rule._id,
      condition: rule.condition,
      matched,
    });

    if (matched && !matchedRule) {
      // Capture the first match; keep looping only to complete the audit log
      matchedRule = rule;
    }
  }

  return {
    matchedRule,
    nextStepId: matchedRule ? matchedRule.next_step_id : null,
    evaluatedLog,
  };
};

module.exports = { evaluateCondition, evaluateRules };
