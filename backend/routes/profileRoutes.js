const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const middleware = require('../middleware/auth'); 

const auth = typeof middleware === 'function' ? middleware : (middleware.protect || middleware.auth);

console.log("✅ Router loading...");
console.log("Auth check (Should be function):", typeof auth);

router.get("/get", auth, profileController.getProfile);
router.patch("/update", auth, profileController.updateProfile);
router.post("/extract-skills", auth, profileController.updateProfileWithAI);
router.patch("/change-password", auth, profileController.changePassword);

module.exports = router;