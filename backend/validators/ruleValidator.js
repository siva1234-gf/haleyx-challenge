/**
 * validators/ruleValidator.js
 *
 * Joi schemas for Rule request bodies.
 */

const Joi = require('joi');

const objectId = Joi.string().pattern(/^[a-f\d]{24}$/i, 'MongoDB ObjectId');

const createRuleSchema = Joi.object({
  step_id: objectId.required().messages({
    'string.pattern.name': 'step_id must be a valid MongoDB ObjectId',
    'any.required':        'step_id is required',
  }),
  condition: Joi.string().trim().min(1).max(500).required().messages({
    'string.empty':  'condition is required',
    'string.max':    'condition must be 500 characters or fewer',
  }),
  next_step_id: objectId.allow(null).default(null),
  priority: Joi.number().integer().min(0).default(0),
});

const updateRuleSchema = Joi.object({
  condition:    Joi.string().trim().min(1).max(500),
  next_step_id: objectId.allow(null),
  priority:     Joi.number().integer().min(0),
}).min(1);

module.exports = { createRuleSchema, updateRuleSchema };
