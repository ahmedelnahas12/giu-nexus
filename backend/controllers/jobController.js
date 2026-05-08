const JobPost = require("../models/JobPost");
const User = require("../models/User");
const { extractSkills } = require("../utils/hfService");

exports.createJob = async (req, res) => {
    try {
    
        const aiCategory = await extractSkills(req.body.description); 
        
        const job = await JobPost.create({
            ...req.body,
            category: aiCategory[0] || "General", 
            createdBy: req.user._id 
        });
        res.status(201).json(job);
    } catch (err) {
        res.status(500).json({ message: "Error creating job" });
    }
};

exports.getJobs = async (req, res) => {
    const jobs = await JobPost.find().populate("createdBy", "name");
    res.json(jobs);
};

exports.getJob = async (req, res) => {
    const job = await JobPost.findById(req.params.id);
    res.json(job);
};

exports.updateJob = async (req, res) => {
    const job = await JobPost.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Not found" });
    
    Object.assign(job, req.body);
    await job.save();
    res.json(job);
};

exports.deleteJob = async (req, res) => {
    await JobPost.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
};

exports.getRecommendations = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
      
        const recommended = await JobPost.find({
            category: { $in: user.skills }
        });
        res.json(recommended);
    } catch (err) {
        res.status(500).json({ message: "Error fetching recommendations" });
    }
};