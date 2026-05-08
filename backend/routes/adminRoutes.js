const express = require("express");
const router = express.Router();
const { protect, adminOnly } = require("../middleware/auth");
const {
  getPendingUsers,
  approveUser,
  rejectUser,
  getAdminStats,
} = require("../controllers/adminController");

// Get all recruiters pending approval
router.get("/users", protect, adminOnly, getPendingUsers);

// Approve a recruiter
router.put("/approve/:id", protect, adminOnly, approveUser);

// Reject/Delete a recruiter
router.put("/reject/:id", protect, adminOnly, rejectUser);

// NEW: Get dashboard statistics (total users, jobs, etc.)
router.get("/stats", protect, adminOnly, getAdminStats);

module.exports = router;