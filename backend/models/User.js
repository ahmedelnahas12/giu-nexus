const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['student', 'recruiter', 'admin'], default: 'student' },
    bio: { type: String, default: "" },
    skills: [String],
    experience: [
        {
            title: { type: String },
            company: { type: String },
            duration: { type: String }
        }
    ],
    education: [
        {
            institution: { type: String },
            degree: { type: String },
            year: { type: String }
        }
    ]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
