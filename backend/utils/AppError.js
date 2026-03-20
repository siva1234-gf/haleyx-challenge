/**
 * utils/AppError.js
 *
 * Custom operational error class. Distinguishes expected errors (bad input,
 * not found, etc.) from programmer mistakes so the global error handler can
 * handle them appropriately and avoid leaking stack traces to clients.
 */

class AppError extends Error {
  /**
   * @param {string} message     - Human-readable error description
   * @param {number} statusCode  - HTTP status code to send to the client
   */
  constructor(message, statusCode) {
    super(message);

    this.statusCode  = statusCode;
    this.status      = String(statusCode).startsWith('4') ? 'fail' : 'error';
    this.isOperational = true; // flag — only operational errors reach the client cleanly

    // Ensure the stack trace starts at the call site, not inside AppError
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
