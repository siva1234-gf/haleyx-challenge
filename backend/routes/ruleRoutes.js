const express = require('express');
const router  = express.Router();

const {
  createRule,
  getRulesByStep,
  getRuleById,
  updateRule,
  deleteRule,
} = require('../controllers/ruleController');

const validate              = require('../middleware/validate');
const { createRuleSchema,
        updateRuleSchema }  = require('../validators/ruleValidator');

// GET  /api/rules?step_id=:step_id  → list rules for a step
// POST /api/rules                   → create a rule
router.route('/')
  .get(getRulesByStep)
  .post(validate(createRuleSchema), createRule);

// GET    /api/rules/:id  → get single rule
// PUT    /api/rules/:id  → update rule
// DELETE /api/rules/:id  → delete rule
router.route('/:id')
  .get(getRuleById)
  .put(validate(updateRuleSchema), updateRule)
  .delete(deleteRule);

module.exports = router;
