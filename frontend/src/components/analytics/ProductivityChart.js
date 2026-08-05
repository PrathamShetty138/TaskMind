import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, BarChart3 } from 'lucide-react';

const ProductivityChart = ({ tasks = [] }) => {
  const data = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const completed = tasks.filter(t => {
      if (!t.completedAt) return false;
      return new Date(t.completedAt).toDateString() === d.toDateString();
    }).length;
    const created = tasks.filter(t => new Date(t.createdAt).toDateString() === d.toDateString()).length;
    return { day: d.toLocaleDateString('en-US', { weekday: 'short' }), completed, created };
  });

  const totalCompleted = data.reduce((s, d) => s + d.completed, 0);
  const totalCreated   = data.reduce((s, d) => s + d.created, 0);
  const hasData = totalCompleted > 0 || totalCreated > 0;

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: '10px 14px', fontSize: '.8rem' }}>
        <div style={{ fontWeight: 600, color: 'var(--text-1)', marginBottom: 6 }}>{d.day}</div>
        <div style={{ color: 'var(--success)', marginBottom: 3 }}>✓ {d.completed} completed</div>
        <div style={{ color: 'var(--accent-hover)' }}>+ {d.created} created</div>
      </div>
    );
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3><TrendingUp size={17} /> Weekly Activity</h3>
        <div style={{ display: 'flex', gap: 16, fontSize: '.75rem' }}>
          <span style={{ color: 'var(--success)' }}>{totalCompleted} done</span>
          <span style={{ color: 'var(--accent-hover)' }}>{totalCreated} created</span>
        </div>
      </div>
      <div className="card-body">
        {!hasData ? (
          <div className="empty-state">
            <BarChart3 size={36} />
            <h4>No activity yet</h4>
            <p>Create and complete tasks to see your weekly chart</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="day" stroke="var(--text-3)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-3)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,.04)' }} />
              <Bar dataKey="completed" fill="var(--success)" radius={[4,4,0,0]} name="Completed" />
              <Bar dataKey="created"   fill="var(--accent)"  radius={[4,4,0,0]} name="Created" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default ProductivityChart;
