// Application model placeholder
const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'JobPost' },
  status: { type: String, default: 'pending' },
  resumeUrl: String,
});

module.exports = mongoose.model('Application', applicationSchema);
