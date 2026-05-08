const router = require("express").Router();
const { protect } = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");
const {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");

router.post("/register", asyncHandler(register));
router.post("/login", asyncHandler(login));
router.post("/logout", protect, asyncHandler(logout));
router.post("/forgot-password", asyncHandler(forgotPassword));
router.patch("/reset-password/:token", asyncHandler(resetPassword));

module.exports = router;