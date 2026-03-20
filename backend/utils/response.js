/**
 * utils/response.js
 *
 * Standardised response helpers so every endpoint returns a consistent
 * JSON envelope regardless of which controller authored it.
 *
 * Envelope shape:
 *   { success, message, data, pagination? }
 */

/**
 * Send a successful response.
 *
 * @param {object} res         - Express response object
 * @param {*}      data        - Payload to send
 * @param {number} statusCode  - HTTP status (default 200)
 * @param {string} message     - Human-readable message
 * @param {object} [meta]      - Optional extra fields (e.g. pagination)
 */
const sendSuccess = (res, data, statusCode = 200, message = 'Success', meta = {}) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    ...meta,
  });
};

/**
 * Send a created (201) response.
 */
const sendCreated = (res, data, message = 'Resource created successfully') =>
  sendSuccess(res, data, 201, message);

/**
 * Build a standard pagination meta block.
 *
 * @param {number} total
 * @param {number} page
 * @param {number} limit
 */
const buildPagination = (total, page, limit) => ({
  pagination: {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  },
});

module.exports = { sendSuccess, sendCreated, buildPagination };
