// In-memory database for offline mode
// Simulates MongoDB operations so all features work without a real DB

const bcrypt = require('bcryptjs');

class MemoryDB {
  constructor() {
    this.users = [];
    this.tasks = [];
    this._userCounter = 1;
    this._taskCounter = 1;
  }

  // ─── User Operations ──────────────────────────────────────────────

  async findUserByEmail(email) {
    return this.users.find(u => u.email === email.toLowerCase()) || null;
  }

  async findUserById(id) {
    return this.users.find(u => String(u._id) === String(id)) || null;
  }

  async createUser({ name, email, password }) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      _id: `mem_user_${this._userCounter++}`,
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      avatar: null,
      profile: {
        bio: '', jobTitle: '', company: '', location: '',
        timezone: 'UTC', phone: '', website: '',
        socialLinks: { linkedin: '', twitter: '', github: '' }
      },
      settings: {
        workingHours: { start: '09:00', end: '18:00' },
        bufferTime: 15,
        notifications: { taskReminders: true, scheduleUpdates: true, deadlineAlerts: true },
        theme: 'dark',
        scheduledTheme: { enabled: false, lightStart: '06:00', darkStart: '18:00' },
        autoReschedule: true
      },
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.push(user);
    return user;
  }

  async updateUser(id, updates) {
    const idx = this.users.findIndex(u => String(u._id) === String(id));
    if (idx === -1) return null;
    this.users[idx] = { ...this.users[idx], ...updates, updatedAt: new Date() };
    return this.users[idx];
  }

  async comparePassword(user, candidatePassword) {
    return bcrypt.compare(candidatePassword, user.password);
  }

  // ─── Task Operations ──────────────────────────────────────────────

  async findTasksByUser(userId) {
    return this.tasks
      .filter(t => String(t.user) === String(userId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  async findTaskById(id, userId) {
    return this.tasks.find(
      t => String(t._id) === String(id) && String(t.user) === String(userId)
    ) || null;
  }

  async createTask(taskData) {
    const task = {
      _id: `mem_task_${this._taskCounter++}`,
      ...taskData,
      completedAt: null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.tasks.push(task);
    return task;
  }

  async updateTask(id, userId, updates) {
    const idx = this.tasks.findIndex(
      t => String(t._id) === String(id) && String(t.user) === String(userId)
    );
    if (idx === -1) return null;

    // Auto-set completedAt when status changes to COMPLETED
    if (updates.status === 'COMPLETED' && !this.tasks[idx].completedAt) {
      updates.completedAt = new Date();
    }

    this.tasks[idx] = { ...this.tasks[idx], ...updates, updatedAt: new Date() };
    return this.tasks[idx];
  }

  async deleteTask(id, userId) {
    const idx = this.tasks.findIndex(
      t => String(t._id) === String(id) && String(t.user) === String(userId)
    );
    if (idx === -1) return null;
    const [deleted] = this.tasks.splice(idx, 1);
    return deleted;
  }

  async findPendingTasksByUser(userId) {
    return this.tasks.filter(
      t => String(t.user) === String(userId) && t.status === 'PENDING'
    ).sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority;
      return new Date(a.deadline) - new Date(b.deadline);
    });
  }
}

// Singleton instance shared across the app
const memoryDB = new MemoryDB();
module.exports = memoryDB;
