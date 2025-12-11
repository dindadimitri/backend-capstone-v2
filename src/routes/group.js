const express = require("express");
const router = express.Router();
const { authenticateCustomJWT, authorizeRoles } = require("../middleware/auth");
const { submitWorksheet, getMyWorksheets } = require("../controllers/worksheetController");
const { submitFeedback, getFeedbackStatusController } = require("../controllers/feedbackController");
const { submitDeliverable } = require("../controllers/deliverableController");

// Worksheets endpoints
router.post(
  "/worksheets",
  authenticateCustomJWT,
  authorizeRoles(["student"]),
  submitWorksheet
);

router.get(
  "/worksheets",
  authenticateCustomJWT,
  authorizeRoles(["student"]),
  getMyWorksheets
);

// 360 Feedback endpoints
router.post(
  "/feedback",
  authenticateCustomJWT,
  authorizeRoles(["student"]),
  submitFeedback
);

router.get(
  "/feedback/status",
  authenticateCustomJWT,
  authorizeRoles(["student"]),
  getFeedbackStatusController
);

// Deliverables endpoint
router.post(
  "/deliverables",
  authenticateCustomJWT,
  authorizeRoles(["student"]),
  submitDeliverable
);

module.exports = router;
