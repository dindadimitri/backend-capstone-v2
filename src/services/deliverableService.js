const { supabase } = require("../config/supabaseClient");

/**
 * Submit a deliverable
 * @param {string} userId
 * @param {object} data { document_type, file_path, description }
 * @returns {Promise<object>} deliverable
 */
async function submitDeliverableService(userId, { document_type, file_path, description }) {
  // 1. Get User's Group
  const { data: membership, error: memErr } = await supabase
    .from("capstone_group_member")
    .select("group_ref, capstone_groups(use_case_ref)")
    .eq("user_ref", userId)
    .eq("state", "JOINED")
    .maybeSingle();

  if (memErr) {
    throw { code: "DB_ERROR", message: "Failed to fetch group membership." };
  }

  if (!membership) {
    throw { code: "NO_GROUP", message: "You are not a member of any group." };
  }

  const groupId = membership.group_ref;
  const useCaseId = membership.capstone_groups?.use_case_ref;

  // 2. Validate Document Type
  const validTypes = ["PROJECT_PLAN", "FINAL_REPORT", "VIDEO_PRESENTATION"];
  if (!validTypes.includes(document_type)) {
    throw {
      code: "INVALID_DOC_TYPE",
      message: `Invalid document type. Must be one of: ${validTypes.join(", ")}`,
    };
  }

  // 3. Insert Deliverable
  const payload = {
    group_ref: groupId,
    use_case_ref: useCaseId,
    document_type,
    file_path,
    description,
    status: "SUBMITTED",
    submitted_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("capstone_group_deliverables")
    .insert(payload)
    .select()
    .single();

  if (error) {
    console.error("Submit Deliverable Error:", error);
    throw { code: "DB_INSERT_FAILED", message: "Failed to submit deliverable." };
  }

  return data;
}

/**
 * Get group deliverables
 * @param {string} groupId
 * @returns {Promise<array>} deliverables
 */
async function getGroupDeliverables(groupId) {
  const { data: deliverables, error } = await supabase
    .from("capstone_group_deliverables")
    .select("id, document_type, file_path, description, status, submitted_at, updated_at")
    .eq("group_ref", groupId);

  if (error) {
    console.error("Fetch Deliverables Error:", error);
    throw { code: "DB_ERROR", message: "Failed to fetch deliverables." };
  }

  return deliverables || [];
}

module.exports = {
  submitDeliverableService,
  getGroupDeliverables,
};
