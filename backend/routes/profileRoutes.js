const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const asyncHandler = require("../utils/asyncHandler");
const {
  getProfile,
  updateProfile,
  changePassword,
  extractProfileSkills,
} = require('../controllers/profileController');

// --- Profile Retrieval ---
// Supports both the main path (/) and your legacy path (/get) for compatibility
router.get("/", protect, asyncHandler(getProfile));
router.get("/get", protect, asyncHandler(getProfile));

// --- Profile Updates ---
// Supports both the main path (/) and your legacy path (/update)
router.patch("/", protect, asyncHandler(updateProfile));
router.patch("/update", protect, asyncHandler(updateProfile));

// --- Security ---
router.patch("/change-password", protect, asyncHandler(changePassword));

// --- AI Features ---
// Accessible to anyone logged in (JobSeekers or Recruiters) to extract skills from bio
router.post("/extract-skills", protect, asyncHandler(extractProfileSkills));

module.exports = router;