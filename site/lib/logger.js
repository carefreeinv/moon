/**
 * Simple structured logger for the Express server.
 * Writes JSON lines to stdout for easy parsing and centralization.
 */

'use strict';

const fs = require('fs');

/**
 * Format a log entry as JSON
 */
function formatLog(level, message, meta = {}) {
  return JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    message,
    ...meta,
  });
}

/**
 * Logger instance
 */
const logger = {
  info(message, meta) {
    console.log(formatLog('info', message, meta));
  },
  warn(message, meta) {
    console.warn(formatLog('warn', message, meta));
  },
  error(message, meta) {
    console.error(formatLog('error', message, meta));
  },
  debug(message, meta) {
    if (process.env.DEBUG === '1') {
      console.log(formatLog('debug', message, meta));
    }
  },
};

module.exports = logger;
