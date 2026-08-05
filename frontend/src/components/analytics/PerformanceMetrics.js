import React from 'react';
import { Target, Clock, Zap, Award, TrendingUp, AlertCircle } from 'lucide-react';

const PerformanceMetrics = ({ tasks = [] }) => {
  const total     = tasks.length;
  const completed = tasks.filter(t => t.status === 'COMPLETED').length;
  const onTime    = tasks.filter(t =>
    t.status === 'COMPLETED' && t.completedAt && new Date(t.completedAt) <= new Date(t.deadline)
  ).length;
  const avgDur    = total > 0 ? Math.round(tasks.reduce((s, t) => s + (t.estimatedDuration || 0), 0) / total) : 0;
  const compRate  = total > 0 ? Math.round(completed / total * 100) : 0;
  const onTimeRate = completed > 0 ? Math.round(onTime / completed * 100) : 0;
  const score     = Math.round((compRate + onTimeRate) / 2);

  const scoreColor = score >= 80 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--danger)';

  const metrics = [
    { label: 'Completion Rate', value: `${compRate}%`, icon: Target, color: '#10b981', bg: 'rgba(16,185,129,.1)', desc: `${completed} of ${total} tasks done` },
    { label: 'On-Time Rate',    value: `${onTimeRate}%`, icon: Clock,  color: '#6366f1', bg: 'rgba(99,102,241,.1)', desc: `${onTime} before deadline` },
    { label: 'Avg Duration',    value: `${avgDur}m`, icon: Zap,    color: '#f59e0b', bg: 'rgba(245,158,11,.1)', desc: 'per task estimate' },
    { label: 'Score',           value: `${score}`,  icon: Award,  color: scoreColor, bg: `${scoreColor}18`,    desc: 'overall performance' },
  ];

  const insight = () => {
    if (total === 0)        return 'Create and complete tasks to unlock AI insights.';
    if (score >= 80)        return '🎉 Excellent! You\'re consistently meeting goals and deadlines.';
    if (compRate >= 60)     return '📈 Good progress! Focus on completing tasks before deadline.';
    if (compRate >= 40)     return '⚡ Try breaking large tasks into smaller, focused chunks.';
    return '🎯 Complete existing tasks before creating new ones for better results.';
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3><TrendingUp size={17} /> Performance</h3>
        {total > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '.8rem' }}>
            <Award size={14} style={{ color: scoreColor }} />
            <span style={{ color: scoreColor, fontWeight: 700 }}>{score}/100</span>
          </div>
        )}
      </div>
      <div className="card-body">
        {total === 0 ? (
          <div className="empty-state">
            <AlertCircle size={36} />
            <h4>No data yet</h4>
            <p>Complete tasks to see your performance metrics</p>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12, marginBottom: 16 }}>
              {metrics.map(m => {
                const Icon = m.icon;
                return (
                  <div key={m.label} style={{
                    padding: '14px', background: 'var(--bg-elevated)',
                    borderRadius: 'var(--r-lg)', border: '1px solid var(--border)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                      <div style={{ width: 30, height: 30, borderRadius: 'var(--r-sm)', background: m.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon size={14} style={{ color: m.color }} />
                      </div>
                      <span style={{ fontSize: '.75rem', fontWeight: 600, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '.05em' }}>{m.label}</span>
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-1)', letterSpacing: '-.03em', lineHeight: 1 }}>{m.value}</div>
                    <div style={{ fontSize: '.72rem', color: 'var(--text-3)', marginTop: 4 }}>{m.desc}</div>
                  </div>
                );
              })}
            </div>

            <div style={{
              padding: '14px 16px',
              background: 'var(--accent-dim)',
              border: '1px solid rgba(99,102,241,.2)',
              borderRadius: 'var(--r-md)',
              fontSize: '.8125rem', color: 'var(--accent-hover)', lineHeight: 1.5
            }}>
              <strong>🤖 AI Insight:</strong> {insight()}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PerformanceMetrics;
