/**
 * validators/stepValidator.js
 *
 * Joi schemas for Step request bodies.
 */

const Joi = require('joi');
const { STEP_TYPES } = require('../constants');

const createStepSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required().messages({
    'string.empty': 'Step name is required',
    'string.min':   'Step name must be at least 2 characters',
  }),
  step_type: Joi.string()
    .valid(...Object.values(STEP_TYPES))
    .required()
    .messages({
      'any.only': `step_type must be one of: ${Object.values(STEP_TYPES).join(', ')}`,
      'any.required': 'step_type is required',
    }),
  order: Joi.number().integer().min(0).required().messages({
    'number.base':    'order must be a non-negative integer',
    'any.required':   'order is required',
  }),
  metadata: Joi.object().default({}),
});

const updateStepSchema = Joi.object({
  name:      Joi.string().trim().min(2).max(120),
  step_type: Joi.string().valid(...Object.values(STEP_TYPES)),
  order:     Joi.number().integer().min(0),
  metadata:  Joi.object(),
}).min(1);

module.exports = { createStepSchema, updateStepSchema };
