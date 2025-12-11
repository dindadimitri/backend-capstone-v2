const { supabase } = require("../config/supabaseClient");

/**
 * Get all batches
 * @returns {Promise<array>} batches
 */
async function getAllBatches() {
  const { data: batches, error } = await supabase
    .from("batches")
    .select("id, name, start_date, end_date")
    .order("start_date", { ascending: false });

  if (error) {
    console.error("Fetch Batches Error:", error);
    throw { code: "DB_ERROR", message: "Failed to fetch batches." };
  }

  return batches || [];
}

/**
 * Get batch details
 * @param {string} batchId
 * @returns {Promise<object>} batch
 */
async function getBatchDetails(batchId) {
  const { data: batch, error } = await supabase
    .from("batches")
    .select("id, name, start_date, end_date")
    .eq("id", batchId)
    .single();

  if (error) {
    throw { code: "NOT_FOUND", message: "Batch not found." };
  }

  return batch;
}

/**
 * Get batch information
 * @param {string} batchId
 * @returns {Promise<array>} information
 */
async function getBatchInformation(batchId) {
  const { data: info, error } = await supabase
    .from("capstone_information")
    .select("id, title, content, created_at, updated_at")
    .eq("batch_id", batchId);

  if (error) {
    console.error("Fetch Information Error:", error);
    throw { code: "DB_ERROR", message: "Failed to fetch information." };
  }

  return info || [];
}

/**
 * List all groups
 * @returns {Promise<array>} groups
 */
async function listAllGroups() {
  const { data: groups, error } = await supabase
    .from("capstone_groups")
    .select("id, group_name, status, created_at, creator_user_ref, users(name)")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Fetch Groups Error:", error);
    throw { code: "DB_ERROR", message: "Failed to fetch groups." };
  }

  return (groups || []).map(g => ({
    id: g.id,
    group_name: g.group_name,
    status: g.status === "ACTIVE" ? "pending_validation" : g.status.toLowerCase(),
    creator_name: g.users?.name || "Unknown",
    created_at: g.created_at,
  }));
}

/**
 * Validate group (accept/reject)
 * @param {string} groupId
 * @param {object} data { status, rejection_reason }
 * @returns {Promise<object>} updated group
 */
async function validateGroup(groupId, { status, rejection_reason }) {
  if (status !== "accepted" && status !== "rejected") {
    throw { code: "INVALID_STATUS", message: "Status must be 'accepted' or 'rejected'." };
  }

  const updateData = {
    status: status === "accepted" ? "ACTIVE" : "LOCKED",
    updated_at: new Date().toISOString(),
  };

  if (status === "rejected" && rejection_reason) {
    // Store rejection reason somewhere - could add a rejection_reason field to groups table
    // For now, we'll just update the status
  }

  const { data: group, error } = await supabase
    .from("capstone_groups")
    .update(updateData)
    .eq("id", groupId)
    .select()
    .single();

  if (error) {
    console.error("Validate Group Error:", error);
    throw { code: "DB_ERROR", message: "Failed to validate group." };
  }

  return {
    id: group.id,
    status: group.status === "ACTIVE" ? "accepted" : "rejected",
  };
}

/**
 * Create group manually (admin)
 * @param {object} data { group_name, batch_id }
 * @returns {Promise<object>} created group
 */
async function createGroup({ group_name, batch_id }) {
  const { data: group, error } = await supabase
    .from("capstone_groups")
    .insert({
      group_name,
      batch_id,
      status: "ACTIVE",
      creator_user_ref: null, // Admin created, no creator
      use_case_ref: null, // Can be set later
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    console.error("Create Group Error:", error);
    throw { code: "DB_INSERT_FAILED", message: "Failed to create group." };
  }

  return {
    id: group.id,
    group_name: group.group_name,
  };
}

/**
 * List deliverables (admin)
 * @param {string} document_type - Optional filter
 * @returns {Promise<array>} deliverables
 */
async function listDeliverables(document_type) {
  let query = supabase
    .from("capstone_group_deliverables")
    .select("id, document_type, file_path, description, status, submitted_at, group_ref, capstone_groups(group_name)")
    .order("submitted_at", { ascending: false });

  if (document_type) {
    query = query.eq("document_type", document_type);
  }

  const { data: deliverables, error } = await query;

  if (error) {
    console.error("Fetch Deliverables Error:", error);
    throw { code: "DB_ERROR", message: "Failed to fetch deliverables." };
  }

  return (deliverables || []).map(d => ({
    id: d.id,
    document_type: d.document_type,
    file_path: d.file_path,
    description: d.description,
    status: d.status,
    submitted_at: d.submitted_at,
    group: {
      group_name: d.capstone_groups?.group_name || "Unknown",
    },
  }));
}

/**
 * List all worksheets (admin)
 * @param {string} status - Optional filter
 * @returns {Promise<array>} worksheets
 */
async function listAllWorksheets(status) {
  let query = supabase
    .from("capstone_worksheets")
    .select("id, user_ref, activity_description, proof_url, period_start, period_end, status, feedback, submitted_at, users(name, email)")
    .order("submitted_at", { ascending: false });

  if (status) {
    query = query.eq("status", status);
  }

  const { data: worksheets, error } = await query;

  if (error) {
    console.error("Fetch Worksheets Error:", error);
    throw { code: "DB_ERROR", message: "Failed to fetch worksheets." };
  }

  return (worksheets || []).map(w => ({
    id: w.id,
    user_ref: w.user_ref,
    activity_description: w.activity_description,
    proof_url: w.proof_url,
    period_start: w.period_start,
    period_end: w.period_end,
    status: w.status,
    feedback: w.feedback,
    submitted_at: w.submitted_at,
    users: {
      name: w.users?.name || "Unknown",
      email: w.users?.email || "Unknown",
    },
  }));
}

/**
 * Validate worksheet (admin)
 * @param {string} worksheetId
 * @param {object} data { status, feedback }
 * @returns {Promise<object>} updated worksheet
 */
async function validateWorksheet(worksheetId, { status, feedback }) {
  const validStatuses = ["approved", "rejected", "reviewed"];
  if (!validStatuses.includes(status)) {
    throw { code: "INVALID_STATUS", message: `Status must be one of: ${validStatuses.join(", ")}` };
  }

  const { data: worksheet, error } = await supabase
    .from("capstone_worksheets")
    .update({
      status,
      feedback: feedback || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", worksheetId)
    .select()
    .single();

  if (error) {
    console.error("Validate Worksheet Error:", error);
    throw { code: "DB_ERROR", message: "Failed to validate worksheet." };
  }

  return {
    id: worksheet.id,
    status: worksheet.status,
    feedback: worksheet.feedback,
  };
}

/**
 * Export feedback data (admin)
 * @returns {Promise<array>} feedback export data
 */
async function exportFeedbackData() {
  const { data: feedback, error } = await supabase
    .from("capstone_360_feedback")
    .select(`
      reviewer_user_ref,
      reviewee_user_ref,
      group_ref,
      contribution_level,
      reason,
      is_member_active,
      reviewer_user:users!capstone_360_feedback_reviewer_user_ref_fkey(name),
      reviewee_user:users!capstone_360_feedback_reviewee_user_ref_fkey(name),
      group:capstone_groups(group_name)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Export Feedback Error:", error);
    throw { code: "DB_ERROR", message: "Failed to export feedback data." };
  }

  // Format response
  return (feedback || []).map(f => ({
    reviewer_name: f.reviewer_user?.name || "Unknown",
    reviewee_name: f.reviewee_user?.name || "Unknown",
    group_name: f.group?.group_name || "Unknown",
    contribution: f.contribution_level || "N/A",
    reason: f.reason || "",
    is_member_active: f.is_member_active,
  }));
}

/**
 * Set composition rules (admin)
 * @param {object} data { batch_id, use_case_ref, rules }
 * @returns {Promise<void>}
 */
async function setCompositionRules({ batch_id, use_case_ref, rules }) {
  // Delete existing rules for this batch and use case
  await supabase
    .from("capstone_group_rules")
    .delete()
    .eq("batch_id", batch_id)
    .eq("use_case_ref", use_case_ref);

  // Insert new rules
  const ruleRecords = rules.map(rule => ({
    batch_id,
    use_case_ref,
    is_active: true,
    is_required: rule.is_required || false,
    criteria: rule.criteria || "",
    user_attribute: rule.user_attribute,
    attribute_value: rule.attribute_value || null,
    operator: rule.operator,
    value: rule.value.toString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));

  const { error } = await supabase
    .from("capstone_group_rules")
    .insert(ruleRecords);

  if (error) {
    console.error("Set Rules Error:", error);
    throw { code: "DB_INSERT_FAILED", message: "Failed to set composition rules." };
  }
}

/**
 * Update student learning path (admin override)
 * @param {string} userId
 * @param {object} data { learning_path }
 * @returns {Promise<object>} updated user
 */
async function updateStudentLearningPath(userId, { learning_path }) {
  const { data: user, error } = await supabase
    .from("users")
    .update({
      learning_path,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .select("id, email, name, role, learning_path, learning_path_id, user_source_id")
    .single();

  if (error) {
    console.error("Update Learning Path Error:", error);
    throw { code: "DB_ERROR", message: "Failed to update learning path." };
  }

  return user;
}

module.exports = {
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
};
