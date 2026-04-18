const Application = require("../models/Application");

exports.apply = async (req, res) => {
  const app = await Application.create({
    user: req.user._id,
    job: req.body.jobId,
    coverLetter: req.body.coverLetter,
  });

  res.json(app);
};

exports.getMyApplications = async (req, res) => {
  const apps = await Application.find({ user: req.user._id }).populate("job");
  res.json(apps);
};