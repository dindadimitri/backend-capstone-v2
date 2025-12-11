const { loginUser, registerUser } = require("../services/authService");
const { sendErrorResponse, sendResponse } = require("../utils/response");

/**
 * Login endpoint
 */
async function login(req, res) {
  const { email, password } = req.body || {};

  // Validate input
  const errorFields = {};
  if (!email) errorFields.email = "Email is required.";
  if (!password) errorFields.password = "Password is required.";

  if (Object.keys(errorFields).length > 0) {
    return sendErrorResponse(res, 400, "Invalid request. Some fields are required.", "VALIDATION_FAILED", errorFields);
  }

  try {
    const result = await loginUser(email, password);
    return sendResponse(res, 200, "Login successful.", result);
  } catch (err) {
    const status = err.code === "INVALID_CREDENTIALS" ? 401 : 500;
    return sendErrorResponse(res, status, err.message || "An error occurred.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Register endpoint
 */
async function register(req, res) {
  const { email, password, name, batch_id } = req.body || {};

  // Validate input
  const errorFields = {};
  if (!email) errorFields.email = "Email is required.";
  if (!password) errorFields.password = "Password is required.";
  if (!name) errorFields.name = "Name is required.";

  if (Object.keys(errorFields).length > 0) {
    return sendErrorResponse(res, 400, "Registration data is incomplete.", "VALIDATION_FAILED", errorFields);
  }

  try {
    const result = await registerUser({ email, password, name, batch_id, role: "student" });
    return sendResponse(res, 201, "Registration successful. Please login.", result);
  } catch (err) {
    const status = err.code === "EMAIL_ALREADY_EXISTS" ? 409 : 500;
    return sendErrorResponse(res, status, err.message || "An error occurred.", err.code || "INTERNAL_SERVER_ERROR");
  }
}

/**
 * Logout endpoint
 */
async function logout(req, res) {
  return sendResponse(res, 200, "Logout successful. Token is no longer valid.");
}

module.exports = { login, register, logout };
