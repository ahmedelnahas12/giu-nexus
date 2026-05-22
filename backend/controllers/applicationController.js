const Application = require("../models/Application");
const JobPost = require("../models/JobPost");
const User = require("../models/User");

const getUserId = (user) => user._id || user.id;

// Apply for a Job (Updated to include coverLetter)
exports.apply = async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body; // Added coverLetter back
    const userId = getUserId(req.user);

    const existingApplication = await Application.findOne({ job: jobId, user: userId });
    if (existingApplication) {
      return res.status(400).json({ message: "You have already applied for this job." });
    }

    const application = new Application({
      job: jobId,
      user: userId,
      coverLetter, // Added coverLetter back
      appliedAt: new Date(),
    });

    await application.save();

    res.status(201).json({
      success: true,
      message: "Application submitted successfully.",
      application,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// NEW/RESTORED: View My Applications (The student needs this for their profile!)
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ user: getUserId(req.user) })
      .populate("job", "title companyName jobType status")
      .sort({ appliedAt: -1 });

    res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// View All Applications (Admin/Recruiter)
exports.getAllApplications = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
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
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Application Status (Admin/Recruiter)
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const allowed = ["pending", "shortlisted", "rejected"];

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid application status." });
    }

    const application = await Application.findById(id).populate({
      path: "job",
      select: "recruiter",
    });
    if (!application) {
      return res.status(404).json({ message: "Application not found." });
    }

    if (req.user.role === "recruiter") {
      const job = application.job;
      if (!job || String(job.recruiter) !== String(getUserId(req.user))) {
        return res.status(403).json({ message: "Not authorized to update this application." });
      }
    }

    application.status = status;
    await application.save();

    res.status(200).json({
      success: true,
      message: "Application status updated successfully.",
      application,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};