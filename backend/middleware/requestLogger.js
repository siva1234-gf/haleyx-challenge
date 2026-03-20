/**
 * middleware/requestLogger.js
 *
 * Logs every incoming HTTP request with method, URL, status, and duration.
 * Uses morgan in dev mode (coloured, concise) and combined format for production
 * (Apache-style, suitable for log aggregators like Datadog / CloudWatch).
 */

const morgan = require('morgan');

const requestLogger =
  process.env.NODE_ENV === 'production'
    ? morgan('combined')   // structured log line for log aggregators
    : morgan('dev');       // coloured, concise output for local dev

module.exports = requestLogger;
