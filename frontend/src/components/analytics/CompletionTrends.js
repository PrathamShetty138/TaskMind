import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Calendar } from 'lucide-react';

const CompletionTrends = ({ tasks = [] }) => {
  const data = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const completed = tasks.filter(t => {
      if (!t.completedAt) return false;
      return new Date(t.completedAt).toDateString() === d.toDateString();
    }).length;
    return {
      date:     d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      fullDate: d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
      completed,
    };
  });

  const totalCompleted = tasks.filter(t => t.status === 'COMPLETED').length;
  const weekCompleted  = tasks.filter(t => {
    if (!t.completedAt) return false;
    return new Date(t.completedAt) >= new Date(Date.now() - 7 * 86400000);
  }).length;
  const best = Math.max(...data.map(d => d.completed));
  const avg  = (data.reduce((s, d) => s + d.completed, 0) / 30).toFixed(1);

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', padding: '10px 14px', fontSize: '.8rem' }}>
        <div style={{ fontWeight: 600, color: 'var(--text-1)', marginBottom: 4 }}>{d.fullDate}</div>
        <div style={{ color: 'var(--success)' }}>{d.completed} task{d.completed !== 1 ? 's' : ''} completed</div>
      </div>
    );
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3><Activity size={17} /> Completion Trends <span style={{ fontWeight: 400, color: 'var(--text-3)', fontSize: '.8rem' }}>(30 days)</span></h3>
        <div style={{ display: 'flex', gap: 16, fontSize: '.75rem' }}>
          <span style={{ color: 'var(--success)' }}>{weekCompleted} this week</span>
          <span style={{ color: 'var(--accent-hover)' }}>{totalCompleted} total</span>
        </div>
      </div>
      <div className="card-body">
        {totalCompleted === 0 ? (
          <div className="empty-state">
            <Calendar size={36} />
            <h4>No completions yet</h4>
            <p>Mark tasks as completed to track your trends</p>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', gap: 20, marginBottom: 18, padding: '12px 16px', background: 'var(--bg-elevated)', borderRadius: 'var(--r-md)', fontSize: '.8rem' }}>
              <div><span style={{ color: 'var(--text-3)' }}>Daily avg: </span><strong style={{ color: 'var(--text-1)' }}>{avg}</strong></div>
              <div><span style={{ color: 'var(--text-3)' }}>Best day: </span><strong style={{ color: 'var(--success)' }}>{best}</strong></div>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="date" stroke="var(--text-3)" fontSize={11} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis stroke="var(--text-3)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--border)' }} />
                <Line
                  type="monotone" dataKey="completed" stroke="var(--success)" strokeWidth={2.5}
                  dot={false} activeDot={{ r: 5, fill: 'var(--success)', strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </>
        )}
      </div>
    </div>
  );
};

export default CompletionTrends;
