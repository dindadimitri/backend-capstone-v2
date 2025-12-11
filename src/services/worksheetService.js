const { supabase } = require("../config/supabaseClient");

/**
 * Submit worksheet
 * @param {string} userId
 * @param {object} data { group_ref, batch_id, activity_description, proof_url, period_start, period_end }
 * @returns {Promise<object>} worksheet
 */
async function submitWorksheetService(userId, { group_ref, batch_id, activity_description, proof_url, period_start, period_end }) {
  // 1. Verify user is member of the group
  const { data: membership, error: memErr } = await supabase
    .from("capstone_group_member")
    .select("id")
    .eq("user_ref", userId)
    .eq("group_ref", group_ref)
    .eq("state", "JOINED")
    .maybeSingle();

  if (memErr) {
    throw { code: "DB_ERROR", message: "Failed to verify group membership." };
  }

  if (!membership) {
    throw { code: "NOT_MEMBER", message: "You are not a member of this group." };
  }

  // 2. Insert Worksheet
  const payload = {
    user_ref: userId,
    group_ref,
    batch_id,
    activity_description,
    proof_url,
    period_start,
    period_end,
    status: "submitted",
    submitted_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("capstone_worksheets")
    .insert(payload)
    .select()
    .single();

  if (error) {
    console.error("Submit Worksheet Error:", error);
    throw { code: "DB_INSERT_FAILED", message: "Failed to submit worksheet." };
  }

  return data;
}

/**
 * Get user's worksheets
 * @param {string} userId
 * @returns {Promise<array>} worksheets
 */
async function getUserWorksheets(userId) {
  const { data: worksheets, error } = await supabase
    .from("capstone_worksheets")
    .select("id, activity_description, proof_url, period_start, period_end, status, feedback, submitted_at, updated_at")
    .eq("user_ref", userId)
    .order("submitted_at", { ascending: false });

  if (error) {
    console.error("Fetch Worksheets Error:", error);
    throw { code: "DB_ERROR", message: "Failed to fetch worksheets." };
  }

  return worksheets || [];
}

module.exports = {
  submitWorksheetService,
  getUserWorksheets,
};
