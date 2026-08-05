const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    password: {
      type: String,
      required: true,
      minlength: 6
    },
    avatar: {
      type: String,
      default: null
    },
    profile: {
      bio: { type: String, maxlength: 500, default: '' },
      jobTitle: { type: String, maxlength: 100, default: '' },
      company: { type: String, maxlength: 100, default: '' },
      location: { type: String, maxlength: 100, default: '' },
      timezone: { type: String, default: 'UTC' },
      phone: { type: String, default: '' },
      website: { type: String, default: '' },
      socialLinks: {
        linkedin: { type: String, default: '' },
        twitter: { type: String, default: '' },
        github: { type: String, default: '' }
      }
    },
    isActive: {
      type: Boolean,
      default: true
    },
    passwordResetToken:  { type: String, default: null },
    passwordResetExpiry: { type: Date,   default: null },
    settings: {
      workingHours: {
        start: { type: String, default: '09:00' },
        end: { type: String, default: '18:00' }
      },
      bufferTime: { type: Number, default: 15 },
      notifications: {
        taskReminders: { type: Boolean, default: true },
        scheduleUpdates: { type: Boolean, default: true },
        deadlineAlerts: { type: Boolean, default: true }
      },
      theme: { type: String, default: 'dark', enum: ['light', 'dark', 'auto'] },
      scheduledTheme: {
        enabled: { type: Boolean, default: false },
        lightStart: { type: String, default: '06:00' },
        darkStart: { type: String, default: '18:00' }
      },
      autoReschedule: { type: Boolean, default: true }
    }
  },
  { 
    timestamps: true,
    toJSON: { 
      transform: function(doc, ret) {
        delete ret.password;
        return ret;
      }
    }
  }
);

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);