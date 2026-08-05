const jwt = require("jsonwebtoken");
const memoryDB = require("../services/memoryDB");

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: "Access denied. No token provided." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');

    // Try DB first, fall back to memoryDB
    let user = null;
    try {
      const mongoose = require("mongoose");
      if (mongoose.connection.readyState === 1) {
        const User = require("../models/User");
        user = await User.findById(decoded.userId);
      }
    } catch (_) {}

    // Fallback to in-memory store
    if (!user) {
      user = await memoryDB.findUserById(decoded.userId);
    }

    if (!user) {
      return res.status(401).json({ message: "Invalid token. User not found." });
    }

    req.userId = user._id;
    req.user = user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error.message);
    res.status(401).json({ message: "Invalid token." });
  }
};

module.exports = auth;
