const jwt    = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const path   = require("path");
const fs     = require("fs");
const { sendWelcomeEmail } = require("../services/emailService");
const memoryDB = require("../services/memoryDB");

// ─── Helpers ──────────────────────────────────────────────────────────────────
const dbOnline = () => {
  try {
    const mongoose = require("mongoose");
    return mongoose.connection.readyState === 1;
  } catch { return false; }
};

const getUser      = async (id)    => dbOnline() ? require("../models/User").findById(id)          : memoryDB.findUserById(id);
const findByEmail  = async (email) => dbOnline() ? require("../models/User").findOne({ email })    : memoryDB.findUserByEmail(email);

const generateToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET || "your-secret-key", { expiresIn: "7d" });

const safeUser = (u) => ({
  id:        u._id,
  name:      u.name,
  email:     u.email,
  avatar:    u.avatar   || null,
  profile:   u.profile  || {},
  settings:  u.settings || {},
  createdAt: u.createdAt
});

// ─── Register ─────────────────────────────────────────────────────────────────
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    console.log("📝 Register:", email, "| DB:", dbOnline() ? "online" : "offline");

    const existing = await findByEmail(email);
    if (existing) return res.status(400).json({ message: "User already exists with this email" });

    let user;
    if (dbOnline()) {
      const User = require("../models/User");
      user = new User({ name, email, password });
      await user.save();
      console.log("✅ User saved to MongoDB");
    } else {
      user = await memoryDB.createUser({ name, email, password });
      console.log("⚠️ User saved to memory");
    }

    const token = generateToken(user._id);

    sendWelcomeEmail(email, name)
      .then(r => console.log(r.success ? `✅ Welcome email → ${email}` : `⚠️ Email: ${r.message}`))
      .catch(e => console.error("❌ Email error:", e.message));

    res.status(201).json({ message: "User registered successfully", token, user: safeUser(user) });
  } catch (error) {
    console.error("Register error:", error);
    res.status(400).json({ message: error.message });
  }
};

// ─── Login ────────────────────────────────────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log("🔐 Login:", email, "| DB:", dbOnline() ? "online" : "offline");

    let user;
    if (dbOnline()) {
      const User = require("../models/User");
      user = await User.findOne({ email }).select("+password");
    } else {
      user = await memoryDB.findUserByEmail(email);
    }

    if (!user) return res.status(401).json({ message: "Invalid email or password" });

    const valid = user.comparePassword
      ? await user.comparePassword(password)
      : await bcrypt.compare(password, user.password);

    if (!valid) return res.status(401).json({ message: "Invalid email or password" });

    const token = generateToken(user._id);
    res.json({ message: "Login successful", token, user: safeUser(user) });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: error.message });
  }
};

// ─── Forgot Password ──────────────────────────────────────────────────────────
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    // Always respond the same to prevent email enumeration
    res.json({ message: "If that email is registered, a reset link has been sent." });

    // Do the work asynchronously
    const user = await findByEmail(email);
    if (!user) return; // silently stop, response already sent

    // Generate a reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetExpiry = Date.now() + 60 * 60 * 1000; // 1 hour

    if (dbOnline()) {
      const User = require("../models/User");
      await User.findByIdAndUpdate(user._id, {
        passwordResetToken: resetToken,
        passwordResetExpiry: resetExpiry
      });
    } else {
      await memoryDB.updateUser(user._id, {
        passwordResetToken: resetToken,
        passwordResetExpiry: resetExpiry
      });
    }

    // Send reset email
    const { sendPasswordResetEmail } = require("../services/emailService");
    if (sendPasswordResetEmail) {
      await sendPasswordResetEmail(email, user.name, resetToken);
    } else {
      console.log(`🔑 Password reset token for ${email}: ${resetToken}`);
    }
  } catch (error) {
    console.error("Forgot password error:", error);
    // Already responded, just log
  }
};

// ─── Reset Password ───────────────────────────────────────────────────────────
exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ message: "Token and password are required" });
    if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters" });

    let user;
    if (dbOnline()) {
      const User = require("../models/User");
      user = await User.findOne({
        passwordResetToken: token,
        passwordResetExpiry: { $gt: Date.now() }
      });
    } else {
      const all = memoryDB.users.filter(
        u => u.passwordResetToken === token && u.passwordResetExpiry > Date.now()
      );
      user = all[0] || null;
    }

    if (!user) return res.status(400).json({ message: "Invalid or expired reset token" });

    const hashed = await bcrypt.hash(password, 12);

    if (dbOnline()) {
      const User = require("../models/User");
      await User.findByIdAndUpdate(user._id, {
        password: hashed,
        passwordResetToken: undefined,
        passwordResetExpiry: undefined
      });
    } else {
      await memoryDB.updateUser(user._id, {
        password: hashed,
        passwordResetToken: undefined,
        passwordResetExpiry: undefined
      });
    }

    res.json({ message: "Password reset successfully. You can now sign in." });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ message: "Failed to reset password" });
  }
};

// ─── Get Profile ──────────────────────────────────────────────────────────────
exports.getProfile = async (req, res) => {
  try {
    const user = await getUser(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user: safeUser(user) });
  } catch (error) {
    console.error("Profile error:", error);
    res.status(500).json({ message: error.message });
  }
};

// ─── Update Profile ───────────────────────────────────────────────────────────
exports.updateProfile = async (req, res) => {
  try {
    const { name, profile } = req.body;
    const updates = {};
    if (name)    updates.name    = name;
    if (profile) updates.profile = profile;

    let user;
    if (dbOnline()) {
      const User = require("../models/User");
      user = await User.findByIdAndUpdate(req.userId, updates, { new: true, runValidators: true });
    } else {
      user = await memoryDB.updateUser(req.userId, updates);
    }

    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "Profile updated successfully", user: safeUser(user) });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(400).json({ message: error.message });
  }
};

// ─── Get Settings ─────────────────────────────────────────────────────────────
exports.getSettings = async (req, res) => {
  try {
    const user = await getUser(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const defaults = {
      workingHours: { start: "09:00", end: "18:00" },
      bufferTime: 15,
      notifications: { taskReminders: true, scheduleUpdates: true, deadlineAlerts: true },
      theme: "dark",
      scheduledTheme: { enabled: false, lightStart: "06:00", darkStart: "18:00" },
      autoReschedule: true
    };

    res.json({ settings: user.settings || defaults });
  } catch (error) {
    console.error("Get settings error:", error);
    res.status(500).json({ message: error.message });
  }
};

// ─── Update Settings ──────────────────────────────────────────────────────────
exports.updateSettings = async (req, res) => {
  try {
    const { settings } = req.body;
    let user;
    if (dbOnline()) {
      const User = require("../models/User");
      user = await User.findByIdAndUpdate(req.userId, { settings }, { new: true, runValidators: true });
    } else {
      user = await memoryDB.updateUser(req.userId, { settings });
    }
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "Settings updated successfully", settings: user.settings });
  } catch (error) {
    console.error("Update settings error:", error);
    res.status(400).json({ message: error.message });
  }
};

// ─── Upload Avatar ────────────────────────────────────────────────────────────
exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    const user = await getUser(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.avatar) {
      const old = path.join(__dirname, "../uploads/avatars", path.basename(user.avatar));
      if (fs.existsSync(old)) fs.unlinkSync(old);
    }

    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    let updated;
    if (dbOnline()) {
      const User = require("../models/User");
      updated = await User.findByIdAndUpdate(req.userId, { avatar: avatarUrl }, { new: true });
    } else {
      updated = await memoryDB.updateUser(req.userId, { avatar: avatarUrl });
    }
    res.json({ message: "Avatar uploaded", avatar: avatarUrl, user: safeUser(updated) });
  } catch (error) {
    console.error("Upload avatar error:", error);
    res.status(500).json({ message: error.message });
  }
};

// ─── Delete Avatar ────────────────────────────────────────────────────────────
exports.deleteAvatar = async (req, res) => {
  try {
    const user = await getUser(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.avatar) {
      const p = path.join(__dirname, "../uploads/avatars", path.basename(user.avatar));
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }

    let updated;
    if (dbOnline()) {
      const User = require("../models/User");
      updated = await User.findByIdAndUpdate(req.userId, { avatar: null }, { new: true });
    } else {
      updated = await memoryDB.updateUser(req.userId, { avatar: null });
    }
    res.json({ message: "Avatar deleted", user: safeUser(updated) });
  } catch (error) {
    console.error("Delete avatar error:", error);
    res.status(500).json({ message: error.message });
  }
};
