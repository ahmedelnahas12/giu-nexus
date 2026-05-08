const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const authMiddleware = require("../middleware/auth");

const protect = authMiddleware.protect || authMiddleware.auth || authMiddleware;
const adminOnly = authMiddleware.adminOnly || ((req, res, next) => next());

router.get("/users", protect, adminOnly, adminController.getPendingUsers);
router.put("/approve/:id", protect, adminOnly, adminController.approveUser);
router.put("/reject/:id", protect, adminOnly, adminController.rejectUser);

module.exports = router;