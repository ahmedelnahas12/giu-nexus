const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");
const {
  getMyApplications,
  updateApplicationStatus,
  getAllApplications,
} = require("../controllers/applicationController");

router.get("/my", protect, authorize("jobSeeker"), asyncHandler(getMyApplications));
router.patch("/:id/status", protect, authorize("recruiter"), asyncHandler(updateApplicationStatus));
router.get("/", protect, authorize("admin"), asyncHandler(getAllApplications));

module.exports = router;