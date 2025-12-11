const express = require("express");
const router = express.Router();
const { authenticateCustomJWT, authorizeRoles } = require("../middleware/auth");
const {
  getProfile,
  updateProfile,
  listAvailableDocs,
  listProjectTimeline,
  listUseCases,
  getGroupRulesController,
} = require("../controllers/userController");

// All endpoints protected by authenticateCustomJWT
router.get("/profile", authenticateCustomJWT, getProfile);
router.put("/profile", authenticateCustomJWT, updateProfile);
router.get("/docs", authenticateCustomJWT, listAvailableDocs);
router.get("/timeline", authenticateCustomJWT, listProjectTimeline);
router.get("/use-cases", authenticateCustomJWT, listUseCases);
router.get("/rules", authenticateCustomJWT, getGroupRulesController);

module.exports = router;
