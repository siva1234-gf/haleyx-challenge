/**
 * middleware/rateLimiter.js
 *
 * Applies a sliding-window rate limit to all API routes to protect against
 * abuse and brute-force attacks.
 *
 * Separate, stricter limits are exported for sensitive endpoints
 * (e.g. execution triggers) if needed.
 */

const rateLimit = require('express-rate-limit');

/** General API rate limit — 100 requests per 15 minutes per IP. */
const apiLimiter = rateLimit({
  windowMs:         15 * 60 * 1000, // 15 minutes
  max:              100,
  standardHeaders:  true,   // Return rate limit info in RateLimit-* headers
  legacyHeaders:    false,
  message: {
    success:  false,
    message:  'Too many requests from this IP. Please try again after 15 minutes.',
  },
});

/** Stricter limit for execution triggers — 20 runs per 15 minutes per IP. */
const executionLimiter = rateLimit({
  windowMs:         15 * 60 * 1000,
  max:              20,
  standardHeaders:  true,
  legacyHeaders:    false,
  message: {
    success:  false,
    message:  'Execution rate limit exceeded. Please wait before triggering more runs.',
  },
});

module.exports = { apiLimiter, executionLimiter };
