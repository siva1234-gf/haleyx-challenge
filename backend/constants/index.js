/**
 * constants/index.js
 *
 * Single source of truth for all enums and magic values used across
 * the application. Import from here instead of scattering string literals.
 */

const STEP_TYPES = Object.freeze({
  TASK:         'task',
  APPROVAL:     'approval',
  NOTIFICATION: 'notification',
});

const EXECUTION_STATUS = Object.freeze({
  PENDING:   'pending',
  RUNNING:   'running',
  PAUSED:    'paused',
  COMPLETED: 'completed',
  FAILED:    'failed',
});

const LOG_STATUS = Object.freeze({
  SUCCESS: 'success',
  FAILED:  'failed',
  SKIPPED: 'skipped',
});

/** Hard cap on steps per execution — prevents runaway / cyclic workflows. */
const MAX_STEPS_PER_EXECUTION = 100;

/** Default pagination values. */
const PAGINATION = Object.freeze({
  DEFAULT_PAGE:  1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT:     100,
});

module.exports = {
  STEP_TYPES,
  EXECUTION_STATUS,
  LOG_STATUS,
  MAX_STEPS_PER_EXECUTION,
  PAGINATION,
};
