const { submitWorksheetService, getUserWorksheets } = require("../services/worksheetService");
const { sendErrorResponse, sendResponse } = require("../utils/response");

/**
 * Submit worksheet
 */
async function submitWorksheet(req, res) {
  const { group_ref, batch_id, activity_description, proof_url, period_start, period_end } = req.body || {};

  // Validate input
  const errorFields = {};
  if (!group_ref) errorFields.group_ref = "Group reference is required.";
  if (!batch_id) errorFields.batch_id = "Batch ID is required.";
  if (!activity_description) errorFields.activity_description = "Activity description is required.";

  if (Object.keys(errorFields).length > 0) {
    return sendErrorResponse(res, 400, "Worksheet data is incomplete.", "VALIDATION_FAILED", errorFields);
  }

  try {
    const worksheet = await submitWorksheetService(req.user.userId, {
      group_ref,
      batch_id,
      activity_description,
      proof_url,
      period_start,
      period_end,
    });
    return sendResponse(res, 201, "Worksheet berhasil dikumpulkan.", worksheet);
  } catch (err) {
    const status = err.code === "NOT_MEMBER" ? 403 : 500;
    return sendErrorResponse(res, status, err.message || "Failed to submit worksheet.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Get user's worksheets
 */
async function getMyWorksheets(req, res) {
  try {
    const worksheets = await getUserWorksheets(req.user.userId);
    return sendResponse(res, 200, "Berhasil mengambil riwayat worksheet.", worksheets);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve worksheets.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

module.exports = { submitWorksheet, getMyWorksheets };
