import axios from 'axios';

// 🔥 DIRECT FIX (NO ENV CONFUSION)
const BASE_URL = 'http://127.0.0.1:5000/api/v1';

const client = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Response interceptor
client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

// Helper
const clean = (obj) =>
  Object.fromEntries(
    Object.entries(obj).filter(
      ([, v]) => v !== undefined && v !== null && v !== ''
    )
  );

// ================= WORKFLOWS =================
const getWorkflows = (params = {}) =>
  client.get('/workflows', { params: clean(params) });

const getWorkflow = (id) =>
  client.get(`/workflows/${id}`);

const createWorkflow = (body) =>
  client.post('/workflows', body);

const updateWorkflow = (id, body) =>
  client.put(`/workflows/${id}`, body);

const deleteWorkflow = (id) =>
  client.delete(`/workflows/${id}`);

// ================= STEPS =================
const getSteps = (workflowId) =>
  client.get(`/workflows/${workflowId}/steps`);

const addStep = (workflowId, body) =>
  client.post(`/workflows/${workflowId}/steps`, body);

const updateStep = (stepId, body) =>
  client.put(`/steps/${stepId}`, body);

const deleteStep = (stepId) =>
  client.delete(`/steps/${stepId}`);

// ================= RULES =================
const getRules = (stepId) =>
  client.get('/rules', { params: { step_id: stepId } });

const addRule = (stepId, body) =>
  client.post('/rules', { step_id: stepId, ...body });

const updateRule = (ruleId, body) =>
  client.put(`/rules/${ruleId}`, body);

const deleteRule = (ruleId) =>
  client.delete(`/rules/${ruleId}`);

// ================= EXECUTIONS =================
const executeWorkflow = (workflowId, inputData = {}) =>
  client.post(`/executions/run/${workflowId}`, { data: inputData });

const getExecutions = (params = {}) =>
  client.get('/executions', { params: clean(params) });

const getExecution = (executionId) =>
  client.get(`/executions/${executionId}`);

// ================= HEALTH =================
const healthCheck = () =>
  axios
    .get('http://127.0.0.1:5000/health')
    .then((r) => r.data);

// ================= EXPORT =================
const api = {
  getWorkflows,
  getWorkflow,
  createWorkflow,
  updateWorkflow,
  deleteWorkflow,
  getSteps,
  addStep,
  updateStep,
  deleteStep,
  getRules,
  addRule,
  updateRule,
  deleteRule,
  executeWorkflow,
  getExecutions,
  getExecution,
  healthCheck,
};

export default api;