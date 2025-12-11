const { submitFeedbackService, getFeedbackStatus } = require("../services/feedbackService");
const { sendErrorResponse, sendResponse } = require("../utils/response");

/**
 * Submit 360 feedback
 */
async function submitFeedback(req, res) {
  const { reviewee_user_ref, group_ref, batch_id, is_member_active, contribution_level, reason } = req.body || {};

  // Validate input
  const errorFields = {};
  if (!reviewee_user_ref) errorFields.reviewee_user_ref = "Reviewee user reference is required.";
  if (!group_ref) errorFields.group_ref = "Group reference is required.";
  if (!batch_id) errorFields.batch_id = "Batch ID is required.";
  if (is_member_active === undefined) errorFields.is_member_active = "Member status is required.";

  if (Object.keys(errorFields).length > 0) {
    return sendErrorResponse(res, 400, "Feedback data is incomplete.", "VALIDATION_FAILED", errorFields);
  }

  try {
    const feedback = await submitFeedbackService(req.user.userId, {
      reviewee_user_ref,
      group_ref,
      batch_id,
      is_member_active,
      contribution_level,
      reason,
    });
    return sendResponse(res, 201, "Feedback submitted successfully.", feedback);
  } catch (err) {
    const status = err.code === "NOT_MEMBER" ? 403 : 500;
    return sendErrorResponse(res, status, err.message || "Failed to submit feedback.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Get feedback status
 */
async function getFeedbackStatusController(req, res) {
  const { groupId } = req.query;

  if (!groupId) {
    return sendErrorResponse(res, 400, "groupId is required.", "MISSING_PARAM");
  }

  try {
    const status = await getFeedbackStatus(req.user.userId, groupId);
    return sendResponse(res, 200, "Feedback status retrieved successfully.", status);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve feedback status.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

module.exports = { submitFeedback, getFeedbackStatusController };
