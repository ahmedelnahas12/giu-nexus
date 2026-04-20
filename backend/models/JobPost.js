// JobPost model placeholder
const mongoose = require('mongoose');

const jobPostSchema = new mongoose.Schema({
  title: String,
  description: String,
  company: String,
  location: String,
  salary: String,
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
});

module.exports = mongoose.model('JobPost', jobPostSchema);
