const express = require('express');
const router  = express.Router({ mergeParams: true });

const {
  createStep,
  getStepsByWorkflow,
  updateStep,
  deleteStep,
} = require('../controllers/stepController');

const validate = require('../middleware/validate');
const {
  createStepSchema,
  updateStepSchema,
} = require('../validators/stepValidator');

// POST /api/v1/workflows/:workflow_id/steps  → create (validated)
// GET  /api/v1/workflows/:workflow_id/steps  → list
router.route('/').get(getStepsByWorkflow).post(validate(createStepSchema), createStep);

// PUT    /api/v1/steps/:id  → update (validated)
// DELETE /api/v1/steps/:id  → delete
router.route('/:id').put(validate(updateStepSchema), updateStep).delete(deleteStep);

module.exports = router;
