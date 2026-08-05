const Task = require("../models/Task");
const memoryDB = require("../services/memoryDB");

const dbOnline = () => {
  try {
    const mongoose = require("mongoose");
    return mongoose.connection.readyState === 1;
  } catch { return false; }
};

exports.getTasks = async (req, res) => {
  try {
    if (dbOnline()) {
      const tasks = await Task.find({ user: req.userId }).sort({ createdAt: -1 });
      return res.json(tasks);
    } else {
      const tasks = await memoryDB.findTasksByUser(req.userId);
      return res.json(tasks);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createTask = async (req, res) => {
  try {
    if (dbOnline()) {
      const task = new Task({ ...req.body, user: req.userId });
      const savedTask = await task.save();
      return res.status(201).json(savedTask);
    } else {
      const task = await memoryDB.createTask({ ...req.body, user: req.userId });
      return res.status(201).json(task);
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};