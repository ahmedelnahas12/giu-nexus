const JobPost = require("../models/JobPost");
const Application = require("../models/Application");
const User = require("../models/User");
const { applyToJob } = require("./applicationController");

const ensureApprovedRecruiter = (user, res) => {
  if (user.role === "recruiter" && user.status !== "approved") {
    res.status(403).json({
      success: false,
      message:
        "Your account is pending approval. Wait for admin approval before posting jobs.",
    });
    return false;
  }
  return true;
};

exports.createJob = async (req, res) => {
  if (!ensureApprovedRecruiter(req.user, res)) return;

  const job = await JobPost.create({ ...req.body, recruiter: req.user._id });
  res.status(201).json({
    success: true,
    job,
  });
};

exports.getJobs = async (req, res) => {
  const jobs = await JobPost.find().populate("recruiter", "name");
  res.json(jobs);
};

exports.getJob = async (req, res) => {
  const job = await JobPost.findById(req.params.id);
  res.json(job);
};

exports.updateJob = async (req, res) => {
  if (!ensureApprovedRecruiter(req.user, res)) return;

  const job = await JobPost.findById(req.params.id);

  if (!job) {
    return res.status(404).json({
      success: false,
      message: "Job not found",
    });
  }

  if (String(job.recruiter) !== String(req.user._id)) {
    return res.status(403).json({
      success: false,
      message: "Not authorised to edit this job",
    });
  }

  Object.assign(job, req.body);
  await job.save();

  return res.status(200).json({
    success: true,
    job,
  });
};

exports.deleteJob = async (req, res) => {
  const job = await JobPost.findById(req.params.id);
  if (!job) {
    return res.status(404).json({
      success: false,
      message: "Job not found",
    });
  }

  if (req.user.role === "recruiter") {
    if (!ensureApprovedRecruiter(req.user, res)) return;

    if (String(job.recruiter) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "Not authorised to delete this job",
      });
    }
  }

  await JobPost.findByIdAndDelete(req.params.id);
  return res.status(200).json({
    success: true,
    message: "Job deleted",
  });
};

exports.applyToJob = applyToJob;

exports.getJobApplicants = async (req, res) => {
  if (!ensureApprovedRecruiter(req.user, res)) return;

  const { jobId } = req.params;
  const job = await JobPost.findById(jobId);

  if (!job) {
    return res.status(404).json({
      success: false,
      message: "Job not found",
    });
  }

  if (String(job.recruiter) !== String(req.user._id)) {
    return res.status(403).json({
      success: false,
      message: "Not authorised to access applicants for this job",
    });
  }

  const applications = await Application.find({ job: jobId })
    .populate("user", "name email skills")
    .sort({ appliedAt: -1 });

  res.status(200).json({
    success: true,
    applications,
  });
};

exports.toggleSaveJob = async (req, res) => {
  const job = await JobPost.findById(req.params.id);
  if (!job) {
    return res.status(404).json({
      success: false,
      message: "Job not found",
    });
  }

  if (job.status !== "open") {
    return res.status(400).json({
      success: false,
      message: "Cannot save a closed job",
    });
  }

  const user = await User.findById(req.user._id);
  const alreadySaved = user.savedJobs.some(
    (savedId) => String(savedId) === String(job._id)
  );

  if (alreadySaved) {
    user.savedJobs = user.savedJobs.filter(
      (savedId) => String(savedId) !== String(job._id)
    );
    await user.save();
    return res.status(200).json({
      success: true,
      message: "Job removed from saved",
      saved: false,
    });
  }

  user.savedJobs.push(job._id);
  await user.save();
  return res.status(200).json({
    success: true,
    message: "Job saved",
    saved: true,
  });
};

exports.getSavedJobs = async (req, res) => {
  const user = await User.findById(req.user._id).populate("savedJobs");
  return res.status(200).json({
    success: true,
    jobs: user.savedJobs || [],
  });
};