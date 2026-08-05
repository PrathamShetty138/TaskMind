const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    title: { 
      type: String, 
      required: true,
      trim: true,
      maxlength: 200
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000
    },
    priority: { 
      type: Number, 
      default: 2,
      min: 1,
      max: 3,
      enum: [1, 2, 3] // 1=High, 2=Medium, 3=Low
    },
    deadline: { 
      type: Date, 
      required: true
    },
    estimatedDuration: { 
      type: Number, 
      required: true,
      min: 15,
      max: 480 // Max 8 hours
    },
    status: {
      type: String,
      enum: ["PENDING", "IN_PROGRESS", "COMPLETED", "MISSED", "CANCELLED"],
      default: "PENDING",
    },
    scheduledStart: {
      type: Date,
      index: true
    },
    scheduledEnd: {
      type: Date,
      index: true
    },
    category: {
      type: String,
      enum: ["WORK", "PERSONAL", "URGENT", "MEETING", "LEARNING", "OTHER"],
      default: "OTHER"
    },
    tags: [{
      type: String,
      trim: true,
      maxlength: 50
    }],
    completedAt: Date,
    actualDuration: Number, // In minutes
    notes: {
      type: String,
      maxlength: 500
    }
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual for checking if task is overdue
taskSchema.virtual('isOverdue').get(function() {
  return this.status === 'PENDING' && new Date() > this.deadline;
});

// Virtual for time until deadline
taskSchema.virtual('timeUntilDeadline').get(function() {
  const now = new Date();
  const deadline = new Date(this.deadline);
  return Math.max(0, deadline.getTime() - now.getTime());
});

// Index for efficient queries
taskSchema.index({ user: 1, status: 1, priority: 1, deadline: 1 });
taskSchema.index({ user: 1, scheduledStart: 1, scheduledEnd: 1 });
taskSchema.index({ user: 1, category: 1, status: 1 });

// Pre-save middleware to update completedAt
taskSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'COMPLETED' && !this.completedAt) {
    this.completedAt = new Date();
  }
  next();
});

module.exports = mongoose.model("Task", taskSchema);
