const router = require("express").Router();
const { protect } = require("../middleware/auth");
const {
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
  extractProfileSkills,
} = require("../controllers/profileController");

router.get("/", protect, getMyProfile);
router.patch("/", protect, updateMyProfile);
router.patch("/change-password", protect, changeMyPassword);
router.post("/extract-skills", protect, extractProfileSkills);

module.exports = router;
