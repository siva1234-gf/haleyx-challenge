const express = require('express');
const router  = express.Router();

const stepRoutes = require('./stepRoutes');

const {
  createWorkflow,
  getAllWorkflows,
  getWorkflowById,
  updateWorkflow,
  deleteWorkflow,
} = require('../controllers/workflowController');

const validate = require('../middleware/validate');
const {
  createWorkflowSchema,
  updateWorkflowSchema,
} = require('../validators/workflowValidator');

// POST   /api/v1/workflows   → create (validated)
// GET    /api/v1/workflows   → list (paginated)
router.route('/')
  .get(getAllWorkflows)
  .post(validate(createWorkflowSchema), createWorkflow);

// GET    /api/v1/workflows/:id  → detail
// PUT    /api/v1/workflows/:id  → update (validated)
// DELETE /api/v1/workflows/:id  → delete
router.route('/:id')
  .get(getWorkflowById)
  .put(validate(updateWorkflowSchema), updateWorkflow)
  .delete(deleteWorkflow);

// ── Nested step resource ────────────────────────────────────────────────────
// POST /api/v1/workflows/:workflow_id/steps
// GET  /api/v1/workflows/:workflow_id/steps
router.use('/:workflow_id/steps', stepRoutes);

module.exports = router;
