import React from 'react';
import { format, isToday, isTomorrow, addDays } from 'date-fns';
import './ScheduleView.css';

const ScheduleView = ({ tasks }) => {
  const scheduledTasks = tasks.filter(task => task.scheduledStart && task.status === 'PENDING');
  
  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 1: return '🔴';
      case 2: return '🟡';
      case 3: return '🟢';
      default: return '⚪';
    }
  };

  const getDateLabel = (date) => {
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'EEEE, MMM dd');
  };

  const groupTasksByDate = (tasks) => {
    const groups = {};
    tasks.forEach(task => {
      const date = format(new Date(task.scheduledStart), 'yyyy-MM-dd');
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(task);
    });
    return groups;
  };

  const taskGroups = groupTasksByDate(scheduledTasks);
  const sortedDates = Object.keys(taskGroups).sort();

  return (
    <div className="schedule-view-container">
      <div className="schedule-header">
        <h2>📅 Intelligent Schedule</h2>
        <div className="schedule-stats">
          <span className="stat">
            <strong>{scheduledTasks.length}</strong> tasks scheduled
          </span>
          <span className="stat">
            <strong>{tasks.filter(t => t.status === 'COMPLETED').length}</strong> completed
          </span>
        </div>
      </div>

      {scheduledTasks.length === 0 ? (
        <div className="empty-schedule">
          <div className="empty-icon">🤖</div>
          <h3>No scheduled tasks yet</h3>
          <p>Add some tasks and watch the AI organize them automatically!</p>
        </div>
      ) : (
        <div className="schedule-timeline">
          {sortedDates.map(date => (
            <div key={date} className="day-group">
              <div className="day-header">
                <h3>{getDateLabel(new Date(date))}</h3>
                <span className="day-date">{format(new Date(date), 'MMM dd, yyyy')}</span>
              </div>
              
              <div className="day-tasks">
                {taskGroups[date].map(task => (
                  <div key={task._id} className="scheduled-task">
                    <div className="task-time">
                      <div className="start-time">
                        {format(new Date(task.scheduledStart), 'HH:mm')}
                      </div>
                      <div className="duration">
                        {task.estimatedDuration}m
                      </div>
                    </div>
                    
                    <div className="task-content">
                      <div className="task-header-schedule">
                        <span className="priority-icon">
                          {getPriorityIcon(task.priority)}
                        </span>
                        <h4 className="task-title-schedule">{task.title}</h4>
                      </div>
                      
                      <div className="task-meta">
                        <span className="deadline-info">
                          Due: {format(new Date(task.deadline), 'MMM dd, HH:mm')}
                        </span>
                      </div>
                    </div>
                    
                    <div className="task-progress">
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: '0%' }}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="schedule-footer">
        <div className="ai-info">
          <span className="ai-icon">🧠</span>
          <div className="ai-text">
            <strong>AI Scheduling Active</strong>
            <p>Tasks are automatically organized by priority and deadlines</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScheduleView;