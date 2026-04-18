const JobPost = require("../models/JobPost");

exports.createJob = async (req, res) => {
  const job = await JobPost.create({ ...req.body, createdBy: req.user._id });
  res.json(job);
};

exports.getJobs = async (req, res) => {
  const jobs = await JobPost.find().populate("createdBy", "name");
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