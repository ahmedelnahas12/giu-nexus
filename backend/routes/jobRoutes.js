const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const {
  createJob,
  getJobs,
  getRecommendedJobs,
  getMyJobs,
  getJob,
  updateJob,
  deleteJob,
  applyToJob,
  getJobApplicants,
  toggleSaveJob,
  getSavedJobs,
} = require("../controllers/jobController");

router.get("/recommended", protect, authorize("jobSeeker"), getRecommendedJobs);
router.get("/my-jobs", protect, authorize("recruiter"), getMyJobs);
router.get("/", getJobs);
router.get("/saved", protect, authorize("jobSeeker"), getSavedJobs);
router.get("/:id", getJob);
router.post("/", protect, authorize("recruiter"), createJob);
router.patch("/:id", protect, authorize("recruiter"), updateJob);
router.delete("/:id", protect, authorize("recruiter", "admin"), deleteJob);
router.post("/:id/save", protect, authorize("jobSeeker"), toggleSaveJob);
router.post("/:jobId/apply", protect, authorize("jobSeeker"), applyToJob);
router.get("/:jobId/applicants", protect, authorize("recruiter"), getJobApplicants);

module.exports = router;