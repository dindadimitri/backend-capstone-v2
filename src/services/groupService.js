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

module.exports = {
  getGroupRules,
};
