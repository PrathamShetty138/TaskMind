import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { PieChart as PieIcon, Target } from 'lucide-react';

const SLICES = [
  { key: 'PENDING',     label: 'Pending',     color: '#f59e0b' },
  { key: 'COMPLETED',   label: 'Completed',   color: '#10b981' },
  { key: 'IN_PROGRESS', label: 'In Progress', color: '#6366f1' },
  { key: 'MISSED',      label: 'Missed',      color: '#f87171' },
  { key: 'CANCELLED',   label: 'Cancelled',   color: '#44445a' },
];

const TaskDistribution = ({ tasks = [] }) => {
  const data = SLICES
    .map(s => ({ ...s, value: tasks.filter(t => t.status === s.key).length }))
    .filter(s => s.value > 0);

  const total = tasks.length;
  const rate  = total > 0 ? Math.round(tasks.filter(t => t.status === 'COMPLETED').length / total * 100) : 0;

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0];
    return (
      <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: '10px 14px', fontSize: '.8rem' }}>
        <div style={{ fontWeight: 600, color: 'var(--text-1)', marginBottom: 4 }}>{d.name}</div>
        <div style={{ color: d.payload.color }}>{d.value} tasks ({total > 0 ? ((d.value / total) * 100).toFixed(1) : 0}%)</div>
      </div>
    );
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3><PieIcon size={17} /> Task Distribution</h3>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '.68rem', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '.06em' }}>Completion</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--success)' }}>{rate}%</div>
        </div>
      </div>
      <div className="card-body">
        {data.length === 0 ? (
          <div className="empty-state">
            <Target size={36} />
            <h4>No tasks yet</h4>
            <p>Create some tasks to see distribution</p>
          </div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                  {data.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px,1fr))', gap: 8, marginTop: 12 }}>
              {data.map(s => (
                <div key={s.key} style={{
                  textAlign: 'center', padding: '8px 6px',
                  background: 'var(--bg-elevated)', borderRadius: 'var(--r-md)',
                  border: '1px solid var(--border)',
                }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: s.color, margin: '0 auto 4px' }} />
                  <div style={{ fontSize: '.68rem', color: 'var(--text-3)', marginBottom: 2 }}>{s.label}</div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)' }}>{s.value}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TaskDistribution;
