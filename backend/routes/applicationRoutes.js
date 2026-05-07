const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getMyApplications,
  updateApplicationStatus,
  getAllApplications,
} = require("../controllers/applicationController");

router.get("/my", protect, authorize("jobSeeker"), getMyApplications);
router.patch("/:id/status", protect, authorize("recruiter"), updateApplicationStatus);
router.get("/", protect, authorize("admin"), getAllApplications);

module.exports = router;