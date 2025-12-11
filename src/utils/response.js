/**
 * Standard response format
 * @param {object} res - Express response object
 * @param {number} status - HTTP status code
 * @param {string} message - Response message
 * @param {any} data - Response data
 * @param {object} error - Error object
 */
function sendResponse(res, status, message, data = null, error = null) {
  const response = {
    message,
    meta: { timestamp: new Date().toISOString() },
  };

  if (data !== null) {
    response.data = data;
  }

  if (error !== null) {
    response.error = error;
  }

  return res.status(status).json(response);
}

/**
 * Error response
 * @param {object} res - Express response object
 * @param {number} status - HTTP status code
 * @param {string} message - Error message
 * @param {string} code - Error code
 * @param {object} fields - Field-specific errors
 */
function sendErrorResponse(res, status, message, code, fields = {}) {
  const error = { code };

  if (Object.keys(fields).length > 0) {
    error.fields = fields;
  }

  return sendResponse(res, status, message, null, error);
}

module.exports = {
  sendResponse,
  sendErrorResponse,
};
