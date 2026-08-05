const express = require("express");
const router  = express.Router();
const auth    = require("../middleware/auth");
const upload  = require("../middleware/upload");
const {
  register, login,
  forgotPassword, resetPassword,
  getProfile, updateProfile,
  getSettings, updateSettings,
  uploadAvatar, deleteAvatar
} = require("../controllers/authController");

// Public
router.post("/register",        register);
router.post("/login",           login);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password",  resetPassword);

// Protected
router.get ("/profile",  auth, getProfile);
router.put ("/profile",  auth, updateProfile);
router.get ("/settings", auth, getSettings);
router.put ("/settings", auth, updateSettings);
router.post("/avatar",   auth, upload.single("avatar"), uploadAvatar);
router.delete("/avatar", auth, deleteAvatar);

module.exports = router;
