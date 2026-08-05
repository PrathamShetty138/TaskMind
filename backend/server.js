// Load environment variables — must be first
require("dotenv").config();

const express = require("express");
const cors    = require("cors");
const path    = require("path");

if (!process.env.MONGO_URI) {
  console.error("❌ MONGO_URI missing from .env — server cannot start");
  process.exit(1);
}
if (!process.env.JWT_SECRET) {
  console.error("❌ JWT_SECRET missing from .env — server cannot start");
  process.exit(1);
}

const connectDB = require("./config/db");
const auth      = require("./middleware/auth");
const Task      = require("./models/Task");

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ─── Connect to MongoDB, then start server ────────────────────────────────────
connectDB().then((connected) => {
  if (!connected) {
    console.error("❌ Could not connect to MongoDB. Exiting.");
    process.exit(1);
  }

  // ─── Auth Routes ────────────────────────────────────────────────────────────
  app.use("/api/auth", require("./routes/authRoutes"));

  // ─── Health Check ───────────────────────────────────────────────────────────
  app.get("/", (_req, res) => {
    res.json({ status: "running", db: "mongodb", message: "TaskMind API" });
  });

  // ─── Tasks: GET all ─────────────────────────────────────────────────────────
  app.get("/api/tasks", auth, async (req, res) => {
    try {
      const tasks = await Task.find({ user: req.userId }).sort({ createdAt: -1 });
      res.json(tasks);
    } catch (err) {
      console.error("GET /api/tasks error:", err.message);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  // ─── Tasks: POST create ─────────────────────────────────────────────────────
  app.post("/api/tasks", auth, async (req, res) => {
    try {
      const task  = new Task({ ...req.body, user: req.userId });
      const saved = await task.save();
      res.status(201).json(saved);
    } catch (err) {
      console.error("POST /api/tasks error:", err.message);
      res.status(400).json({ message: err.message });
    }
  });

  // ─── Tasks: PUT update ──────────────────────────────────────────────────────
  app.put("/api/tasks/:id", auth, async (req, res) => {
    try {
      const task = await Task.findOneAndUpdate(
        { _id: req.params.id, user: req.userId },
        req.body,
        { new: true, runValidators: true }
      );
      if (!task) return res.status(404).json({ message: "Task not found" });
      res.json(task);
    } catch (err) {
      console.error("PUT /api/tasks error:", err.message);
      res.status(400).json({ message: err.message });
    }
  });

  // ─── Tasks: DELETE ──────────────────────────────────────────────────────────
  app.delete("/api/tasks/:id", auth, async (req, res) => {
    try {
      const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
      if (!task) return res.status(404).json({ message: "Task not found" });
      res.json({ message: "Task deleted successfully" });
    } catch (err) {
      console.error("DELETE /api/tasks error:", err.message);
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  // ─── Tasks: Reschedule ──────────────────────────────────────────────────────
  app.post("/api/tasks/reschedule", auth, async (req, res) => {
    try {
      const pendingTasks = await Task.find({ user: req.userId, status: "PENDING" })
        .sort({ priority: 1, deadline: 1 });

      const { scheduleTasks } = require("./services/schedulerService");
      const scheduleResult    = await scheduleTasks(req.userId, pendingTasks);

      const tasks = await Task.find({ user: req.userId }).sort({ scheduledStart: 1 });

      res.json({
        message: `Successfully rescheduled ${scheduleResult.scheduled} tasks`,
        tasks,
        scheduleInfo: {
          scheduled:  scheduleResult.scheduled,
          nextSlot:   scheduleResult.nextSlot,
          settings:   scheduleResult.settings
        }
      });
    } catch (err) {
      console.error("POST /api/tasks/reschedule error:", err.message);
      res.status(500).json({ message: "Failed to reschedule tasks" });
    }
  });

  // ─── 404 handler ────────────────────────────────────────────────────────────
  app.use((_req, res) => {
    res.status(404).json({ message: "Route not found" });
  });

  // ─── Global error handler ───────────────────────────────────────────────────
  app.use((err, _req, res, _next) => {
    console.error("Unhandled error:", err.message);
    res.status(500).json({ message: "Internal server error" });
  });

  // ─── Start listening ────────────────────────────────────────────────────────
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
});
