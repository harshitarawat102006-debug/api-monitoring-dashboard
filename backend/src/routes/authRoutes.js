const express = require("express");
const router = express.Router();
const { signup, login, googleAuth, getMe, updateProfile, changePassword } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

router.post("/signup", signup);
router.post("/login", login);
router.post("/google", googleAuth);
router.get("/me", protect, getMe);
router.put("/me", protect, updateProfile);
router.put("/password", protect, changePassword);

module.exports = router;