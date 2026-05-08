const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");
const {
  getPendingUsers,
  approveUser,
  rejectUser,
  getAdminStats,
} = require("../controllers/adminController");

// Get all recruiters pending approval
router.get("/users", protect, authorize("admin"), asyncHandler(getPendingUsers));

// Approve a recruiter
router.put("/approve/:id", protect, authorize("admin"), asyncHandler(approveUser));

// Reject/Delete a recruiter
router.put("/reject/:id", protect, authorize("admin"), asyncHandler(rejectUser));

// Get dashboard statistics (total users, jobs, etc.)
router.get("/stats", protect, authorize("admin"), asyncHandler(getAdminStats));

module.exports = router;