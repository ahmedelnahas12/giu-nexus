const mongoose = require("mongoose");

const jobPostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    jobDescription: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    jobType: {
      type: String,
      required: true,
      enum: ["full-time", "part-time", "internship"],
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    requirements: {
      type: [String],
      required: true,
      default: [],
    },
    salary: {
      type: Number,
    },
    category: {
      type: String,
      enum: ["Frontend", "Backend", "AI/ML", "DevOps", "Data Engineering", "Other"],
      default: "Other",
    },
    totalSlots: {
      type: Number,
      default: 1,
    },
    status: {
      type: String,
      enum: ["open", "closed"],
      default: "open",
    },
  },
  { timestamps: true }
);

const JobPost = mongoose.model("JobPost", jobPostSchema);
module.exports = JobPost;