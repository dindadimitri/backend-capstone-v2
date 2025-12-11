const { registerTeam, getMyTeam, getGroupRules } = require("../services/groupService");
const { sendErrorResponse, sendResponse } = require("../utils/response");

/**
 * Register team/group
 */
async function registerTeamController(req, res) {
  const { group_name, use_case_source_id, member_source_ids } = req.body || {};

  // Validate input
  const errorFields = {};
  if (!group_name) errorFields.group_name = "Group name is required.";
  if (!use_case_source_id) errorFields.use_case_source_id = "Use case source ID is required.";
  if (!member_source_ids || !Array.isArray(member_source_ids) || member_source_ids.length === 0) {
    errorFields.member_source_ids = "Member source IDs are required and must be an array.";
  }

  if (Object.keys(errorFields).length > 0) {
    return sendErrorResponse(res, 400, "Team registration data is incomplete.", "VALIDATION_FAILED", errorFields);
  }

  try {
    const result = await registerTeam(req.user.userId, {
      group_name,
      use_case_source_id,
      member_source_ids,
    });
    return sendResponse(res, 201, "Pendaftaran tim berhasil dikirim dan menunggu validasi.", result);
  } catch (err) {
    const status = err.code === "INVALID_COMPOSITION" ? 400 : err.code === "INVALID_MEMBERS" || err.code === "INVALID_BATCH" ? 400 : 500;
    return sendErrorResponse(res, status, err.message || "Failed to register team.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Get my team
 */
async function getMyTeamController(req, res) {
  try {
    const team = await getMyTeam(req.user.userId);
    return sendResponse(res, 200, "Berhasil mengambil data tim.", team);
  } catch (err) {
    const status = err.code === "NO_GROUP" ? 404 : 500;
    return sendErrorResponse(res, status, err.message || "Failed to retrieve team.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Get group rules
 */
async function getGroupRulesController(req, res) {
  const { batchId, useCaseId } = req.query;

  if (!batchId || !useCaseId) {
    return sendErrorResponse(res, 400, "batchId and useCaseId are required.", "MISSING_PARAMS", {
      batchId: !batchId ? "Required" : undefined,
      useCaseId: !useCaseId ? "Required" : undefined,
    });
  }

  try {
    const rules = await getGroupRules(batchId, useCaseId);
    return sendResponse(res, 200, "Berhasil mengambil aturan grup.", rules);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve rules.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

module.exports = {
  registerTeamController,
  getMyTeamController,
  getGroupRulesController,
};

