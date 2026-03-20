/**
 * validators/workflowValidator.js
 *
 * Joi schemas for Workflow request bodies.
 */

const Joi = require('joi');

const createWorkflowSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required().messages({
    'string.empty': 'Workflow name is required',
    'string.min':   'Workflow name must be at least 2 characters',
    'string.max':   'Workflow name must be 120 characters or fewer',
  }),
  version: Joi.number().integer().min(1).default(1),
  is_active: Joi.boolean().default(true),
  input_schema: Joi.object().default({}),
  start_step_id: Joi.string()
    .pattern(/^[a-f\d]{24}$/i, 'MongoDB ObjectId')
    .allow(null)
    .default(null),
});

const updateWorkflowSchema = Joi.object({
  name:          Joi.string().trim().min(2).max(120),
  version:       Joi.number().integer().min(1),
  is_active:     Joi.boolean(),
  input_schema:  Joi.object(),
  start_step_id: Joi.string().pattern(/^[a-f\d]{24}$/i, 'MongoDB ObjectId').allow(null),
}).min(1); // require at least one field on updates

module.exports = { createWorkflowSchema, updateWorkflowSchema };
