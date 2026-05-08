const express = require("express");
const router = express.Router();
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

const { protect, authorize } = require("../middleware/auth");


router.get("/recommended", protect, authorize("jobSeeker"), getRecommendedJobs || ((req, res) => res.status(500).send("Controller missing")));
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