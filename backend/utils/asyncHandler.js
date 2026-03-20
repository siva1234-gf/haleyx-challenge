/**
 * utils/asyncHandler.js
 *
 * Wraps an async Express route handler so that any rejected promise is
 * automatically forwarded to next(err), removing the need for try/catch
 * boilerplate in every controller function.
 *
 * Usage:
 *   const asyncHandler = require('../utils/asyncHandler');
 *   router.get('/', asyncHandler(async (req, res) => { ... }));
 */

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
