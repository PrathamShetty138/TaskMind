import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { motion } from 'framer-motion';
import './StatsCards.css';

const StatsCards = ({ tasks = [] }) => {
  const pending   = tasks.filter(t => t.status === 'PENDING').length;
  const inProg    = tasks.filter(t => t.status === 'IN_PROGRESS').length;
  const completed = tasks.filter(t => t.status === 'COMPLETED').length;
  const missed    = tasks.filter(t => t.status === 'MISSED').length;
  const total     = tasks.length;
  const rate      = total > 0 ? Math.round((completed / total) * 100) : 0;

  const cards = [
    {
      label: 'Active Tasks',
      value: pending + inProg,
      icon: Clock,
      iconBg: 'rgba(245,158,11,.12)',
      iconColor: '#f59e0b',
      cls: 'pending',
      sub: inProg > 0 ? `${inProg} in progress` : 'Awaiting action',
      trend: null,
    },
    {
      label: 'Completed',
      value: completed,
      icon: CheckCircle2,
      iconBg: 'rgba(16,185,129,.12)',
      iconColor: '#10b981',
      cls: 'completed',
      sub: total > 0 ? `of ${total} total` : 'No tasks yet',
      trend: completed > 0 ? 'up' : null,
    },
    {
      label: 'Missed',
      value: missed,
      icon: AlertTriangle,
      iconBg: 'rgba(248,113,113,.12)',
      iconColor: '#f87171',
      cls: 'missed',
      sub: missed > 0 ? 'Needs attention' : 'All on track!',
      trend: missed > 0 ? 'down' : null,
    },
    {
      label: 'Success Rate',
      value: `${rate}%`,
      icon: TrendingUp,
      iconBg: 'rgba(99,102,241,.12)',
      iconColor: '#6366f1',
      cls: 'rate',
      sub: rate >= 80 ? 'Excellent work!' : rate >= 50 ? 'Keep it up' : 'Room to improve',
      trend: rate >= 70 ? 'up' : rate < 40 ? 'down' : null,
    },
  ];

  return (
    <div className="stats-grid">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.label}
            className={`stat-card ${card.cls}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: .35, delay: i * .07 }}
          >
            <div className="stat-header">
              <span className="stat-label">{card.label}</span>
              <div className="stat-icon" style={{ background: card.iconBg }}>
                <Icon size={17} style={{ color: card.iconColor }} />
              </div>
            </div>

            <div className="stat-value">{card.value}</div>

            <div className="stat-footer">
              {card.trend === 'up'   && <TrendingUp   size={12} className="stat-trend-up"   />}
              {card.trend === 'down' && <TrendingDown  size={12} className="stat-trend-down" />}
              {!card.trend           && <Minus         size={12} style={{ color: 'var(--text-3)' }} />}
              <span>{card.sub}</span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default StatsCards;
