const mongoose = require("mongoose");

const connectDB = async () => {
  const baseOpts = {
    serverSelectionTimeoutMS: 8000,
    socketTimeoutMS: 30000,
    connectTimeoutMS: 8000,
    family: 4,        // force IPv4
    retryWrites: true,
    w: "majority",
  };

  // 1️⃣  Try the SRV URI from .env
  if (!process.env.MONGO_URI) {
    console.error("❌ MONGO_URI is not set in environment variables");
    return false;
  }

  try {
    console.log("🔄 Attempting MongoDB connection...");
    await mongoose.connect(process.env.MONGO_URI, baseOpts);
    console.log("✅ MongoDB Connected Successfully");

    // Handle disconnect events and auto-reconnect
    mongoose.connection.on("disconnected", () => {
      console.warn("⚠️  MongoDB disconnected. Reconnecting...");
      setTimeout(() => mongoose.connect(process.env.MONGO_URI, baseOpts).catch(() => {}), 5000);
    });

    mongoose.connection.on("error", (err) => {
      console.error("❌ MongoDB error:", err.message);
    });

    return true;
  } catch (e) {
    console.error(`❌ MongoDB connection failed: ${e.message}`);
    console.log("⚠️  Running in offline (in-memory) mode — data will reset on restart");
    return false;
  }
};

module.exports = connectDB;
