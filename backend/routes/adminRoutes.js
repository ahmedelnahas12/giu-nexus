const router = require("express").Router();
const { protect, adminOnly } = require("../middleware/auth");
const {
  getPendingUsers,
  approveUser,
  rejectUser,
} = require("../controllers/adminController");

router.get("/users", protect, adminOnly, getPendingUsers);
router.put("/approve/:id", protect, adminOnly, approveUser);
router.put("/reject/:id", protect, adminOnly, rejectUser);

module.exports = router;