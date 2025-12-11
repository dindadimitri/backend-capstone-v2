const { supabase } = require("../config/supabaseClient");

/**
 * Submit 360 feedback
 * @param {string} reviewerId
 * @param {object} data { reviewee_source_id, group_ref, batch_id, is_member_active, contribution_level, reason }
 * @returns {Promise<object>} feedback
 */
async function submitFeedbackService(reviewerId, { reviewee_source_id, group_ref, batch_id, is_member_active, contribution_level, reason }) {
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

  // 2. Get reviewee user ID from source_id
  const { data: revieweeUser, error: revieweeUserErr } = await supabase
    .from("users")
    .select("id")
    .eq("user_source_id", reviewee_source_id)
    .maybeSingle();

  if (revieweeUserErr || !revieweeUser) {
    throw { code: "INVALID_REVIEWEE", message: "Reviewee not found." };
  }

  const reviewee_user_ref = revieweeUser.id;

  // 3. Verify reviewee is member of the group
  const { data: revieweeMembership, error: revieweeErr } = await supabase
    .from("capstone_group_member")
    .select("id")
    .eq("user_ref", reviewee_user_ref)
    .eq("group_ref", group_ref)
    .maybeSingle();

  if (revieweeErr || !revieweeMembership) {
    throw { code: "INVALID_REVIEWEE", message: "Reviewee is not a member of this group." };
  }

  // 4. Insert Feedback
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
 * @returns {Promise<array>} feedback status list
 */
async function getFeedbackStatus(userId, groupId) {
  // 1. Get all group members
  const { data: members, error: membersErr } = await supabase
    .from("capstone_group_member")
    .select("user_ref, users(name, user_source_id)")
    .eq("group_ref", groupId)
    .eq("state", "JOINED");

  if (membersErr || !members) {
    throw { code: "DB_ERROR", message: "Failed to fetch group members." };
  }

  // 2. Get feedback given by reviewer (userId) for each member
  const { data: feedbackGiven, error: feedbackErr } = await supabase
    .from("capstone_360_feedback")
    .select("reviewee_user_ref")
    .eq("reviewer_user_ref", userId)
    .eq("group_ref", groupId);

  if (feedbackErr) {
    throw { code: "DB_ERROR", message: "Failed to fetch feedback." };
  }

  const reviewedUserIds = new Set((feedbackGiven || []).map(f => f.reviewee_user_ref));

  // 3. Format response
  return members
    .filter(m => m.user_ref !== userId) // Exclude self
    .map(m => ({
      name: `${m.users.name} (${m.users.user_source_id})`,
      status: reviewedUserIds.has(m.user_ref) ? "completed" : "pending",
    }));
}

module.exports = {
  submitFeedbackService,
  getFeedbackStatus,
};
