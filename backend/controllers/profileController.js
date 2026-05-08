const User = require("../models/User");
const { extractSkills } = require("../utils/hfService"); // Stick to the path you've been using

// @desc    Get current user profile
exports.getProfile = async (req, res) => {
  try {
    // .select("-password") ensures we don't send the hashed password to the frontend
    const user = await User.findById(req.user._id).select("-password").populate("savedJobs");
    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update basic profile info
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (req.body.name !== undefined) user.name = req.body.name;
    if (req.body.bio !== undefined) user.bio = req.body.bio;
    if (req.body.profilePicture !== undefined) user.profilePicture = req.body.profilePicture;
    if (req.body.skills !== undefined) user.skills = req.body.skills;

    await user.save();
    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    AI Skill Extraction from Bio
exports.extractProfileSkills = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user.bio || !user.bio.trim()) {
      return res.status(400).json({ success: false, message: "Bio is empty. Update your bio first." });
    }

    const extracted = await extractSkills(user.bio);
    user.skills = extracted;
    await user.save();

    res.status(200).json({
      success: true,
      skills: user.skills,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "AI extraction failed" });
  }
};

// @desc    Change Password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "Both passwords are required" });
    }

    const user = await User.findById(req.user._id).select("+password");
    
    // Use the model's built-in matcher (from your team's version)
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Current password is incorrect" });
    }

    // Just set the plain password; the User model's pre-save hook will hash it!
    user.password = newPassword;
    await user.save();

    res.status(200).json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Alias names to support both your routes and your team's routes
exports.getMyProfile = exports.getProfile;
exports.updateMyProfile = exports.updateProfile;
exports.changeMyPassword = exports.changePassword;