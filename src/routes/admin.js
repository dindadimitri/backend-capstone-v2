const express = require("express");
const router = express.Router();
const { authenticateCustomJWT, authorizeRoles } = require("../middleware/auth");
const {
  listBatches,
  getBatchDetailsController,
  getBatchInformationController,
} = require("../controllers/adminController");

// All endpoints protected by authenticateCustomJWT and admin role
router.get("/batches", authenticateCustomJWT, authorizeRoles(["admin"]), listBatches);
router.get("/batches/:batchId", authenticateCustomJWT, authorizeRoles(["admin"]), getBatchDetailsController);
router.get("/batches/:batchId/info", authenticateCustomJWT, authorizeRoles(["admin"]), getBatchInformationController);

module.exports = router;
