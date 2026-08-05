import React from 'react';
import { useTask } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import StatsCards from '../components/dashboard/StatsCards';
import UpcomingTasks from '../components/dashboard/UpcomingTasks';
import ScheduleOverview from '../components/dashboard/ScheduleOverview';
import QuickActions from '../components/dashboard/QuickActions';
import { motion } from 'framer-motion';
import { Sparkles, TrendingUp } from 'lucide-react';

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

const Dashboard = () => {
  const { tasks, loading } = useTask();
  const { user } = useAuth();

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric'
  });

  const completedToday = tasks.filter(t =>
    t.status === 'COMPLETED' &&
    t.completedAt &&
    new Date(t.completedAt).toDateString() === new Date().toDateString()
  ).length;

  const pendingCount = tasks.filter(t => t.status === 'PENDING' || t.status === 'IN_PROGRESS').length;

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading">Loading your dashboard...</div>
      </div>
    );
  }

  return (
    <motion.div
      className="page-container"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .3 }}
    >
      {/* ── Header ── */}
      <div className="page-header">
        <div>
          {/* Date chip */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '4px 12px',
            background: 'var(--accent-dim)',
            border: '1px solid var(--border-accent)',
            borderRadius: 'var(--r-full)',
            marginBottom: 12,
          }}>
            <Sparkles size={11} style={{ color: 'var(--accent-light)' }} />
            <span style={{
              fontSize: '.7rem', fontWeight: 700,
              color: 'var(--accent-light)',
              textTransform: 'uppercase', letterSpacing: '.1em'
            }}>
              {today}
            </span>
          </div>

          <h1 className="page-title">
            {getGreeting()}, <span className="gradient-text">{user?.name?.split(' ')[0] ?? 'there'}</span> 👋
          </h1>
          <p className="page-subtitle">
            {pendingCount > 0
              ? `You have ${pendingCount} task${pendingCount !== 1 ? 's' : ''} in progress.${completedToday > 0 ? ` ${completedToday} completed today — great work!` : ' Keep it up!'}`
              : 'All tasks are done. Time to plan something new!'
            }
          </p>
        </div>

        <QuickActions />
      </div>

      {/* ── Stats row ── */}
      <div style={{ marginBottom: 24 }}>
        <StatsCards tasks={tasks} />
      </div>

      {/* ── Main grid ── */}
      <div className="grid-2">
        <UpcomingTasks tasks={tasks} />
        <ScheduleOverview tasks={tasks} />
      </div>

      {/* ── AI insight banner ── */}
      {tasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: .4 }}
          style={{
            marginTop: 20,
            padding: '16px 20px',
            background: 'linear-gradient(135deg, rgba(99,102,241,.1) 0%, rgba(124,58,237,.08) 100%)',
            border: '1px solid rgba(99,102,241,.2)',
            borderRadius: 'var(--r-lg)',
            display: 'flex', alignItems: 'center', gap: 12,
          }}
        >
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            background: 'var(--accent-dim)',
            border: '1px solid var(--border-accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <TrendingUp size={16} style={{ color: 'var(--accent-light)' }} />
          </div>
          <div>
            <div style={{ fontSize: '.8rem', fontWeight: 700, color: 'var(--accent-light)', marginBottom: 2 }}>
              AI Insight
            </div>
            <div style={{ fontSize: '.8rem', color: 'var(--text-2)', lineHeight: 1.5 }}>
              {tasks.filter(t => t.status === 'COMPLETED').length > 0
                ? `You've completed ${Math.round(tasks.filter(t => t.status === 'COMPLETED').length / tasks.length * 100)}% of your tasks. Use "Reschedule All" in Task Manager to optimize your remaining schedule.`
                : 'Start adding tasks and use "Reschedule All" to let AI automatically organize your day within your working hours.'
              }
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Dashboard;
