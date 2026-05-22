const JobPost = require("../models/JobPost");
const User = require("../models/User");
const Application = require("../models/Application");
const { classifyJobCategory } = require("../utils/hfService");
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

const mapBodyToJobFields = (body) => {
  let requirements = body.requirements || [];
  if (typeof requirements === "string") {
    requirements = requirements
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean);
  }

  const fields = {
    title: body.title,
    companyName: body.companyName || body.company,
    jobDescription: body.jobDescription || body.description,
    location: body.location,
    jobType: normalizeJobType(body.type || body.jobType),
    requirements,
    recruiter: body.recruiter,
  };

  if (body.salary != null && body.salary !== "") {
    fields.salary = Number(body.salary);
  }
  if (body.totalSlots != null) {
    fields.totalSlots = Number(body.totalSlots);
  }
  if (body.status) {
    fields.status = body.status;
  }

  return fields;
};

exports.createJob = async (req, res) => {
  try {
    if (!ensureApprovedRecruiter(req.user, res)) return;

    const fields = mapBodyToJobFields(req.body);
    const category = await classifyJobCategory(fields.jobDescription);

    const job = await JobPost.create({
      ...fields,
      category,
      recruiter: req.user._id,
    });

    res.status(201).json({ success: true, job: toPublicJob(job) });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || "Error creating job",
    });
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

    const updates = mapBodyToJobFields(req.body);
    delete updates.recruiter;

    Object.assign(job, updates);

    if (req.body.description || req.body.jobDescription) {
      job.category = await classifyJobCategory(
        req.body.description || req.body.jobDescription
      );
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
    const jobIds = jobs.map((j) => j._id);

    const countRows = await Application.aggregate([
      { $match: { job: { $in: jobIds } } },
      { $group: { _id: "$job", count: { $sum: 1 } } },
    ]);
    const countByJob = countRows.reduce((acc, row) => {
      acc[String(row._id)] = row.count;
      return acc;
    }, {});

    const jobsWithCounts = jobs.map((job) => ({
      ...toPublicJob(job),
      applicantCount: countByJob[String(job._id)] || 0,
    }));

    res.status(200).json({ success: true, jobs: jobsWithCounts });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching recruiter jobs" });
  }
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
    const jobId = req.params.jobId || req.params.id;
    const { coverLetter } = req.body;
    const userId = req.user._id;

    const job = await JobPost.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }
    if (job.status !== "open") {
      return res.status(400).json({ success: false, message: "This job is not accepting applications" });
    }

    const existing = await Application.findOne({ job: jobId, user: userId });
    if (existing) {
      return res.status(400).json({ success: false, message: "You have already applied for this job." });
    }

    const application = await Application.create({
      job: jobId,
      user: userId,
      coverLetter: coverLetter || "",
    });

    res.status(201).json({
      success: true,
      message: "Application submitted successfully.",
      application,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || "Error submitting application" });
  }
};

exports.getJobApplicants = async (req, res) => {
  try {
    const jobId = req.params.jobId;
    const job = await JobPost.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    if (
      req.user.role === "recruiter" &&
      String(job.recruiter) !== String(req.user._id)
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view applicants for this job",
      });
    }

    const applicants = await Application.find({ job: jobId })
      .populate("user", "name email skills")
      .sort({ appliedAt: -1 });

    res.status(200).json({ success: true, applicants });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || "Error fetching applicants" });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    const job = await JobPost.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    if (req.user.role === "recruiter") {
      if (!ensureApprovedRecruiter(req.user, res)) return;
      if (String(job.recruiter) !== String(req.user._id)) {
        return res.status(403).json({ success: false, message: "Not authorized" });
      }
    }

    await Application.deleteMany({ job: job._id });
    await JobPost.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: "Job deleted successfully" });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || "Error deleting job",
    });
  }
};

exports.generateCoverLetterSuggestion = async (req, res) => {
  const job = await JobPost.findById(req.params.id).lean();
  if (!job) {
    return res.status(404).json({ success: false, message: "Job not found." });
  }

  const user = await User.findById(req.user.id).lean();
  const bio = user?.bio?.trim();
  const jobDescription = job.jobDescription || job.description || "";
  const jobTitle = job.title || "this position";
  const company = job.companyName || job.company || "the company";

  // Build a prompt that guides the model
  const prompt = bio
    ? `Write a professional cover letter for a ${jobTitle} position at ${company}.\n\nApplicant background: ${bio}\n\nJob description: ${jobDescription.slice(0, 800)}\n\nCover letter:`
    : `Write a professional cover letter for a ${jobTitle} position at ${company}.\n\nJob description: ${jobDescription.slice(0, 800)}\n\nCover letter:`;

  const HF_TOKEN =
    process.env.HF_TOKEN || process.env.HUGGINGFACE_API_KEY;

  try {
    const response = await axios({
      method: "post",
      url: "https://router.huggingface.co/hf-inference/models/google/flan-t5-large",
      data: {
        inputs: prompt,
        parameters: {
          max_new_tokens: 400,
          temperature: 0.8,
          do_sample: true,
        },
      },
      headers: {
        Authorization: `Bearer ${HF_TOKEN}`,
        "Content-Type": "application/json",
      },
      timeout: 30000,
    });

    const raw = response.data;
    // HF returns an array like [{ generated_text: "..." }]
    const text = Array.isArray(raw)
      ? raw[0]?.generated_text || raw[0]?.text || ""
      : raw?.generated_text || raw?.text || JSON.stringify(raw);

    return res.json({ success: true, coverLetter: text.trim() });
  } catch (err) {
    console.error(
      "Cover letter HF error:",
      err.response?.data || err.message
    );
    return res
      .status(502)
      .json({
        success: false,
        message: "AI service unavailable. Please try again or write manually.",
      });
  }
};
