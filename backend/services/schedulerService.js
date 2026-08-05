const User = require('../models/User');

const scheduleTasks = async (userId, tasks = []) => {
  console.log("🤖 Scheduling tasks for user:", userId);
  
  try {
    // Get user settings
    const user = await User.findById(userId);
    const settings = user?.settings || {
      workingHours: { start: '09:00', end: '18:00' },
      bufferTime: 15,
      autoReschedule: true
    };

    if (!settings.autoReschedule) {
      console.log("⏸️ Auto-reschedule disabled for user");
      return { scheduled: 0, missed: 0, nextSlot: new Date() };
    }

    // Parse working hours
    const [startHour, startMinute] = settings.workingHours.start.split(':').map(Number);
    const [endHour, endMinute] = settings.workingHours.end.split(':').map(Number);
    
    // Create working hours boundaries
    const now = new Date();
    const workStart = new Date(now);
    workStart.setHours(startHour, startMinute, 0, 0);
    
    const workEnd = new Date(now);
    workEnd.setHours(endHour, endMinute, 0, 0);

    // If current time is outside working hours, start from next working day
    let currentTime = new Date();
    if (currentTime < workStart) {
      currentTime = new Date(workStart);
    } else if (currentTime > workEnd) {
      // Move to next day's start
      currentTime = new Date(workStart);
      currentTime.setDate(currentTime.getDate() + 1);
    }

    let scheduledCount = 0;
    const bufferMinutes = settings.bufferTime || 15;

    // Sort tasks by priority and deadline
    const sortedTasks = tasks.sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority - b.priority; // 1=high, 2=medium, 3=low
      }
      return new Date(a.deadline) - new Date(b.deadline);
    });

    for (let task of sortedTasks) {
      if (task.status !== 'PENDING') continue;

      const duration = task.estimatedDuration || 60;
      const start = new Date(currentTime);
      const end = new Date(currentTime.getTime() + duration * 60000);

      // Check if task fits within working hours
      const taskWorkEnd = new Date(start);
      taskWorkEnd.setHours(endHour, endMinute, 0, 0);

      if (end > taskWorkEnd) {
        // Move to next working day
        currentTime = new Date(start);
        currentTime.setDate(currentTime.getDate() + 1);
        currentTime.setHours(startHour, startMinute, 0, 0);
        continue;
      }

      // Schedule the task
      task.scheduledStart = start;
      task.scheduledEnd = end;
      
      if (task.save) {
        await task.save();
      }

      scheduledCount++;
      
      // Add buffer time
      currentTime = new Date(end.getTime() + bufferMinutes * 60000);
    }

    console.log(`✅ Scheduled ${scheduledCount} tasks with user preferences`);
    
    return {
      scheduled: scheduledCount,
      missed: 0,
      nextSlot: currentTime,
      settings: {
        workingHours: settings.workingHours,
        bufferTime: settings.bufferTime
      }
    };
    
  } catch (error) {
    console.error("❌ Scheduling error:", error);
    return { scheduled: 0, missed: 0, nextSlot: new Date() };
  }
};

module.exports = { scheduleTasks };