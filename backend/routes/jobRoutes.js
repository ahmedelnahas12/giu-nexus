const router = require("express").Router();
const { protect, recruiterOnly } = require("../middleware/auth");
const {
  createJob,
  getJobs,
  getJob,
  updateJob,
  deleteJob,
} = require("../controllers/jobController");

router.get("/", getJobs);
router.get("/:id", getJob);
router.post("/", protect, recruiterOnly, createJob);
router.put("/:id", protect, recruiterOnly, updateJob);
router.delete("/:id", protect, recruiterOnly, deleteJob);

module.exports = router;