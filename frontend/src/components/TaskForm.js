import React, { useState } from 'react';
import './TaskForm.css';

const TaskForm = ({ onAddTask }) => {
  const [formData, setFormData] = useState({
    title: '',
    priority: 1,
    deadline: '',
    estimatedDuration: 60
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.deadline) {
      alert('Please fill in all required fields');
      return;
    }

    onAddTask({
      ...formData,
      deadline: new Date(formData.deadline).toISOString(),
      priority: parseInt(formData.priority),
      estimatedDuration: parseInt(formData.estimatedDuration)
    });

    // Reset form
    setFormData({
      title: '',
      priority: 1,
      deadline: '',
      estimatedDuration: 60
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="task-form-container">
      <h2>➕ Add New Task</h2>
      <form onSubmit={handleSubmit} className="task-form">
        <div className="form-group">
          <label htmlFor="title">Task Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter task description"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="priority">Priority Level</label>
          <select
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
          >
            <option value={1}>🔴 High Priority</option>
            <option value={2}>🟡 Medium Priority</option>
            <option value={3}>🟢 Low Priority</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="deadline">Deadline *</label>
          <input
            type="datetime-local"
            id="deadline"
            name="deadline"
            value={formData.deadline}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="estimatedDuration">Duration (minutes)</label>
          <input
            type="number"
            id="estimatedDuration"
            name="estimatedDuration"
            value={formData.estimatedDuration}
            onChange={handleChange}
            min="15"
            step="15"
          />
        </div>

        <button type="submit" className="submit-btn">
          🚀 Add Task & Auto-Schedule
        </button>
      </form>
    </div>
  );
};

export default TaskForm;