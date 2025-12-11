const { supabase } = require("../config/supabaseClient");

/**
 * Get user profile (internal - returns full user data)
 * @param {string} userId
 * @returns {Promise<object>} user profile with all fields
 */
async function getUserProfileInternal(userId) {
  const { data: user, error } = await supabase
    .from("users")
    .select("id, email, name, role, batch_id, university, learning_group, learning_path, learning_path_id, user_source_id")
    .eq("id", userId)
    .single();

  if (error || !user) {
    throw { code: "NOT_FOUND", message: "User not found." };
  }

  return user;
}

/**
 * Get user profile (formatted for API)
 * @param {string} userId
 * @returns {Promise<object>} user profile formatted for API response
 */
async function getUserProfile(userId) {
  const user = await getUserProfileInternal(userId);

  // Get learning path name if learning_path_id exists
  let learningPathName = user.learning_path;
  if (user.learning_path_id && !user.learning_path) {
    const { data: learningPath } = await supabase
      .from("learning_paths")
      .select("name")
      .eq("id", user.learning_path_id)
      .single();
    
    if (learningPath) {
      learningPathName = learningPath.name;
    }
  }

  // Format response to match API contract
  return {
    name: user.name,
    email: user.email,
    role: user.role,
    university: user.university,
    learning_group: user.learning_group,
    learning_path: learningPathName,
    users_source_id: user.user_source_id,
  };
}

/**
 * Update user profile
 * @param {string} userId
 * @param {object} updates
 * @returns {Promise<object>} updated user
 */
async function updateUserProfile(userId, updates) {
  // First, get current user to check if learning_path is already set
  const { data: currentUser } = await supabase
    .from("users")
    .select("learning_path, learning_path_id")
    .eq("id", userId)
    .single();

  if (!currentUser) {
    throw { code: "NOT_FOUND", message: "User not found." };
  }

  // If learning_path is provided and user already has one, prevent update
  if (updates.learning_path && currentUser.learning_path) {
    throw { code: "LEARNING_PATH_LOCKED", message: "Learning path can only be set once." };
  }

  const allowedFields = ["name", "university", "learning_group", "learning_path"];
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
    .select("id, email, name, role, batch_id, university, learning_group, learning_path, learning_path_id, user_source_id")
    .single();

  if (error) {
    console.error("Update Profile Error:", error);
    throw { code: "DB_ERROR", message: "Failed to update profile." };
  }

  // Get learning path name if learning_path_id exists
  let learningPathName = user.learning_path;
  if (user.learning_path_id && !user.learning_path) {
    const { data: learningPath } = await supabase
      .from("learning_paths")
      .select("name")
      .eq("id", user.learning_path_id)
      .single();
    
    if (learningPath) {
      learningPathName = learningPath.name;
    }
  }

  // Format response to match API contract
  return {
    name: user.name,
    email: user.email,
    role: user.role,
    university: user.university,
    learning_group: user.learning_group,
    learning_path: learningPathName,
  };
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
  getUserProfileInternal,
  updateUserProfile,
  getAvailableDocs,
  getProjectTimeline,
  getUseCases,
};
