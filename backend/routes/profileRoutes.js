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

router.get("/", protect, asyncHandler(getProfile));
router.get("/get", protect, asyncHandler(getProfile));

router.patch("/", protect, asyncHandler(updateProfile));
router.patch("/update", protect, asyncHandler(updateProfile));

router.patch("/change-password", protect, asyncHandler(changePassword));

router.post("/extract-skills", protect, asyncHandler(extractProfileSkills));

module.exports = router;