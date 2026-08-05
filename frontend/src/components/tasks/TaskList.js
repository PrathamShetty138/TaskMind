import React, { useState } from 'react';
import { format } from 'date-fns';
import { Clock, Calendar, Trash2, ChevronDown, Tag, CheckCircle2, Circle, Flame } from 'lucide-react';
import { useTask } from '../../context/TaskContext';
import { motion, AnimatePresence } from 'framer-motion';

const PRIORITY_LABEL = { 1: 'High', 2: 'Medium', 3: 'Low' };
const PRIORITY_COLOR = { 1: 'var(--danger)', 2: 'var(--warning)', 3: 'var(--success)' };

const STATUS_STYLE = {
  PENDING:     { bg: 'var(--warning-dim)',             color: 'var(--warning)' },
  IN_PROGRESS: { bg: 'var(--accent-dim)',              color: 'var(--accent-hover)' },
  COMPLETED:   { bg: 'var(--success-dim)',             color: 'var(--success)' },
  MISSED:      { bg: 'var(--danger-dim)',              color: 'var(--danger)' },
  CANCELLED:   { bg: 'rgba(255,255,255,.05)',          color: 'var(--text-3)' },
};

const TaskList = ({ tasks = [], loading }) => {
  const { updateTask, deleteTask } = useTask();
  const [expandedId, setExpandedId] = useState(null);

  const handleToggleComplete = (task) => {
    updateTask(task._id, { status: task.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED' });
  };

  if (loading) return (
    <div className="card">
      <div className="card-body"><div className="loading">Loading tasks…</div></div>
    </div>
  );

  if (tasks.length === 0) return (
    <div className="card">
      <div className="empty-state">
        <CheckCircle2 size={42} />
        <h4>No tasks found</h4>
        <p>Create a task or adjust your filters</p>
      </div>
    </div>
  );

  return (
    <div className="card">
      <div className="card-header">
        <h3>Tasks</h3>
        <span style={{
          fontSize: '.72rem', fontWeight: 700,
          padding: '2px 9px', borderRadius: 'var(--r-full)',
          background: 'var(--bg-elevated)', color: 'var(--text-2)',
          border: '1px solid var(--border)',
        }}>
          {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
        </span>
      </div>

      <div style={{ padding: 0 }}>
        <AnimatePresence>
          {tasks.map((task, idx) => {
            const expanded    = expandedId === task._id;
            const ss          = STATUS_STYLE[task.status] ?? STATUS_STYLE.PENDING;
            const isCompleted = task.status === 'COMPLETED';

            return (
              <motion.div
                key={task._id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ delay: idx * .03 }}
                style={{ borderBottom: idx < tasks.length - 1 ? '1px solid var(--border)' : 'none' }}
              >
                {/* ── Task row ── */}
                <div
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '13px 18px', cursor: 'pointer',
                    transition: 'background var(--t)',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  onClick={() => setExpandedId(expanded ? null : task._id)}
                >
                  {/* Priority stripe */}
                  <div style={{
                    width: 3, alignSelf: 'stretch', borderRadius: 2, flexShrink: 0,
                    background: PRIORITY_COLOR[task.priority] ?? 'var(--text-3)',
                    opacity: isCompleted ? .35 : 1,
                  }} />

                  {/* Complete toggle */}
                  <button
                    onClick={e => { e.stopPropagation(); handleToggleComplete(task); }}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer', padding: 2,
                      color: isCompleted ? 'var(--success)' : 'var(--text-3)', flexShrink: 0,
                      transition: 'color var(--t)', display: 'flex',
                    }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--success)'}
                    onMouseLeave={e => e.currentTarget.style.color = isCompleted ? 'var(--success)' : 'var(--text-3)'}
                  >
                    {isCompleted ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                  </button>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontWeight: 600, fontSize: '.875rem',
                      color: isCompleted ? 'var(--text-3)' : 'var(--text-1)',
                      textDecoration: isCompleted ? 'line-through' : 'none',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      marginBottom: 4,
                    }}>
                      {task.priority === 1 && !isCompleted && (
                        <Flame size={12} style={{ color: 'var(--danger)', marginRight: 5, verticalAlign: 'middle' }} />
                      )}
                      {task.title}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                      <span style={{
                        fontSize: '.67rem', fontWeight: 700, textTransform: 'uppercase',
                        letterSpacing: '.05em', color: PRIORITY_COLOR[task.priority],
                      }}>
                        {PRIORITY_LABEL[task.priority]}
                      </span>
                      <span style={{ color: 'var(--text-3)', fontSize: '.6rem' }}>•</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: '.72rem', color: 'var(--text-3)' }}>
                        <Calendar size={10} /> {format(new Date(task.deadline), 'MMM d, HH:mm')}
                      </span>
                      <span style={{ color: 'var(--text-3)', fontSize: '.6rem' }}>•</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: '.72rem', color: 'var(--text-3)' }}>
                        <Clock size={10} /> {task.estimatedDuration}m
                      </span>
                    </div>
                  </div>

                  {/* Status badge + actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    <span style={{
                      fontSize: '.65rem', padding: '2px 8px', borderRadius: 'var(--r-full)',
                      background: ss.bg, color: ss.color, fontWeight: 700,
                      textTransform: 'uppercase', letterSpacing: '.04em',
                    }}>
                      {task.status.replace('_', ' ')}
                    </span>

                    <button
                      onClick={e => { e.stopPropagation(); if (window.confirm('Delete this task?')) deleteTask(task._id); }}
                      style={{
                        background: 'none', border: '1px solid transparent',
                        borderRadius: 'var(--r-sm)', padding: 5,
                        color: 'var(--text-3)', cursor: 'pointer', transition: 'all var(--t)',
                        display: 'flex',
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.color = 'var(--danger)';
                        e.currentTarget.style.background = 'var(--danger-dim)';
                        e.currentTarget.style.borderColor = 'rgba(248,113,113,.25)';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.color = 'var(--text-3)';
                        e.currentTarget.style.background = 'none';
                        e.currentTarget.style.borderColor = 'transparent';
                      }}
                    >
                      <Trash2 size={13} />
                    </button>

                    <ChevronDown
                      size={14}
                      style={{
                        color: 'var(--text-3)',
                        transition: 'transform var(--t)',
                        transform: expanded ? 'rotate(180deg)' : 'none',
                      }}
                    />
                  </div>
                </div>

                {/* ── Expanded detail panel ── */}
                <AnimatePresence>
                  {expanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: .2 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div style={{
                        padding: '0 18px 16px 33px',
                        borderTop: '1px solid var(--border)',
                        background: 'linear-gradient(180deg, rgba(255,255,255,.015) 0%, transparent 100%)',
                      }}>
                        {task.description && (
                          <p style={{
                            fontSize: '.875rem', color: 'var(--text-2)',
                            margin: '14px 0 12px', lineHeight: 1.65,
                          }}>
                            {task.description}
                          </p>
                        )}

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                          <span className="badge badge-muted">{task.category}</span>
                          {task.scheduledStart && (
                            <span className="badge badge-primary">
                              📅 {format(new Date(task.scheduledStart), 'MMM d, HH:mm')}
                            </span>
                          )}
                          {task.tags?.map(tag => (
                            <span key={tag} className="badge badge-muted">
                              <Tag size={9} /> {tag}
                            </span>
                          ))}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{ fontSize: '.75rem', color: 'var(--text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.05em' }}>
                            Status:
                          </span>
                          <select
                            className="form-select"
                            value={task.status}
                            onChange={e => updateTask(task._id, { status: e.target.value })}
                            onClick={e => e.stopPropagation()}
                            style={{ height: 32, padding: '0 28px 0 10px', fontSize: '.8rem', maxWidth: 160, marginBottom: 0 }}
                          >
                            <option value="PENDING">Pending</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="MISSED">Missed</option>
                            <option value="CANCELLED">Cancelled</option>
                          </select>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default TaskList;
