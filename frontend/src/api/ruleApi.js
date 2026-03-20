/**
 * ruleApi.js — re-exports from the unified api.js service.
 */
export {
  getRules,
  addRule   as createRule,
  addRule,
  updateRule,
  deleteRule,
} from './api';
