const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");
const {
  getPendingUsers,
  approveUser,
  rejectUser,
  getAdminStats,
} = require("../controllers/adminController");

router.get("/users", protect, authorize("admin"), asyncHandler(getPendingUsers));
router.put("/approve/:id", protect, authorize("admin"), asyncHandler(approveUser));
router.put("/reject/:id", protect, authorize("admin"), asyncHandler(rejectUser));
router.get("/stats", protect, authorize("admin"), asyncHandler(getAdminStats));

module.exports = router;