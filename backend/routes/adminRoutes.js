const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getPendingUsers,
  approveUser,
  rejectUser,
  getAdminStats,
} = require("../controllers/adminController");

router.get("/users", protect, authorize("admin"), getPendingUsers);
router.put("/approve/:id", protect, authorize("admin"), approveUser);
router.put("/reject/:id", protect, authorize("admin"), rejectUser);
router.get("/stats", protect, authorize("admin"), getAdminStats);

module.exports = router;