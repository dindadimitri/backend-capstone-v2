const { submitDeliverableService, getGroupDeliverables } = require("../services/deliverableService");
const { sendErrorResponse, sendResponse } = require("../utils/response");

/**
 * Submit deliverable
 */
async function submitDeliverable(req, res) {
  const { document_type, file_path, description } = req.body || {};

  // Validate input
  const errorFields = {};
  if (!document_type) errorFields.document_type = "Document type is required.";
  if (!file_path) errorFields.file_path = "File path is required.";

  if (Object.keys(errorFields).length > 0) {
    return sendErrorResponse(res, 400, "Deliverable data is incomplete.", "VALIDATION_FAILED", errorFields);
  }

  try {
    const deliverable = await submitDeliverableService(req.user.userId, {
      document_type,
      file_path,
      description,
    });
    return sendResponse(res, 201, "Deliverable submitted successfully.", deliverable);
  } catch (err) {
    const status = err.code === "NO_GROUP" ? 400 : 500;
    return sendErrorResponse(res, status, err.message || "Failed to submit deliverable.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

module.exports = { submitDeliverable };
