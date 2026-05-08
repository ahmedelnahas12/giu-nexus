const express = require("express");
const router = express.Router();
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

// Public Routes
router.get("/", asyncHandler(getJobs));
router.get("/:id", asyncHandler(getJob));

// Job Seeker Routes
router.get("/recommended", protect, authorize("jobSeeker"), asyncHandler(getRecommendedJobs));
router.get("/saved", protect, authorize("jobSeeker"), asyncHandler(getSavedJobs));
router.post("/:id/save", protect, authorize("jobSeeker"), asyncHandler(toggleSaveJob));
router.post("/:jobId/apply", protect, authorize("jobSeeker"), asyncHandler(applyToJob));

// Recruiter Routes
router.get("/my-jobs", protect, authorize("recruiter"), asyncHandler(getMyJobs));
router.post("/", protect, authorize("recruiter"), asyncHandler(createJob));
router.patch("/:id", protect, authorize("recruiter"), asyncHandler(updateJob));
router.get("/:jobId/applicants", protect, authorize("recruiter"), asyncHandler(getJobApplicants));

// Mixed/Admin Routes
router.delete("/:id", protect, authorize("recruiter", "admin"), asyncHandler(deleteJob));

module.exports = router;