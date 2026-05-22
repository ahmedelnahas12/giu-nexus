const JobPost = require("../models/JobPost");
const User = require("../models/User");
const { extractSkills } = require("../utils/hfService");
const hf = require("../services/hfService");

const normalizeJobType = (value) => {
  if (!value) return value;
  const normalized = String(value).trim().toLowerCase();
  if (normalized === "full time" || normalized === "fulltime") return "full-time";
  if (normalized === "part time" || normalized === "parttime") return "part-time";
  return normalized;
};

const toPublicJob = (jobDoc) => {
  const job = jobDoc && jobDoc.toObject ? jobDoc.toObject() : jobDoc;
  const recruiter = job.recruiter;
  const createdBy =
    recruiter && typeof recruiter === "object" && recruiter.name
      ? { _id: recruiter._id, name: recruiter.name, email: recruiter.email }
      : recruiter;

  return {
    _id: job._id,
    title: job.title,
    company: job.companyName || job.company,
    description: job.jobDescription || job.description,
    requirements: job.requirements || [],
    location: job.location,
    type: job.jobType || job.type,
    salary: job.salary,
    category: job.category,
    totalSlots: job.totalSlots,
    status: job.status,
    createdBy,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
    score: typeof job.score === "number" ? job.score : undefined
  };
};

const cosineSimilarity = (vecA, vecB) => {
  if (!Array.isArray(vecA) || !Array.isArray(vecB) || vecA.length === 0 || vecA.length !== vecB.length) return 0;
  const dot = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const magA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  const denom = magA * magB;
  return denom === 0 ? 0 : dot / denom;
};

const ensureApprovedRecruiter = (user, res) => {
  if (user.role === "recruiter" && user.status !== "approved") {
    res.status(403).json({ success: false, message: "Your recruiter account is not approved yet." });
    return false;
  }
  return true;
};


exports.createJob = async (req, res) => {
  try {
    if (!ensureApprovedRecruiter(req.user, res)) return;

    const aiCategory = await extractSkills(req.body.description || req.body.jobDescription);
    const job = await JobPost.create({
      ...req.body,
      jobType: normalizeJobType(req.body.type || req.body.jobType),
      category: aiCategory[0] || "General",
      recruiter: req.user._id,
    });

    res.status(201).json({ success: true, job: toPublicJob(job) });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error creating job" });
  }
};

exports.getJobs = async (req, res) => {
  try {
    const jobs = await JobPost.find().populate("recruiter", "name email");
    res.status(200).json({ success: true, jobs: jobs.map(toPublicJob) });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching jobs" });
  }
};

exports.getJob = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id).populate("recruiter", "name email");
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    res.status(200).json({ success: true, job: toPublicJob(job) });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching job" });
  }
};

exports.updateJob = async (req, res) => {
  try {
    if (!ensureApprovedRecruiter(req.user, res)) return;
    const job = await JobPost.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });

    if (String(job.recruiter) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    Object.assign(job, req.body);
    if (req.body.description || req.body.jobDescription) {
      const newCategory = await extractSkills(req.body.description || req.body.jobDescription);
      job.category = newCategory[0] || "General";
    }

    await job.save();
    res.status(200).json({ success: true, job: toPublicJob(job) });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error updating job" });
  }
};

exports.getRecommendedJobs = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const skills = Array.isArray(user.skills) ? user.skills : [];
    const studentText = skills.join(", ");

    const jobs = await JobPost.find({ status: "open" });
    const publicJobs = jobs.map(toPublicJob);

    if (!studentText || jobs.length === 0) {
      return res.json({ success: true, jobs: publicJobs });
    }

    const jobTexts = jobs.map((j) => `${j.title} ${j.jobDescription || j.description}`);

    try {
      const embeddings = await hf.featureExtraction({
        model: "sentence-transformers/all-MiniLM-L6-v2",
        inputs: [studentText, ...jobTexts],
      });

      const studentVec = embeddings[0];
      const scored = jobs
        .map((job, idx) => ({
          ...toPublicJob(job),
          score: cosineSimilarity(studentVec, embeddings[idx + 1]),
        }))
        .sort((a, b) => b.score - a.score);

      return res.status(200).json({ success: true, jobs: scored });
    } catch (hfErr) {
      console.error("Recommendation HF error:", hfErr.message);
      return res.status(200).json({ success: true, jobs: publicJobs });
    }
  } catch (err) {
    console.error("Recommendation error:", err.message);
    res.status(500).json({ success: false, message: "Recommendation error" });
  }
};


exports.getMyJobs = async (req, res) => {
  try {
    const jobs = await JobPost.find({ recruiter: req.user._id });
    res.status(200).json({ success: true, jobs: jobs.map(toPublicJob) });
  } catch (err) { res.status(500).json({ success: false }); }
};

exports.getSavedJobs = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("savedJobs");
    res.status(200).json({ success: true, jobs: user.savedJobs.map(toPublicJob) });
  } catch (err) { res.status(500).json({ success: false }); }
};

exports.toggleSaveJob = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const isSaved = user.savedJobs.includes(req.params.id);
    if (isSaved) user.savedJobs = user.savedJobs.filter(id => id.toString() !== req.params.id);
    else user.savedJobs.push(req.params.id);
    await user.save();
    res.status(200).json({ success: true, saved: !isSaved });
  } catch (err) { res.status(500).json({ success: false }); }
};

exports.applyToJob = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.jobId);
    if (!job) return res.status(404).json({ success: false });
    if (job.applicants.includes(req.user._id)) return res.status(400).json({ message: "Already applied" });
    job.applicants.push(req.user._id);
    await job.save();
    res.status(200).json({ success: true });
  } catch (err) { res.status(500).json({ success: false }); }
};

exports.getJobApplicants = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.jobId).populate("applicants", "name email skills");
    res.status(200).json({ success: true, applicants: job.applicants });
  } catch (err) { res.status(500).json({ success: false }); }
};