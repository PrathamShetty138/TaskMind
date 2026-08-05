import React from 'react';
import { format, isToday } from 'date-fns';
import { CalendarDays, Clock } from 'lucide-react';

const statusColor = (s) => ({
  PENDING:     'var(--warning)',
  IN_PROGRESS: 'var(--accent)',
  COMPLETED:   'var(--success)',
  MISSED:      'var(--danger)',
})[s] ?? 'var(--text-3)';

const ScheduleOverview = ({ tasks = [] }) => {
  const scheduled = tasks
    .filter(t => t.scheduledStart && (t.status === 'PENDING' || t.status === 'IN_PROGRESS'))
    .sort((a, b) => new Date(a.scheduledStart) - new Date(b.scheduledStart))
    .slice(0, 8);

  const todayItems    = scheduled.filter(t => isToday(new Date(t.scheduledStart)));
  const upcomingItems = scheduled.filter(t => !isToday(new Date(t.scheduledStart)));

  const renderItem = (task, i, arr) => (
    <div key={task._id} style={{
      display: 'flex', alignItems: 'flex-start', gap: 12, paddingBottom: 12,
    }}>
      {/* Timeline */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, paddingTop: 3 }}>
        <div style={{
          width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
          background: statusColor(task.status),
          boxShadow: `0 0 8px ${statusColor(task.status)}60`,
        }} />
        {i < arr.length - 1 && (
          <div style={{ width: 1, flex: 1, background: 'var(--border)', minHeight: 20, marginTop: 3 }} />
        )}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: '.8125rem', fontWeight: 600, color: 'var(--text-1)',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          marginBottom: 2,
        }}>
          {task.title}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '.7rem', color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 3 }}>
            <Clock size={10} /> {format(new Date(task.scheduledStart), 'HH:mm')}
          </span>
          <span style={{ color: 'var(--text-3)', fontSize: '.65rem' }}>·</span>
          <span style={{ fontSize: '.7rem', color: 'var(--text-3)' }}>{task.estimatedDuration}m</span>
          <span style={{ color: 'var(--text-3)', fontSize: '.65rem' }}>·</span>
          <span style={{ fontSize: '.68rem', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '.04em' }}>
            {task.category}
          </span>
        </div>
      </div>
    </div>
  );

  const SectionLabel = ({ label }) => (
    <div style={{
      fontSize: '.68rem', fontWeight: 700, color: 'var(--text-3)',
      textTransform: 'uppercase', letterSpacing: '.1em',
      marginBottom: 12, marginTop: 0,
    }}>
      {label}
    </div>
  );

  return (
    <div className="card">
      <div className="card-header">
        <h3><CalendarDays size={16} /> Today's Schedule</h3>
        <span style={{
          fontSize: '.72rem', fontWeight: 700,
          padding: '2px 9px', borderRadius: 'var(--r-full)',
          background: 'var(--accent-dim)', color: 'var(--accent-hover)',
        }}>
          {todayItems.length} scheduled
        </span>
      </div>

      <div className="card-body">
        {scheduled.length === 0 ? (
          <div className="empty-state">
            <CalendarDays size={38} />
            <h4>No schedule yet</h4>
            <p>Use "Reschedule All" in Task Manager to auto-schedule your tasks.</p>
          </div>
        ) : (
          <>
            {todayItems.length > 0 && (
              <>
                <SectionLabel label="Today" />
                {todayItems.map((t, i, arr) => renderItem(t, i, arr))}
              </>
            )}
            {upcomingItems.length > 0 && (
              <div style={{ marginTop: todayItems.length > 0 ? 16 : 0 }}>
                <SectionLabel label="Upcoming" />
                {upcomingItems.map((t, i, arr) => renderItem(t, i, arr))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ScheduleOverview;
