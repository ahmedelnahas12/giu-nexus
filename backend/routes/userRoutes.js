const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");
const {
  getUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
} = require("../controllers/userController");

router.get("/", protect, authorize("admin"), asyncHandler(getUsers));
router.get("/:id", protect, authorize("admin"), asyncHandler(getUserById));
router.patch("/:id/status", protect, authorize("admin"), asyncHandler(updateUserStatus));
router.delete("/:id", protect, authorize("admin"), asyncHandler(deleteUser));

module.exports = router;