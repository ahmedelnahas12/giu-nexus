const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
  extractProfileSkills,
} = require("../controllers/profileController");

router.get("/", protect, getMyProfile);
router.patch("/", protect, updateMyProfile);
router.patch("/change-password", protect, changeMyPassword);
router.post("/extract-skills", protect, authorize("jobSeeker"), extractProfileSkills);

module.exports = router;
