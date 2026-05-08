const Application = require("../models/Application");

exports.apply = async (req, res) => {
    try {
        const { jobId, coverLetter } = req.body;

        const existingApp = await Application.findOne({ 
            user: req.user._id, 
            job: jobId 
        });
        
        if (existingApp) {
            return res.status(400).json({ message: "You have already applied for this job" });
        }

        const app = await Application.create({
            user: req.user._id,
            job: jobId,
            coverLetter
        });
        
        res.status(201).json(app);
    } catch (err) {
        res.status(500).json({ message: "Application failed" });
    }
};

exports.getMyApplications = async (req, res) => {
    try {
        const apps = await Application.find({ user: req.user._id }).populate("job");
        res.json(apps);
    } catch (err) {
        res.status(500).json({ message: "Error retrieving applications" });
    }
};