import React from 'react';
import { format, isToday, isTomorrow, isPast } from 'date-fns';
import { Clock, CheckCircle2, ArrowRight, Flame, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const getPriorityColor = (p) => ({ 1: 'var(--danger)', 2: 'var(--warning)', 3: 'var(--success)' })[p] ?? 'var(--text-3)';
const getPriorityLabel = (p) => ['', 'High', 'Medium', 'Low'][p] ?? 'Medium';

const getDeadlineInfo = (d) => {
  const date = new Date(d);
  if (isPast(date))     return { label: 'Overdue',  color: 'var(--danger)',  bg: 'var(--danger-dim)' };
  if (isToday(date))    return { label: 'Today',    color: 'var(--warning)', bg: 'var(--warning-dim)' };
  if (isTomorrow(date)) return { label: 'Tomorrow', color: 'var(--info)',    bg: 'var(--info-dim)' };
  return { label: format(date, 'MMM d'), color: 'var(--text-3)', bg: 'rgba(255,255,255,.05)' };
};

const UpcomingTasks = ({ tasks = [] }) => {
  const navigate = useNavigate();

  const upcoming = tasks
    .filter(t => t.status === 'PENDING' || t.status === 'IN_PROGRESS')
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 6);

  return (
    <div className="card">
      <div className="card-header">
        <h3><Clock size={16} /> Upcoming Tasks</h3>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/tasks')}>
          View all <ArrowRight size={13} />
        </button>
      </div>

      <div style={{ padding: 0 }}>
        {upcoming.length === 0 ? (
          <div className="empty-state">
            <CheckCircle2 size={38} />
            <h4>All caught up!</h4>
            <p>No pending tasks right now.</p>
          </div>
        ) : (
          upcoming.map((task, i) => {
            const dl = getDeadlineInfo(task.deadline);
            const isInProgress = task.status === 'IN_PROGRESS';

            return (
              <motion.div
                key={task._id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * .05 }}
                onClick={() => navigate('/tasks')}
                style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '14px 20px',
                  borderBottom: i < upcoming.length - 1 ? '1px solid var(--border)' : 'none',
                  cursor: 'pointer',
                  transition: 'background var(--t)',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {/* Priority bar */}
                <div style={{
                  width: 3, height: 44, borderRadius: 2, flexShrink: 0,
                  background: getPriorityColor(task.priority),
                  boxShadow: `0 0 8px ${getPriorityColor(task.priority)}60`,
                }} />

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontWeight: 600, fontSize: '.875rem', color: 'var(--text-1)',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    marginBottom: 5,
                  }}>
                    {task.priority === 1 && <Flame size={12} style={{ color: 'var(--danger)', marginRight: 5, verticalAlign: 'middle' }} />}
                    {task.title}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '.7rem', color: getPriorityColor(task.priority), fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em' }}>
                      {getPriorityLabel(task.priority)}
                    </span>
                    <span style={{ color: 'var(--text-3)', fontSize: '.65rem' }}>·</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: '.7rem', color: 'var(--text-3)' }}>
                      <Clock size={10} /> {task.estimatedDuration}m
                    </span>
                  </div>
                </div>

                {/* Deadline chip */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5, flexShrink: 0 }}>
                  <span style={{
                    fontSize: '.67rem', fontWeight: 700,
                    padding: '2px 8px', borderRadius: 'var(--r-full)',
                    background: dl.bg, color: dl.color,
                    textTransform: 'uppercase', letterSpacing: '.04em',
                  }}>
                    {dl.label}
                  </span>
                  {isInProgress && (
                    <span style={{
                      fontSize: '.65rem', padding: '1px 7px', borderRadius: 'var(--r-full)',
                      background: 'var(--accent-dim)', color: 'var(--accent-hover)',
                      fontWeight: 700,
                    }}>
                      In Progress
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default UpcomingTasks;
