const {
  getAllBatches,
  getBatchDetails,
  getBatchInformation,
  listAllGroups,
  validateGroup,
  createGroup,
  listDeliverables,
  listAllWorksheets,
  validateWorksheet,
  exportFeedbackData,
  setCompositionRules,
  updateStudentLearningPath,
} = require("../services/adminService");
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

/**
 * List all groups
 */
async function listAllGroupsController(req, res) {
  try {
    const groups = await listAllGroups();
    return sendResponse(res, 200, "Berhasil mengambil semua grup.", groups);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve groups.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Validate group
 */
async function validateGroupController(req, res) {
  const { groupId } = req.params;
  const { status, rejection_reason } = req.body || {};

  if (!status) {
    return sendErrorResponse(res, 400, "Status is required.", "VALIDATION_FAILED", { status: "Required" });
  }

  try {
    const result = await validateGroup(groupId, { status, rejection_reason });
    const statusText = status === "accepted" ? "accepted" : "rejected";
    return sendResponse(res, 200, `Grup berhasil divalidasi sebagai ${statusText}.`, result);
  } catch (err) {
    const status = err.code === "INVALID_STATUS" ? 400 : 500;
    return sendErrorResponse(res, status, err.message || "Failed to validate group.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Create group (manual)
 */
async function createGroupController(req, res) {
  const { group_name, batch_id } = req.body || {};

  if (!group_name || !batch_id) {
    return sendErrorResponse(res, 400, "Group name and batch ID are required.", "VALIDATION_FAILED", {
      group_name: !group_name ? "Required" : undefined,
      batch_id: !batch_id ? "Required" : undefined,
    });
  }

  try {
    const group = await createGroup({ group_name, batch_id });
    return sendResponse(res, 201, "Grup berhasil dibuat.", { group });
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to create group.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * List deliverables
 */
async function listDeliverablesController(req, res) {
  const { document_type } = req.query;

  try {
    const deliverables = await listDeliverables(document_type);
    return sendResponse(res, 200, "Berhasil mengambil daftar deliverables.", deliverables);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve deliverables.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * List all worksheets
 */
async function listAllWorksheetsController(req, res) {
  const { status } = req.query;

  try {
    const worksheets = await listAllWorksheets(status);
    return sendResponse(res, 200, "Berhasil mengambil daftar worksheet.", worksheets);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve worksheets.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Validate worksheet
 */
async function validateWorksheetController(req, res) {
  const { id } = req.params;
  const { status, feedback } = req.body || {};

  if (!status) {
    return sendErrorResponse(res, 400, "Status is required.", "VALIDATION_FAILED", { status: "Required" });
  }

  try {
    const result = await validateWorksheet(id, { status, feedback });
    return sendResponse(res, 200, "Worksheet berhasil divalidasi.", result);
  } catch (err) {
    const status = err.code === "INVALID_STATUS" ? 400 : 500;
    return sendErrorResponse(res, status, err.message || "Failed to validate worksheet.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Export feedback data
 */
async function exportFeedbackDataController(req, res) {
  try {
    const data = await exportFeedbackData();
    return sendResponse(res, 200, "Berhasil mengambil data export feedback.", data);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to export feedback data.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Set composition rules
 */
async function setCompositionRulesController(req, res) {
  const { batch_id, use_case_ref, rules } = req.body || {};

  if (!batch_id || !use_case_ref || !rules || !Array.isArray(rules)) {
    return sendErrorResponse(res, 400, "batch_id, use_case_ref, and rules array are required.", "VALIDATION_FAILED", {
      batch_id: !batch_id ? "Required" : undefined,
      use_case_ref: !use_case_ref ? "Required" : undefined,
      rules: !rules ? "Required" : undefined,
    });
  }

  try {
    await setCompositionRules({ batch_id, use_case_ref, rules });
    return sendResponse(res, 201, "Aturan grup berhasil disimpan.");
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to set composition rules.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Update student learning path (admin override)
 */
async function updateStudentLearningPathController(req, res) {
  const { userId } = req.params;
  const { learning_path } = req.body || {};

  if (!learning_path) {
    return sendErrorResponse(res, 400, "Learning path is required.", "VALIDATION_FAILED", { learning_path: "Required" });
  }

  try {
    const user = await updateStudentLearningPath(userId, { learning_path });
    return sendResponse(res, 200, "Learning path student berhasil diperbarui oleh admin.", user);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to update learning path.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

module.exports = {
  listBatches,
  getBatchDetailsController,
  getBatchInformationController,
  listAllGroupsController,
  validateGroupController,
  createGroupController,
  listDeliverablesController,
  listAllWorksheetsController,
  validateWorksheetController,
  exportFeedbackDataController,
  setCompositionRulesController,
  updateStudentLearningPathController,
};
