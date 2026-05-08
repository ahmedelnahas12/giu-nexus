const User = require("../models/User");
const { extractSkills } = require("../utils/hfService");
const bcrypt = require('bcryptjs'); 

console.log("✅ Profile Controller Loaded Successfully");

exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const updatedUser = await User.findByIdAndUpdate(req.user._id, req.body, { new: true });
        res.status(200).json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateProfileWithAI = async (req, res) => {
    try {
        const { bio } = req.body;
        const extractedSkills = await extractSkills(bio);
        const updatedUser = await User.findByIdAndUpdate(
            req.user._id, 
            { bio, skills: extractedSkills }, 
            { new: true }
        );
        res.status(200).json({ success: true, profile: updatedUser });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await User.findById(req.user._id);

        // 1. Verify current password
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Current password is incorrect" });
        }

        // 2. Hash new password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);

        await user.save();
        res.status(200).json({ message: "Password changed successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};