const { getAllBatches, getBatchDetails, getBatchInformation } = require("../services/adminService");
const { sendErrorResponse, sendResponse } = require("../utils/response");

/**
 * Get all batches
 */
async function listBatches(req, res) {
  try {
    const batches = await getAllBatches();
    return sendResponse(res, 200, "Batches retrieved successfully.", batches);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve batches.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Get batch details
 */
async function getBatchDetailsController(req, res) {
  const { batchId } = req.params;

  if (!batchId) {
    return sendErrorResponse(res, 400, "Batch ID is required.", "MISSING_PARAM");
  }

  try {
    const batch = await getBatchDetails(batchId);
    return sendResponse(res, 200, "Batch retrieved successfully.", batch);
  } catch (err) {
    const status = err.code === "NOT_FOUND" ? 404 : 500;
    return sendErrorResponse(res, status, err.message || "Failed to retrieve batch.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Get batch information
 */
async function getBatchInformationController(req, res) {
  const { batchId } = req.params;

  if (!batchId) {
    return sendErrorResponse(res, 400, "Batch ID is required.", "MISSING_PARAM");
  }

  try {
    const info = await getBatchInformation(batchId);
    return sendResponse(res, 200, "Information retrieved successfully.", info);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve information.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

module.exports = {
  listBatches,
  getBatchDetailsController,
  getBatchInformationController,
};
