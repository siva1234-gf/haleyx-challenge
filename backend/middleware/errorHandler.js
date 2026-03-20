const AppError = require('../utils/AppError');
const logger   = require('../utils/logger');

/**
 * Global error-handling middleware.
 *
 * Handles:
 *   - AppError (operational) — status from the error itself
 *   - Mongoose CastError     — invalid ObjectId → 400
 *   - Mongoose ValidationError → field-level messages → 400
 *   - Mongoose duplicate key  → 409
 *   - JWT errors             → 401
 *   - Everything else        → 500 (stack hidden in production)
 */
const errorHandler = (err, req, res, next) => {
  // Default to 500 / 'error' unless the error specifies otherwise
  let statusCode = err.statusCode || 500;
  let message    = err.message    || 'Internal Server Error';
  let isOperational = err.isOperational || false;

  // ── Mongoose: bad ObjectId ────────────────────────────────────────────
  if (err.name === 'CastError') {
    statusCode    = 400;
    message       = `Invalid value for field "${err.path}": ${err.value}`;
    isOperational = true;
  }

  // ── Mongoose: schema validation failure ───────────────────────────────
  if (err.name === 'ValidationError') {
    statusCode    = 400;
    message       = Object.values(err.errors).map((e) => e.message).join('; ');
    isOperational = true;
  }

  // ── Mongoose: duplicate unique key ────────────────────────────────────
  if (err.code === 11000) {
    statusCode    = 409;
    const fields  = Object.keys(err.keyValue || {}).join(', ');
    message       = `Duplicate value for field(s): ${fields}`;
    isOperational = true;
  }

  // ── JWT: expired or invalid token (future auth layer) ─────────────────
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode    = 401;
    message       = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
    isOperational = true;
  }

  // ── Logging ───────────────────────────────────────────────────────────
  if (!isOperational) {
    // Programmer/unexpected error — log full stack
    logger.error(`[UNHANDLED] ${statusCode} ${req.method} ${req.originalUrl} — ${err.stack}`);
  } else if (process.env.NODE_ENV === 'development') {
    logger.error(`[ERROR] ${statusCode} ${req.method} ${req.originalUrl} — ${message}`);
  }

  // ── Response ──────────────────────────────────────────────────────────
  res.status(statusCode).json({
    success: false,
    message,
    // Only expose stack in development and for non-production-safe errors
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
