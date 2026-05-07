const User = require("../models/User");

exports.getProfile = async (req, res) => {
  res.json(req.user);
};

exports.updateProfile = async (req, res) => {
  const user = await User.findById(req.user._id);

  user.name = req.body.name || user.name;
  user.bio = req.body.bio || user.bio;
  user.profilePicture = req.body.profilePicture || user.profilePicture;

  await user.save();
  const sendEmail = require("../services/emailService");

const resetUrl = `http://localhost:5000/api/v1/auth/reset-password/${resetToken}`;
await sendEmail({
  to: user.email,
  subject: "Password Reset",
  text: `Reset your password here: ${resetUrl}`,
});
  res.json(user);
};