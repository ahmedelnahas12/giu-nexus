const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");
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

router.get("/recommended", protect, authorize("jobSeeker"), asyncHandler(getRecommendedJobs));
router.get("/my-jobs", protect, authorize("recruiter"), asyncHandler(getMyJobs));
router.get("/", asyncHandler(getJobs));
router.get("/saved", protect, authorize("jobSeeker"), asyncHandler(getSavedJobs));
router.get("/:id", asyncHandler(getJob));
router.post("/", protect, authorize("recruiter"), asyncHandler(createJob));
router.patch("/:id", protect, authorize("recruiter"), asyncHandler(updateJob));
router.delete("/:id", protect, authorize("recruiter", "admin"), asyncHandler(deleteJob));
router.post("/:id/save", protect, authorize("jobSeeker"), asyncHandler(toggleSaveJob));
router.post("/:jobId/apply", protect, authorize("jobSeeker"), asyncHandler(applyToJob));
router.get("/:jobId/applicants", protect, authorize("recruiter"), asyncHandler(getJobApplicants));

module.exports = router;