const User = require("../models/User");
const { extractSkills } = require("../utils/hfService");

// @desc    Get current user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("savedJobs");
    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update basic profile info (Merged with team fields)
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    // Fields you created
    if (req.body.name !== undefined) user.name = req.body.name;
    if (req.body.bio !== undefined) user.bio = req.body.bio;
    if (req.body.profilePicture !== undefined) user.profilePicture = req.body.profilePicture;
    if (req.body.skills !== undefined) user.skills = req.body.skills;

    // New fields from teammates
    if (req.body.experience !== undefined) user.experience = req.body.experience;
    if (req.body.education !== undefined) user.education = req.body.education;
    if (req.body.githubProfile !== undefined) user.githubProfile = req.body.githubProfile;

    await user.save();
    res.status(200).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    AI Skill Extraction (Merged with teammate's safety catch)
exports.extractProfileSkills = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user.bio || !user.bio.trim()) {
      return res.status(400).json({ success: false, message: "Bio is empty. Update your bio first." });
    }

    // Attempt AI extraction
    const extractedData = await extractSkills(user.bio);
    
    // Support both simple array and teammate's object format
    const skillsToSave = Array.isArray(extractedData) ? extractedData : (extractedData.cleanSkills || extractedData.extracted || []);
    
    user.skills = skillsToSave;
    await user.save();

    res.status(200).json({
      success: true,
      skills: user.skills,
      extracted: skillsToSave
    });
  } catch (error) {
    console.error("Skill extraction failed, falling back to current skills:", error.message);
    res.status(200).json({
      success: true,
      skills: user.skills, // Fallback so frontend doesn't crash
      message: "AI extraction hit a temporary snag, using current profile data."
    });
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
    
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Current password is incorrect" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: "New password must be at least 6 characters" });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Alias names to support all route versions
exports.getMyProfile = exports.getProfile;
exports.updateMyProfile = exports.updateProfile;
exports.changeMyPassword = exports.changePassword;