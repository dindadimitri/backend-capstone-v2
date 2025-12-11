const express = require("express");
const router = express.Router();
const { authenticateCustomJWT, authorizeRoles } = require("../middleware/auth");
const {
  listBatches,
  getBatchDetailsController,
  getBatchInformationController,
  listAllGroupsController,
  validateGroupController,
  createGroupController,
  listDeliverablesController,
  listAllWorksheetsController,
  validateWorksheetController,
  exportFeedbackDataController,
  setCompositionRulesController,
  updateStudentLearningPathController,
} = require("../controllers/adminController");

// Batch endpoints
router.get("/batches", authenticateCustomJWT, authorizeRoles(["admin"]), listBatches);
router.get("/batches/:batchId", authenticateCustomJWT, authorizeRoles(["admin"]), getBatchDetailsController);
router.get("/batches/:batchId/info", authenticateCustomJWT, authorizeRoles(["admin"]), getBatchInformationController);

// Group endpoints
router.get("/groups", authenticateCustomJWT, authorizeRoles(["admin"]), listAllGroupsController);
router.post("/groups/:groupId/validate", authenticateCustomJWT, authorizeRoles(["admin"]), validateGroupController);
router.post("/groups", authenticateCustomJWT, authorizeRoles(["admin"]), createGroupController);

// Deliverables endpoints
router.get("/deliverables", authenticateCustomJWT, authorizeRoles(["admin"]), listDeliverablesController);

// Worksheets endpoints
router.get("/worksheets", authenticateCustomJWT, authorizeRoles(["admin"]), listAllWorksheetsController);
router.put("/worksheets/:id/validate", authenticateCustomJWT, authorizeRoles(["admin"]), validateWorksheetController);

// Feedback endpoints
router.get("/feedback/export", authenticateCustomJWT, authorizeRoles(["admin"]), exportFeedbackDataController);

// Rules endpoints
router.post("/rules", authenticateCustomJWT, authorizeRoles(["admin"]), setCompositionRulesController);

// User endpoints
router.put("/users/:userId/learning-path", authenticateCustomJWT, authorizeRoles(["admin"]), updateStudentLearningPathController);

module.exports = router;
