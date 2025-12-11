const {
  getUserProfile,
  updateUserProfile,
  getAvailableDocs,
  getProjectTimeline,
  getUseCases,
} = require("../services/userService");
const { getGroupRules } = require("../services/groupService");
const { sendErrorResponse, sendResponse } = require("../utils/response");

/**
 * Get user profile
 */
async function getProfile(req, res) {
  try {
    const user = await getUserProfile(req.user.userId);
    return sendResponse(res, 200, "Profile retrieved successfully.", user);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve profile.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Update user profile
 */
async function updateProfile(req, res) {
  try {
    const user = await updateUserProfile(req.user.userId, req.body);
    return sendResponse(res, 200, "Profile updated successfully.", user);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to update profile.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Get available docs
 */
async function listAvailableDocs(req, res) {
  try {
    const user = await getUserProfile(req.user.userId);
    const docs = await getAvailableDocs(user.batch_id);
    return sendResponse(res, 200, "Documents retrieved successfully.", docs);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve documents.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Get project timeline
 */
async function listProjectTimeline(req, res) {
  try {
    const user = await getUserProfile(req.user.userId);
    const timeline = await getProjectTimeline(user.batch_id);
    return sendResponse(res, 200, "Timeline retrieved successfully.", timeline);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve timeline.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Get use cases
 */
async function listUseCases(req, res) {
  try {
    const useCases = await getUseCases();
    return sendResponse(res, 200, "Use cases retrieved successfully.", useCases);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve use cases.", err.code || "INTERNAL_SERVER_ERROR");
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
    return sendResponse(res, 200, "Rules retrieved successfully.", rules);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve rules.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

module.exports = {
  getProfile,
  updateProfile,
  listAvailableDocs,
  listProjectTimeline,
  listUseCases,
  getGroupRulesController,
};
