const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { sendEmail } = require("../services/emailService");

const httpError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

// Helper to generate JWT token
const generateToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });

// POST /api/v1/auth/register
exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    throw httpError("name, email, password and role are required", 400);
  }

  const existing = await User.findOne({ email });
  if (existing) {
    throw httpError("Email already in use", 400);
  }

  if (!["jobSeeker", "recruiter"].includes(role)) {
    throw httpError("role must be jobSeeker or recruiter", 400);
  }

  // Keep plain password so User pre-save hook hashes once.
  const user = await User.create({
    name,
    email,
    password,
    role,
    status: role === "recruiter" ? "pending" : "approved",
  });

  const token = generateToken(user);

  res.status(201).json({
    success: true,
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    },
  });
};

// POST /api/v1/auth/login
exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw httpError("Invalid email or password", 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw httpError("Invalid email or password", 401);
  }

  const token = generateToken(user);

  res.status(200).json({
    success: true,
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      profilePicture: user.profilePicture,
      skills: user.skills,
    },
  });
};

// POST /api/v1/auth/logout
exports.logout = async (req, res) => {
  res.status(200).json({ success: true, message: "Logged out successfully" });
};

// POST /api/v1/auth/forgot-password
exports.forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  if (user) {
    const resetToken = crypto.randomBytes(20).toString("hex");
    user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;
    await user.save();

    const resetUrl = `http://localhost:5005/api/v1/auth/reset-password/${resetToken}`;
    // Keep this endpoint enumeration-safe.
    await sendEmail({
      to: user.email,
      subject: "Password Reset",
      text: `Reset your password here: ${resetUrl}`,
    }).catch(() => null);
  }

  res.status(200).json({ success: true, message: "Password reset email sent" });
};

// PATCH /api/v1/auth/reset-password/:token
exports.resetPassword = async (req, res) => {
  const hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  }).select("+password");

  if (!user) {
    throw httpError("Token is invalid or has expired", 400);
  }

  if (!req.body.password || req.body.password.length < 6) {
    throw httpError("password is required and must be at least 6 characters", 400);
  }

  // Keep plain password so User pre-save hook hashes once.
  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  const token = generateToken(user);

  res.status(200).json({
    success: true,
    token,
    user: { _id: user._id, name: user.name, role: user.role },
  });
};