const jwt = require("jsonwebtoken");
const User = require("../models/User");

// PROTECT MIDDLEWARE
const protect = async (req, res, next) => {
  try {
    let token;

    // 1. Check header format: Bearer <token>
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    // 2. No token
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized, no token",
      });
    }

    // 3. Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded._id || decoded.id; // Support both _id and id
    const user = await User.findById(userId).select("-password");

console.log("DEBUG: Middleware found user:", user.email, "with role:", user.role);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    // 4. Attach user to request
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Token is invalid or expired",
    });
  }
};

// AUTHORIZE MIDDLEWARE
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Not authorized",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Not allowed to access this route",
      });
    }

    next();
  };
};

// RECRUITER-ONLY MIDDLEWARE
const recruiterOnly = (req, res, next) => {
  if (req.user && req.user.role === "recruiter") {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: "Access denied. Recruiters only.",
    });
  }
};

// ADMIN-ONLY MIDDLEWARE
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admins only.",
    });
  }
};

module.exports = { protect, authorize, recruiterOnly, adminOnly };