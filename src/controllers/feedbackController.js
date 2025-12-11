const { submitFeedbackService, getFeedbackStatus } = require("../services/feedbackService");
const { sendErrorResponse, sendResponse } = require("../utils/response");
const { supabase } = require("../config/supabaseClient");

/**
 * Submit 360 feedback
 */
async function submitFeedback(req, res) {
  const { reviewee_source_id, group_ref, batch_id, is_member_active, contribution_level, reason } = req.body || {};

  // Validate input
  const errorFields = {};
  if (!reviewee_source_id) errorFields.reviewee_source_id = "Reviewee source ID is required.";
  if (!group_ref) errorFields.group_ref = "Group reference is required.";
  if (!batch_id) errorFields.batch_id = "Batch ID is required.";
  if (is_member_active === undefined) errorFields.is_member_active = "Member status is required.";

  if (Object.keys(errorFields).length > 0) {
    return sendErrorResponse(res, 400, "Feedback data is incomplete.", "VALIDATION_FAILED", errorFields);
  }

  try {
    const feedback = await submitFeedbackService(req.user.userId, {
      reviewee_source_id,
      group_ref,
      batch_id,
      is_member_active,
      contribution_level,
      reason,
    });
    return sendResponse(res, 201, "Penilaian berhasil dikirim.", feedback);
  } catch (err) {
    const status = err.code === "NOT_MEMBER" ? 403 : 500;
    return sendErrorResponse(res, status, err.message || "Failed to submit feedback.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Get feedback status
 */
async function getFeedbackStatusController(req, res) {
  // Get user's group
  const { data: membership, error: memErr } = await supabase
    .from("capstone_group_member")
    .select("group_ref")
    .eq("user_ref", req.user.userId)
    .eq("state", "JOINED")
    .maybeSingle();

  if (memErr || !membership) {
    return sendErrorResponse(res, 404, "You are not a member of any group.", "NO_GROUP");
  }

  try {
    const status = await getFeedbackStatus(req.user.userId, membership.group_ref);
    return sendResponse(res, 200, "Berhasil mengambil status penilaian.", status);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve feedback status.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

module.exports = { submitFeedback, getFeedbackStatusController };
