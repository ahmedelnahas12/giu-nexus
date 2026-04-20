const mongoose = require('mongoose');

const jobPostSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  companyName: {
    type: String,
    required: true
  },
  jobDescription: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  jobType: {
    type: String,
    required: true,
    enum: ['Full-time', 'Part-time', 'Internship', 'Freelance']
  },
  recruiter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Added by you
  requirements: {
    type: [String],
    required: true
  },
  salary: {
    type: Number
  },
  category: {
    type: String,
    enum: ['Frontend', 'Backend', 'AI/ML', 'DevOps', 'Data Engineering', 'Other']
  },
  totalSlots: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['open', 'closed'],
    default: 'open'
  }

}, { timestamps: true });

const JobPost = mongoose.model('JobPost', jobPostSchema);
module.exports = JobPost;