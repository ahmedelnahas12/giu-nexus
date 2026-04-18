const router = require("express").Router();
const { protect } = require("../middleware/auth");
const {
  apply,
  getMyApplications,
} = require("../controllers/applicationController");

router.post("/", protect, apply);
router.get("/me", protect, getMyApplications);

module.exports = router;