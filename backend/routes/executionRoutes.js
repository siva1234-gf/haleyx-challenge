const express = require('express');
const router  = express.Router();

const {
  startExecution,
  getAllExecutions,
  getExecutionById,
} = require('../controllers/executionController');

// POST   /api/executions/run/:workflow_id  → trigger a workflow run
router.post('/run/:workflow_id', startExecution);

// GET    /api/executions                   → list all (query: workflow_id, status, page, limit)
// GET    /api/executions/:id               → single execution + full log
router.route('/').get(getAllExecutions);
router.route('/:id').get(getExecutionById);

module.exports = router;
