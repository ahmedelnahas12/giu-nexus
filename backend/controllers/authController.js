const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { sendEmail } = require("../services/emailService");

// Helper for cleaner error handling (from teammate)
const httpError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

// Helper to generate JWT token (Supports both _id and id for team compatibility)
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, _id: user._id, role: user.role }, 
    process.env.JWT_SECRET, 
    { expiresIn: process.env.JWT_EXPIRE || "7d" }
  );
};

// --- REGISTER ---
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: "Name, email, password, and role are required" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: "Email already in use" });
    }

    if (!["jobSeeker", "recruiter"].includes(role)) {
      return res.status(400).json({ success: false, message: "Role must be jobSeeker or recruiter" });
    }

    // Pass plain password; User model pre-save hook handles hashing
    const user = await User.create({
      name,
      email,
      password,
      role,
      status: role === "recruiter" ? "pending" : "approved",
    });

    const userPayload = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    };

    if (role === "recruiter" && user.status === "pending") {
      return res.status(201).json({
        success: true,
        user: userPayload,
        message: "Account created. Your recruiter account is pending admin approval.",
      });
    }

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      token,
      user: userPayload,
    });
  } catch (err) {
    res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};

// --- LOGIN ---
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // --- ADD THESE TWO LINES HERE ---
    console.log("DEBUG: Attempting login for email:", email);
    console.log("DEBUG: Incoming password length:", password ? password.length : 0);

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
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
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// --- FORGOT PASSWORD ---
exports.forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (user) {
      const resetToken = crypto.randomBytes(20).toString("hex");
      user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
      user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; 
      await user.save();

      const resetUrl = `http://localhost:5005/api/v1/auth/reset-password/${resetToken}`;
      
      await sendEmail({
        to: user.email,
        subject: "Password Reset Request",
        text: `Reset your password here: ${resetUrl}`,
      }).catch(() => console.log("Email failed to send, check service config."));
    }

    // Always send 200 for security reasons
    res.status(200).json({ success: true, message: "If account exists, reset email sent" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// --- RESET PASSWORD ---
exports.resetPassword = async (req, res) => {
  try {
    const hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    }).select("+password");

    if (!user) {
      return res.status(400).json({ success: false, message: "Token is invalid or has expired" });
    }

    if (!req.body.password || req.body.password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    const token = generateToken(user);
    res.status(200).json({ success: true, token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// --- LOGOUT ---
exports.logout = async (req, res) => {
  res.status(200).json({ success: true, message: "Logged out successfully" });
};