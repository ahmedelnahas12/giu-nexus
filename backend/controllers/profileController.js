const User = require("../models/User");
const { extractSkills } = require("../utils/huggingface");

exports.getMyProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");
  res.status(200).json({ success: true, user });
};

exports.updateMyProfile = async (req, res) => {
  const user = await User.findById(req.user._id);

  if (req.body.name !== undefined) user.name = req.body.name;
  if (req.body.bio !== undefined) user.bio = req.body.bio;
  if (req.body.profilePicture !== undefined) user.profilePicture = req.body.profilePicture;

  await user.save();

  res.status(200).json({
    success: true,
    user,
  });
};

exports.changeMyPassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: "currentPassword and newPassword are required",
    });
  }

  const user = await User.findById(req.user._id);
  const isMatch = await user.matchPassword(currentPassword);

  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: "Current password is incorrect",
    });
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: "Password updated successfully",
  });
};

exports.extractProfileSkills = async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user.bio || !user.bio.trim()) {
    return res.status(400).json({
      success: false,
      message: "Bio is empty. Update your profile first.",
    });
  }

  try {
    const { extracted, cleanSkills } = await extractSkills(user.bio);
    user.skills = cleanSkills;
    await user.save();

    return res.status(200).json({
      success: true,
      skills: user.skills,
      extracted,
    });
  } catch (error) {
    console.error("Hugging Face skill extraction failed:", error.message);
    return res.status(200).json({
      success: true,
      skills: user.skills,
      extracted: user.skills,
    });
  }
};
