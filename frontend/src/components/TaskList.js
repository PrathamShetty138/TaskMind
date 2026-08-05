import React from 'react';
import { format } from 'date-fns';
import './TaskList.css';

const TaskList = ({ tasks, onUpdateTask, onDeleteTask, onReschedule }) => {
  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 1: return '🔴';
      case 2: return '🟡';
      case 3: return '🟢';
      default: return '⚪';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return '#f39c12';
      case 'COMPLETED': return '#27ae60';
      case 'MISSED': return '#e74c3c';
      default: return '#95a5a6';
    }
  };

  const handleStatusChange = (taskId, newStatus) => {
    onUpdateTask(taskId, { status: newStatus });
  };

  return (
    <div className="task-list-container">
      <div className="task-list-header">
        <h2>📋 Task List</h2>
        <button onClick={onReschedule} className="reschedule-btn">
          🔄 Reschedule All
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="empty-state">
          <p>No tasks yet! Add your first task above.</p>
        </div>
      ) : (
        <div className="task-list">
          {tasks.map((task) => (
            <div key={task._id} className="task-item">
              <div className="task-header">
                <span className="priority-icon">
                  {getPriorityIcon(task.priority)}
                </span>
                <h3 className="task-title">{task.title}</h3>
                <button
                  onClick={() => onDeleteTask(task._id)}
                  className="delete-btn"
                  title="Delete task"
                >
                  ❌
                </button>
              </div>

              <div className="task-details">
                <div className="task-info">
                  <span className="info-label">Deadline:</span>
                  <span className="info-value">
                    {format(new Date(task.deadline), 'MMM dd, yyyy HH:mm')}
                  </span>
                </div>

                <div className="task-info">
                  <span className="info-label">Duration:</span>
                  <span className="info-value">{task.estimatedDuration} min</span>
                </div>

                {task.scheduledStart && (
                  <div className="task-info">
                    <span className="info-label">Scheduled:</span>
                    <span className="info-value">
                      {format(new Date(task.scheduledStart), 'MMM dd, HH:mm')}
                    </span>
                  </div>
                )}
              </div>

              <div className="task-status">
                <span 
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(task.status) }}
                >
                  {task.status}
                </span>
                
                <select
                  value={task.status}
                  onChange={(e) => handleStatusChange(task._id, e.target.value)}
                  className="status-select"
                >
                  <option value="PENDING">Pending</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="MISSED">Missed</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskList;