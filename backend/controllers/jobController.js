const JobPost = require("../models/JobPost");
const Application = require("../models/Application");
const User = require("../models/User");
const hf = require("../services/hfService");
const { applyToJob } = require("./applicationController");

const allowedJobTypes = ["full-time", "part-time", "internship"];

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

const normalizeJobType = (value) => {
  if (!value) return value;
  const normalized = String(value).trim().toLowerCase();
  if (normalized === "full time" || normalized === "fulltime") return "full-time";
  if (normalized === "part time" || normalized === "parttime") return "part-time";
  return normalized;
};

const mapJobInput = (body) => ({
  title: body.title,
  company: body.company ?? body.companyName,
  description: body.description ?? body.jobDescription,
  requirements: body.requirements,
  location: body.location,
  type: normalizeJobType(body.type ?? body.jobType),
  salary: body.salary,
  totalSlots: body.totalSlots,
  status: body.status,
});

const toPublicJob = (jobDoc) => {
  const job = jobDoc && jobDoc.toObject ? jobDoc.toObject() : jobDoc;
  const recruiter = job.recruiter;
  const createdBy =
    recruiter && typeof recruiter === "object" && recruiter.name
      ? { _id: recruiter._id, name: recruiter.name, email: recruiter.email }
      : recruiter;

  const out = {
    _id: job._id,
    title: job.title,
    company: job.companyName,
    description: job.jobDescription,
    requirements: job.requirements || [],
    location: job.location,
    type: job.jobType,
    salary: job.salary,
    category: job.category,
    totalSlots: job.totalSlots,
    status: job.status,
    createdBy,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };

  if (typeof job.score === "number") out.score = job.score;
  return out;
};

const cosineSimilarity = (vecA, vecB) => {
  if (!Array.isArray(vecA) || !Array.isArray(vecB)) return 0;
  if (vecA.length === 0 || vecB.length === 0 || vecA.length !== vecB.length) return 0;

  const dot = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const magA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  const denom = magA * magB;
  if (!Number.isFinite(denom) || denom === 0) return 0;

  const score = dot / denom;
  return Number.isFinite(score) ? score : 0;
};

const classifyCategory = async (jobDescription) => {
  try {
    const result = await hf.zeroShotClassification({
      model: "facebook/bart-large-mnli",
      inputs: jobDescription,
      parameters: {
        candidate_labels: [
          "Frontend",
          "Backend",
          "AI/ML",
          "DevOps",
          "Data Engineering",
          "Other",
        ],
      },
    });

    if (Array.isArray(result) && result.length > 0) {
      if (typeof result[0]?.label === "string") return result[0].label;
      if (Array.isArray(result[0]?.labels) && result[0].labels.length > 0) {
        return result[0].labels[0];
      }
    }

    if (typeof result?.label === "string") return result.label;
    if (Array.isArray(result?.labels) && result.labels.length > 0) {
      return result.labels[0];
    }

    return "Other";
  } catch (e) {
    return "Other";
  }
};

exports.createJob = async (req, res) => {
  if (!ensureApprovedRecruiter(req.user, res)) return;

  const payload = mapJobInput(req.body);
  if (!payload.type || !allowedJobTypes.includes(payload.type)) {
    return res.status(400).json({
      success: false,
      message: "type must be one of: full-time, part-time, internship",
    });
  }

  const category = await classifyCategory(payload.description || "");
  const job = await JobPost.create({
    title: payload.title,
    companyName: payload.company,
    jobDescription: payload.description,
    requirements: payload.requirements,
    location: payload.location,
    jobType: payload.type,
    salary: payload.salary,
    totalSlots: payload.totalSlots,
    status: payload.status,
    category,
    recruiter: req.user._id,
  });
  res.status(201).json({
    success: true,
    job: toPublicJob(job),
  });
};

exports.getJobs = async (req, res) => {
  const keyword = req.query.keyword;
  const location = req.query.location;
  const type = req.query.type;
  const status = req.query.status;
  const page = Number(req.query.page) > 0 ? Number(req.query.page) : 1;
  const limit = Number(req.query.limit) > 0 ? Number(req.query.limit) : 10;
  const skip = (page - 1) * limit;

  const filter = {};
  if (keyword) {
    filter.$or = [
      { title: { $regex: keyword, $options: "i" } },
      { companyName: { $regex: keyword, $options: "i" } },
      { jobDescription: { $regex: keyword, $options: "i" } },
    ];
  }
  if (location) filter.location = { $regex: location, $options: "i" };
  if (type) filter.jobType = normalizeJobType(type);
  if (status) filter.status = status;

  const [total, jobs] = await Promise.all([
    JobPost.countDocuments(filter),
    JobPost.find(filter)
      .select("title companyName location jobType category status createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
  ]);

  return res.status(200).json({
    success: true,
    total,
    page,
    jobs: jobs.map(toPublicJob),
  });
};

exports.getJob = async (req, res) => {
  const job = await JobPost.findById(req.params.id).populate(
    "recruiter",
    "name email"
  );
  if (!job) {
    return res.status(404).json({
      success: false,
      message: "Job not found",
    });
  }
  return res.status(200).json({
    success: true,
    job: toPublicJob(job),
  });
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

  const originalDescription = job.jobDescription;
  const payload = mapJobInput(req.body);

  if (payload.title !== undefined) job.title = payload.title;
  if (payload.company !== undefined) job.companyName = payload.company;
  if (payload.description !== undefined) job.jobDescription = payload.description;
  if (payload.requirements !== undefined) job.requirements = payload.requirements;
  if (payload.location !== undefined) job.location = payload.location;
  if (payload.type !== undefined) {
    if (!allowedJobTypes.includes(payload.type)) {
      return res.status(400).json({
        success: false,
        message: "type must be one of: full-time, part-time, internship",
      });
    }
    job.jobType = payload.type;
  }
  if (payload.salary !== undefined) job.salary = payload.salary;
  if (payload.totalSlots !== undefined) job.totalSlots = payload.totalSlots;
  if (payload.status !== undefined) job.status = payload.status;

  if (
    payload.description !== undefined &&
    payload.description !== originalDescription
  ) {
    job.category = await classifyCategory(job.jobDescription);
  }
  await job.save();

  return res.status(200).json({
    success: true,
    job: toPublicJob(job),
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
    jobs: (user.savedJobs || []).map(toPublicJob),
  });
};

exports.getMyJobs = async (req, res) => {
  if (!ensureApprovedRecruiter(req.user, res)) return;

  const jobs = await JobPost.find({ recruiter: req.user._id })
    .sort({ createdAt: -1 })
    .select(
      "title status jobType createdAt companyName location category recruiter requirements salary totalSlots updatedAt jobDescription"
    );

  return res.status(200).json({
    success: true,
    jobs: jobs.map(toPublicJob),
  });
};

exports.getRecommendedJobs = async (req, res) => {
  const user = await User.findById(req.user._id);
  const skills = Array.isArray(user.skills) ? user.skills : [];
  const studentText = skills.join(", ");

  const jobs = await JobPost.find({ status: "open" }).sort({ createdAt: -1 });
  const jobTexts = jobs.map((j) => [j.title, ...(j.requirements || [])].filter(Boolean).join(" "));

  if (!studentText || jobTexts.length === 0) {
    return res.status(200).json({
      success: true,
      jobs: jobs.map((j) => ({ ...toPublicJob(j), score: 0 })),
    });
  }

  try {
    const embeddings = await hf.featureExtraction({
      model: "sentence-transformers/all-MiniLM-L6-v2",
      inputs: [studentText, ...jobTexts],
    });

    if (!Array.isArray(embeddings) || embeddings.length !== jobTexts.length + 1) {
      return res.status(200).json({
        success: true,
        jobs: jobs.map((j) => ({ ...j.toObject(), score: 0 })),
      });
    }

    const studentVec = embeddings[0];
    if (!Array.isArray(studentVec) || studentVec.length === 0) {
      return res.status(200).json({
        success: true,
        jobs: jobs.map((j) => ({ ...j.toObject(), score: 0 })),
      });
    }

    const scored = jobs.map((job, idx) => ({
      ...toPublicJob(job),
      score: cosineSimilarity(studentVec, embeddings[idx + 1]),
    }));

    scored.sort((a, b) => b.score - a.score);
    return res.status(200).json({
      success: true,
      jobs: scored,
    });
  } catch (e) {
    // graceful failure: return jobs without scores
    return res.status(200).json({
      success: true,
      jobs: jobs.map((j) => ({ ...toPublicJob(j), score: 0 })),
    });
  }
};