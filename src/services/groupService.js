const { supabase } = require("../config/supabaseClient");

/**
 * Get group rules for a batch and use case
 * @param {string} batchId
 * @param {string} useCaseId
 * @returns {Promise<array>} rules
 */
async function getGroupRules(batchId, useCaseId) {
  const { data: rules, error } = await supabase
    .from("capstone_group_rules")
    .select("id, criteria, user_attribute, attribute_value, operator, value, is_active, is_required")
    .eq("batch_id", batchId)
    .eq("use_case_ref", useCaseId)
    .eq("is_active", true);

  if (error) {
    console.error("Fetch Rules Error:", error);
    throw { code: "DB_ERROR", message: "Failed to fetch group rules." };
  }

  return rules || [];
}

/**
 * Register a team/group
 * @param {string} creatorId - User ID of the creator
 * @param {object} data { group_name, use_case_source_id, member_source_ids }
 * @returns {Promise<object>} group
 */
async function registerTeam(creatorId, { group_name, use_case_source_id, member_source_ids }) {
  // 1. Get creator's batch_id
  const { data: creator, error: creatorErr } = await supabase
    .from("users")
    .select("batch_id, user_source_id")
    .eq("id", creatorId)
    .single();

  if (creatorErr || !creator) {
    throw { code: "USER_NOT_FOUND", message: "Creator user not found." };
  }

  const batchId = creator.batch_id;
  if (!batchId) {
    throw { code: "NO_BATCH", message: "Creator must belong to a batch." };
  }

  // 2. Find use case by source_id (assuming use_case has a source_id field, or use name)
  // Since schema doesn't show source_id for use_case, we'll assume use_case_source_id is actually the use_case id or name
  // For now, let's treat it as the use_case id (UUID)
  const { data: useCase, error: useCaseErr } = await supabase
    .from("capstone_use_case")
    .select("id")
    .eq("id", use_case_source_id)
    .maybeSingle();

  if (useCaseErr || !useCase) {
    throw { code: "INVALID_USE_CASE", message: "Invalid use case." };
  }

  const useCaseId = useCase.id;

  // 3. Convert member_source_ids to user IDs
  const { data: members, error: membersErr } = await supabase
    .from("users")
    .select("id, user_source_id, learning_path, batch_id")
    .in("user_source_id", member_source_ids);

  if (membersErr) {
    throw { code: "DB_ERROR", message: "Failed to fetch members." };
  }

  if (members.length !== member_source_ids.length) {
    throw { code: "INVALID_MEMBERS", message: "Some member source IDs are invalid." };
  }

  // 4. Validate all members belong to same batch
  const invalidBatchMembers = members.filter(m => m.batch_id !== batchId);
  if (invalidBatchMembers.length > 0) {
    throw { code: "INVALID_BATCH", message: "All members must belong to the same batch." };
  }

  // 5. Validate group composition rules
  const rules = await getGroupRules(batchId, useCaseId);
  for (const rule of rules) {
    if (rule.user_attribute === "learning_path") {
      const matchingMembers = members.filter(m => m.learning_path === rule.attribute_value);
      const count = matchingMembers.length;
      const requiredValue = parseInt(rule.value);

      if (rule.operator === ">=" && count < requiredValue) {
        throw {
          code: "INVALID_COMPOSITION",
          message: `Komposisi tim tidak memenuhi syarat: ${rule.attribute_value} harus >= ${requiredValue}.`,
        };
      }
      if (rule.operator === "==" && count !== requiredValue) {
        throw {
          code: "INVALID_COMPOSITION",
          message: `Komposisi tim tidak memenuhi syarat: ${rule.attribute_value} harus == ${requiredValue}.`,
        };
      }
    }
  }

  // 6. Check if creator is in member list, if not add them
  const creatorSourceId = creator.user_source_id;
  const memberIds = members.map(m => m.id);
  if (!memberIds.includes(creatorId)) {
    memberIds.push(creatorId);
  }

  // 7. Create group
  const { data: group, error: groupErr } = await supabase
    .from("capstone_groups")
    .insert({
      batch_id: batchId,
      group_name,
      status: "ACTIVE", // Will be validated by admin later
      creator_user_ref: creatorId,
      use_case_ref: useCaseId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (groupErr) {
    console.error("Create Group Error:", groupErr);
    throw { code: "DB_INSERT_FAILED", message: "Failed to create group." };
  }

  // 8. Add group members
  const memberRecords = memberIds.map((userId, index) => ({
    group_ref: group.id,
    user_ref: userId,
    role: userId === creatorId ? "LEADER" : "MEMBER",
    state: "JOINED",
    joined_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));

  const { error: membersInsertErr } = await supabase
    .from("capstone_group_member")
    .insert(memberRecords);

  if (membersInsertErr) {
    console.error("Insert Members Error:", membersInsertErr);
    // Rollback group creation
    await supabase.from("capstone_groups").delete().eq("id", group.id);
    throw { code: "DB_INSERT_FAILED", message: "Failed to add group members." };
  }

  return {
    group_id: group.id,
    status: "pending_validation", // Status for API response
  };
}

/**
 * Get user's team/group
 * @param {string} userId
 * @returns {Promise<object>} group with members
 */
async function getMyTeam(userId) {
  // 1. Get user's group membership
  const { data: membership, error: memErr } = await supabase
    .from("capstone_group_member")
    .select("group_ref, role, capstone_groups(id, group_name, status, use_case_ref)")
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
  const group = membership.capstone_groups;

  // 2. Get all group members
  const { data: members, error: membersErr } = await supabase
    .from("capstone_group_member")
    .select("user_ref, role, users(name, learning_path)")
    .eq("group_ref", groupId)
    .eq("state", "JOINED");

  if (membersErr) {
    throw { code: "DB_ERROR", message: "Failed to fetch group members." };
  }

  // Format response
  return {
    id: group.id,
    group_name: group.group_name,
    status: group.status === "ACTIVE" ? "pending_validation" : group.status.toLowerCase(),
    members: members.map(m => ({
      name: m.users?.name || "Unknown",
      role: m.role.toLowerCase(),
      learning_path: m.users?.learning_path || null,
    })),
  };
}

module.exports = {
  getGroupRules,
  registerTeam,
  getMyTeam,
};
