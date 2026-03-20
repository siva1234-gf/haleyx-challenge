/**
 * workflowApi.js — re-exports from the unified api.js service.
 * Existing imports (e.g. import { getWorkflows } from '../api/workflowApi')
 * continue to work without any changes in the page components.
 */
export {
  getWorkflows,
  getWorkflow,
  createWorkflow,
  updateWorkflow,
  deleteWorkflow,
} from './api';
