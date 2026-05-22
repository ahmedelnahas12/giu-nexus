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
  generateCoverLetterSuggestion,
} = require("../controllers/jobController");

// Public Routes
router.get("/", asyncHandler(getJobs));

// Job Seeker Routes (literal paths before /:id)
router.get("/recommended", protect, authorize("jobSeeker"), asyncHandler(getRecommendedJobs));
router.get("/saved", protect, authorize("jobSeeker"), asyncHandler(getSavedJobs));

// Recruiter Routes (literal paths before /:id)
router.get("/my-jobs", protect, authorize("recruiter"), asyncHandler(getMyJobs));
router.post("/", protect, authorize("recruiter"), asyncHandler(createJob));
router.get("/:jobId/applicants", protect, authorize("recruiter"), asyncHandler(getJobApplicants));

// Parameterized routes (after fixed segments)
router.get("/:id", asyncHandler(getJob));
router.post("/:id/save", protect, authorize("jobSeeker"), asyncHandler(toggleSaveJob));
router.post("/:jobId/apply", protect, authorize("jobSeeker"), asyncHandler(applyToJob));
router.post("/:id/cover-letter-suggestion", protect, authorize("jobSeeker"), asyncHandler(generateCoverLetterSuggestion));
router.patch("/:id", protect, authorize("recruiter"), asyncHandler(updateJob));
router.delete("/:id", protect, authorize("recruiter", "admin"), asyncHandler(deleteJob));

module.exports = router;