/**
 * middleware/validate.js
 *
 * Factory function that returns an Express middleware which validates
 * req.body against a provided Joi schema.
 *
 * On failure it throws an AppError(400) with all Joi messages joined,
 * which the global error handler will catch and format correctly.
 *
 * Usage:
 *   const { createWorkflowSchema } = require('../validators/workflowValidator');
 *   router.post('/', validate(createWorkflowSchema), createWorkflow);
 */

const AppError = require('../utils/AppError');

/**
 * @param {import('joi').Schema} schema - Joi schema to validate req.body against
 */
const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, {
    abortEarly:       false, // collect ALL errors, not just the first
    allowUnknown:     false, // reject unexpected fields
    stripUnknown:     true,  // remove unknown fields from req.body silently after validation
  });

  if (error) {
    const message = error.details.map((d) => d.message.replace(/['"]/g, '')).join('; ');
    return next(new AppError(message, 400));
  }

  next();
};

module.exports = validate;
