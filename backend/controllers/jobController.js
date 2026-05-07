const JobPost = require("../models/JobPost");
const Application = require("../models/Application");
const { applyToJob } = require("./applicationController");

exports.createJob = async (req, res) => {
  const job = await JobPost.create({ ...req.body, recruiter: req.user._id });
  res.json(job);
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
  const job = await JobPost.findById(req.params.id);

  if (!job) return res.status(404).json({ message: "Not found" });

  Object.assign(job, req.body);
  await job.save();

  res.json(job);
};

exports.deleteJob = async (req, res) => {
  await JobPost.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
};

exports.applyToJob = applyToJob;

exports.getJobApplicants = async (req, res) => {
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