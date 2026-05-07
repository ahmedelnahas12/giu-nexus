const Application = require("../models/Application");
const JobPost = require("../models/JobPost");

exports.applyToJob = async (req, res) => {
  const { jobId } = req.params;
  const { coverLetter } = req.body;

  const job = await JobPost.findById(jobId);
  if (!job) {
    return res.status(404).json({
      success: false,
      message: "Job not found",
    });
  }

  try {
    const application = await Application.create({
      user: req.user._id,
      job: jobId,
      coverLetter,
    });

    return res.status(201).json({
      success: true,
      application,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "You have already applied to this job",
      });
    }
    throw error;
  }
};

exports.getMyApplications = async (req, res) => {
  const applications = await Application.find({ user: req.user._id })
    .populate("job", "title companyName jobType status")
    .sort({ appliedAt: -1 });

  res.status(200).json({
    success: true,
    applications,
  });
};

exports.updateApplicationStatus = async (req, res) => {
  const { status } = req.body;

  if (!status || !["pending", "shortlisted", "rejected"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Valid status is required",
    });
  }

  const application = await Application.findById(req.params.id).populate("job");
  if (!application) {
    return res.status(404).json({
      success: false,
      message: "Application not found",
    });
  }

  const isOwnerRecruiter =
    application.job &&
    String(application.job.recruiter) === String(req.user._id);

  if (!isOwnerRecruiter) {
    return res.status(403).json({
      success: false,
      message: "Not authorised to update this application",
    });
  }

  application.status = status;
  await application.save();

  res.status(200).json({
    success: true,
    application,
  });
};

exports.getAllApplications = async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.max(parseInt(req.query.limit, 10) || 20, 1);
  const skip = (page - 1) * limit;

  const [total, applications] = await Promise.all([
    Application.countDocuments(),
    Application.find()
      .populate("user", "name email")
      .populate("job", "title companyName")
      .sort({ appliedAt: -1 })
      .skip(skip)
      .limit(limit),
  ]);

  res.status(200).json({
    success: true,
    total,
    page,
    applications,
  });
};