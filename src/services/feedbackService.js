const { supabase } = require("../config/supabaseClient");

/**
 * Submit 360 feedback
 * @param {string} reviewerId
 * @param {object} data { reviewee_user_ref, group_ref, batch_id, is_member_active, contribution_level, reason }
 * @returns {Promise<object>} feedback
 */
async function submitFeedbackService(reviewerId, { reviewee_user_ref, group_ref, batch_id, is_member_active, contribution_level, reason }) {
  // 1. Verify reviewer is member of the group
  const { data: reviewerMembership, error: reviewerErr } = await supabase
    .from("capstone_group_member")
    .select("id")
    .eq("user_ref", reviewerId)
    .eq("group_ref", group_ref)
    .eq("state", "JOINED")
    .maybeSingle();

  if (reviewerErr || !reviewerMembership) {
    throw { code: "NOT_MEMBER", message: "You are not a member of this group." };
  }

  // 2. Verify reviewee is member of the group
  const { data: revieweeMembership, error: revieweeErr } = await supabase
    .from("capstone_group_member")
    .select("id")
    .eq("user_ref", reviewee_user_ref)
    .eq("group_ref", group_ref)
    .maybeSingle();

  if (revieweeErr || !revieweeMembership) {
    throw { code: "INVALID_REVIEWEE", message: "Reviewee is not a member of this group." };
  }

  // 3. Insert Feedback
  const payload = {
    reviewer_user_ref: reviewerId,
    reviewee_user_ref,
    group_ref,
    batch_id,
    is_member_active,
    contribution_level,
    reason,
    created_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("capstone_360_feedback")
    .insert(payload)
    .select()
    .single();

  if (error) {
    console.error("Submit Feedback Error:", error);
    throw { code: "DB_INSERT_FAILED", message: "Failed to submit feedback." };
  }

  return data;
}

/**
 * Get feedback status for a user
 * @param {string} userId
 * @param {string} groupId
 * @returns {Promise<object>} feedback status
 */
async function getFeedbackStatus(userId, groupId) {
  // 1. Get all group members
  const { data: members, error: membersErr } = await supabase
    .from("capstone_group_member")
    .select("user_ref")
    .eq("group_ref", groupId)
    .eq("state", "JOINED");

  if (membersErr || !members) {
    throw { code: "DB_ERROR", message: "Failed to fetch group members." };
  }

  const totalMembers = members.length;

  // 2. Get feedback received by user
  const { data: feedbackReceived, error: feedbackErr } = await supabase
    .from("capstone_360_feedback")
    .select("id")
    .eq("reviewee_user_ref", userId)
    .eq("group_ref", groupId);

  if (feedbackErr) {
    throw { code: "DB_ERROR", message: "Failed to fetch feedback." };
  }

  const feedbackCount = feedbackReceived?.length || 0;

  return {
    total_members: totalMembers,
    feedback_received: feedbackCount,
    pending: totalMembers - 1 - feedbackCount, // -1 for self
  };
}

module.exports = {
  submitFeedbackService,
  getFeedbackStatus,
};
