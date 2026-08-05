import React from 'react';
import { useTask } from '../context/TaskContext';
import ProductivityChart from '../components/analytics/ProductivityChart';
import TaskDistribution from '../components/analytics/TaskDistribution';
import CompletionTrends from '../components/analytics/CompletionTrends';
import PerformanceMetrics from '../components/analytics/PerformanceMetrics';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Calendar, CheckCircle2, Activity } from 'lucide-react';

const StatPill = ({ icon: Icon, label, value, color, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: .3, delay }}
    style={{
      padding: '20px 22px',
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--r-lg)',
      display: 'flex', alignItems: 'center', gap: 16,
      boxShadow: 'var(--shadow-card)',
      transition: 'all var(--t)',
    }}
    onMouseEnter={e => {
      e.currentTarget.style.borderColor = 'var(--border-hover)';
      e.currentTarget.style.transform = 'translateY(-2px)';
    }}
    onMouseLeave={e => {
      e.currentTarget.style.borderColor = 'var(--border)';
      e.currentTarget.style.transform = 'translateY(0)';
    }}
  >
    <div style={{
      width: 44, height: 44, borderRadius: 12, flexShrink: 0,
      background: `${color}18`,
      border: `1px solid ${color}28`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <Icon size={20} style={{ color }} />
    </div>
    <div>
      <div style={{
        fontSize: '.68rem', color: 'var(--text-3)',
        textTransform: 'uppercase', letterSpacing: '.1em', fontWeight: 700, marginBottom: 3,
      }}>
        {label}
      </div>
      <div style={{
        fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-1)',
        letterSpacing: '-.04em', lineHeight: 1,
      }}>
        {value}
      </div>
    </div>
  </motion.div>
);

const Analytics = () => {
  const { tasks, stats, loading } = useTask();

  const totalTasks  = tasks.length;
  const completed   = tasks.filter(t => t.status === 'COMPLETED').length;
  const active      = tasks.filter(t => t.status === 'PENDING' || t.status === 'IN_PROGRESS').length;
  const missed      = tasks.filter(t => t.status === 'MISSED').length;
  const rate        = totalTasks > 0 ? Math.round(completed / totalTasks * 100) : 0;

  if (loading) return (
    <div className="page-container">
      <div className="loading">Loading analytics...</div>
    </div>
  );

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
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '3px 10px',
            background: 'rgba(34,211,238,.1)',
            border: '1px solid rgba(34,211,238,.2)',
            borderRadius: 'var(--r-full)',
            marginBottom: 10,
          }}>
            <Activity size={11} style={{ color: 'var(--cyan)' }} />
            <span style={{
              fontSize: '.68rem', fontWeight: 700,
              color: 'var(--cyan)',
              textTransform: 'uppercase', letterSpacing: '.1em'
            }}>
              Live Analytics
            </span>
          </div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Deep insights into your productivity and task patterns</p>
        </div>
      </div>

      {/* ── Quick stat pills ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }}>
        <StatPill icon={BarChart3}    label="Total Tasks"      value={totalTasks} color="var(--accent)"  delay={0} />
        <StatPill icon={TrendingUp}   label="Completion Rate"  value={`${rate}%`} color="var(--success)" delay={.05} />
        <StatPill icon={Calendar}     label="Active Tasks"     value={active}     color="var(--warning)" delay={.1} />
        <StatPill icon={CheckCircle2} label="Completed"        value={completed}  color="var(--info)"    delay={.15} />
      </div>

      {/* ── Charts row 1 ── */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        <ProductivityChart tasks={tasks} />
        <TaskDistribution tasks={tasks} />
      </div>

      {/* ── Charts row 2 ── */}
      <div className="grid-2">
        <CompletionTrends tasks={tasks} />
        <PerformanceMetrics tasks={tasks} stats={stats} />
      </div>
    </motion.div>
  );
};

export default Analytics;
