const JobPost = require("../models/JobPost");
const User = require("../models/User");
const { extractSkills } = require("../utils/hfService");
const hf = require("../services/hfService");

const allowedJobTypes = ["full-time", "part-time", "internship"];

// Helper to ensure recruiter is approved before posting/editing
const ensureApprovedRecruiter = (user, res) => {
  if (user.role === "recruiter" && user.status !== "approved") {
    res.status(403).json({ success: false, message: "Your recruiter account is not approved yet." });
    return false;
  }
  return true;
};

// @desc    Create a new job with AI classification
// @route   POST /api/v1/jobs
exports.createJob = async (req, res) => {
  try {
    if (!ensureApprovedRecruiter(req.user, res)) return;

    const aiCategory = await extractSkills(req.body.description);
    const job = await JobPost.create({
      ...req.body,
      category: aiCategory[0] || "General",
      recruiter: req.user._id,
    });

    res.status(201).json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error creating job" });
  }
};

// @desc    Get all jobs
// @route   GET /api/v1/jobs
exports.getJobs = async (req, res) => {
  try {
    const jobs = await JobPost.find().populate("recruiter", "name");
    res.status(200).json({ success: true, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching jobs" });
  }
};

// @desc    Get a single job by ID
// @route   GET /api/v1/jobs/:id
exports.getJob = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id).populate("recruiter", "name email");
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    res.status(200).json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching job" });
  }
};

// @desc    Update a job
// @route   PATCH /api/v1/jobs/:id
exports.updateJob = async (req, res) => {
  try {
    if (!ensureApprovedRecruiter(req.user, res)) return;

    const job = await JobPost.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });

    if (String(job.recruiter) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "Not authorized to edit this job" });
    }

    Object.assign(job, req.body);
    
    if (req.body.description) {
      const newCategory = await extractSkills(req.body.description);
      job.category = newCategory[0] || "General";
    }

    await job.save();
    res.status(200).json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error updating job" });
  }
};

// @desc    Delete a job
// @route   DELETE /api/v1/jobs/:id
exports.deleteJob = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });

    if (String(job.recruiter) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    await JobPost.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Job deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error deleting job" });
  }
};

// @desc    AI Recommendations based on vector similarity
// @route   GET /api/v1/jobs/recommended
exports.getRecommendedJobs = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const skills = Array.isArray(user.skills) ? user.skills : [];
    const studentText = skills.join(", ");

    const jobs = await JobPost.find({ status: "open" });
    const jobTexts = jobs.map((j) => `${j.title} ${j.description || j.jobDescription}`);

    if (!studentText || jobTexts.length === 0) {
      return res.json({ success: true, jobs });
    }

    const embeddings = await hf.featureExtraction({
      model: "sentence-transformers/all-MiniLM-L6-v2",
      inputs: [studentText, ...jobTexts],
    });

    const studentVec = embeddings[0];
    const scored = jobs.map((job, idx) => {
      const jobVec = embeddings[idx + 1];
      const dotProduct = studentVec.reduce((sum, a, i) => sum + a * jobVec[i], 0);
      const magA = Math.sqrt(studentVec.reduce((sum, a) => sum + a * a, 0));
      const magB = Math.sqrt(jobVec.reduce((sum, b) => sum + b * b, 0));
      const similarity = dotProduct / (magA * magB);
      
      return { ...job._doc, score: similarity };
    }).sort((a, b) => b.score - a.score);

    res.status(200).json({ success: true, jobs: scored });
  } catch (err) {
    res.status(500).json({ success: false, message: "Recommendation error" });
  }
};

// @desc    Get jobs created by the logged-in recruiter
// @route   GET /api/v1/jobs/my-jobs
exports.getMyJobs = async (req, res) => {
  try {
    const jobs = await JobPost.find({ recruiter: req.user._id });
    res.status(200).json({ success: true, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching your jobs" });
  }
};

// @desc    Get all jobs saved by the user
// @route   GET /api/v1/jobs/saved
exports.getSavedJobs = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("savedJobs");
    res.status(200).json({ success: true, jobs: user.savedJobs });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching saved jobs" });
  }
};

// @desc    Save/Unsave a job
// @route   POST /api/v1/jobs/:id/save
exports.toggleSaveJob = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const isSaved = user.savedJobs.includes(req.params.id);

    if (isSaved) {
      user.savedJobs = user.savedJobs.filter((id) => id.toString() !== req.params.id);
    } else {
      user.savedJobs.push(req.params.id);
    }

    await user.save();
    res.status(200).json({ success: true, saved: !isSaved });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error toggling save" });
  }
};

// @desc    Apply to a job
// @route   POST /api/v1/jobs/:jobId/apply
exports.applyToJob = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.jobId);
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });

    if (job.applicants.includes(req.user._id)) {
      return res.status(400).json({ success: false, message: "Already applied" });
    }

    job.applicants.push(req.user._id);
    await job.save();

    res.status(200).json({ success: true, message: "Applied successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error applying" });
  }
};

// @desc    Get applicants for a job (Recruiter only)
// @route   GET /api/v1/jobs/:jobId/applicants
exports.getJobApplicants = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.jobId).populate("applicants", "name email skills");
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    res.status(200).json({ success: true, applicants: job.applicants });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching applicants" });
  }
};