const { supabase } = require("../config/supabaseClient");

/**
 * Get user profile
 * @param {string} userId
 * @returns {Promise<object>} user profile
 */
async function getUserProfile(userId) {
  const { data: user, error } = await supabase
    .from("users")
    .select("id, email, name, role, batch_id, university, learning_group, learning_path_id")
    .eq("id", userId)
    .single();

  if (error || !user) {
    throw { code: "NOT_FOUND", message: "User not found." };
  }

  return user;
}

/**
 * Update user profile
 * @param {string} userId
 * @param {object} updates
 * @returns {Promise<object>} updated user
 */
async function updateUserProfile(userId, updates) {
  const allowedFields = ["name", "university", "learning_group", "learning_path_id"];
  const filteredUpdates = {};

  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) {
      filteredUpdates[field] = updates[field];
    }
  });

  filteredUpdates.updated_at = new Date().toISOString();

  const { data: user, error } = await supabase
    .from("users")
    .update(filteredUpdates)
    .eq("id", userId)
    .select()
    .single();

  if (error) {
    console.error("Update Profile Error:", error);
    throw { code: "DB_ERROR", message: "Failed to update profile." };
  }

  return user;
}

/**
 * Get available docs for user's batch
 * @param {string} batchId
 * @returns {Promise<array>} documents
 */
async function getAvailableDocs(batchId) {
  const { data: docs, error } = await supabase
    .from("capstone_docs")
    .select("id, title, url, order_idx, created_at")
    .eq("batch_id", batchId)
    .order("order_idx", { ascending: true });

  if (error) {
    console.error("Fetch Docs Error:", error);
    throw { code: "DB_ERROR", message: "Failed to fetch documents." };
  }

  return docs || [];
}

/**
 * Get project timeline for user's batch
 * @param {string} batchId
 * @returns {Promise<array>} timeline events
 */
async function getProjectTimeline(batchId) {
  const { data: timeline, error } = await supabase
    .from("capstone_timeline")
    .select("id, title, start_at, end_at, description, order_idx")
    .eq("batch_id", batchId)
    .order("order_idx", { ascending: true });

  if (error) {
    console.error("Fetch Timeline Error:", error);
    throw { code: "DB_ERROR", message: "Failed to fetch timeline." };
  }

  return timeline || [];
}

/**
 * Get all use cases
 * @returns {Promise<array>} use cases
 */
async function getUseCases() {
  const { data: useCases, error } = await supabase
    .from("capstone_use_case")
    .select("id, name, company, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Fetch Use Cases Error:", error);
    throw { code: "DB_ERROR", message: "Failed to fetch use cases." };
  }

  return useCases || [];
}

module.exports = {
  getUserProfile,
  updateUserProfile,
  getAvailableDocs,
  getProjectTimeline,
  getUseCases,
};
