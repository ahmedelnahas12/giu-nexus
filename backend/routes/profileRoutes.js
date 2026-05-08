const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");
const {
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
  extractProfileSkills,
} = require("../controllers/profileController");

router.get("/", protect, asyncHandler(getMyProfile));
router.patch("/", protect, asyncHandler(updateMyProfile));
router.patch("/change-password", protect, asyncHandler(changeMyPassword));
router.post("/extract-skills", protect, authorize("jobSeeker"), asyncHandler(extractProfileSkills));

module.exports = router;
