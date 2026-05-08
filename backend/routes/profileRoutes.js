const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getProfile,
  updateProfile,
  changePassword,
  extractProfileSkills,
  getMyProfile,       // Aliases from the controller
  updateMyProfile,
  changeMyPassword
} = require('../controllers/profileController');

// --- Profile Retrieval ---
// Supports both your teammate's path (/) and your path (/get)
router.get("/", protect, getProfile);
router.get("/get", protect, getProfile);

// --- Profile Updates ---
// Supports both your teammate's path (/) and your path (/update)
router.patch("/", protect, updateProfile);
router.patch("/update", protect, updateProfile);

// --- Security ---
router.patch("/change-password", protect, changePassword);

// --- AI Features ---
// We use 'protect' here so both Students and Recruiters can extract skills from their bio
router.post("/extract-skills", protect, extractProfileSkills);

module.exports = router;
