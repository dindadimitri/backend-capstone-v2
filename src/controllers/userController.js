const {
  getUserProfile,
  getUserProfileInternal,
  updateUserProfile,
  getAvailableDocs,
  getProjectTimeline,
  getUseCases,
} = require("../services/userService");
const { sendErrorResponse, sendResponse } = require("../utils/response");

/**
 * Get user profile
 */
async function getProfile(req, res) {
  try {
    const user = await getUserProfile(req.user.userId);
    return sendResponse(res, 200, "Berhasil mengambil profil pengguna.", user);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve profile.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Update user profile
 */
async function updateProfile(req, res) {
  try {
    const user = await updateUserProfile(req.user.userId, req.body);
    return sendResponse(res, 200, "Profil berhasil diperbarui.", user);
  } catch (err) {
    const status = err.code === "LEARNING_PATH_LOCKED" ? 400 : 500;
    return sendErrorResponse(res, status, err.message || "Failed to update profile.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Get available docs
 */
async function listAvailableDocs(req, res) {
  try {
    const user = await getUserProfileInternal(req.user.userId);
    const docs = await getAvailableDocs(user.batch_id);
    return sendResponse(res, 200, "Berhasil mengambil daftar dokumen.", docs);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve documents.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Get project timeline
 */
async function listProjectTimeline(req, res) {
  try {
    const user = await getUserProfileInternal(req.user.userId);
    const timeline = await getProjectTimeline(user.batch_id);
    return sendResponse(res, 200, "Berhasil mengambil timeline proyek.", timeline);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve timeline.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Get use cases
 */
async function listUseCases(req, res) {
  try {
    const useCases = await getUseCases();
    return sendResponse(res, 200, "Berhasil mengambil daftar use cases.", useCases);
  } catch (err) {
    return sendErrorResponse(res, 500, err.message || "Failed to retrieve use cases.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

module.exports = {
  getProfile,
  updateProfile,
  listAvailableDocs,
  listProjectTimeline,
  listUseCases,
};
