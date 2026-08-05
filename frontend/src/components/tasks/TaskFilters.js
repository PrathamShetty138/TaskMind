import React from 'react';
import { Filter, X } from 'lucide-react';
import { useTask } from '../../context/TaskContext';

const SectionLabel = ({ children }) => (
  <div style={{
    fontSize: '.67rem', fontWeight: 800, color: 'var(--text-3)',
    textTransform: 'uppercase', letterSpacing: '.1em',
    marginBottom: 6, marginTop: 0, padding: '0 2px',
  }}>
    {children}
  </div>
);

const FilterBtn = ({ active, onClick, children, color }) => (
  <button
    onClick={onClick}
    style={{
      display: 'flex', alignItems: 'center', width: '100%',
      padding: '7px 10px', marginBottom: 2,
      background: active ? (color ? `${color}18` : 'var(--accent-dim)') : 'transparent',
      border: `1px solid ${active ? (color ? `${color}30` : 'rgba(99,102,241,.3)') : 'transparent'}`,
      borderRadius: 'var(--r-sm)',
      color: active ? (color || 'var(--accent-hover)') : 'var(--text-2)',
      fontSize: '.8rem', fontWeight: active ? 700 : 400,
      cursor: 'pointer', textAlign: 'left', transition: 'all var(--t)',
      fontFamily: 'inherit',
    }}
    onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'var(--bg-elevated)'; e.currentTarget.style.color = 'var(--text-1)'; } }}
    onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-2)'; } }}
  >
    {children}
  </button>
);

const TaskFilters = () => {
  const { filters, setFilters } = useTask();

  const hasActiveFilters = filters.status !== 'all' || filters.priority !== 'all' || filters.category !== 'all';

  const statuses = [
    { value: 'all',         label: 'All Tasks' },
    { value: 'PENDING',     label: 'Pending',     color: 'var(--warning)' },
    { value: 'IN_PROGRESS', label: 'In Progress', color: 'var(--accent-hover)' },
    { value: 'COMPLETED',   label: 'Completed',   color: 'var(--success)' },
    { value: 'MISSED',      label: 'Missed',      color: 'var(--danger)' },
  ];

  const priorities = [
    { value: 'all', label: 'All Priorities' },
    { value: '1',   label: '🔴 High',   color: 'var(--danger)' },
    { value: '2',   label: '🟡 Medium', color: 'var(--warning)' },
    { value: '3',   label: '🟢 Low',    color: 'var(--success)' },
  ];

  const categories = [
    { value: 'all',      label: 'All Categories' },
    { value: 'WORK',     label: '💼 Work' },
    { value: 'PERSONAL', label: '👤 Personal' },
    { value: 'URGENT',   label: '🔥 Urgent' },
    { value: 'MEETING',  label: '🤝 Meeting' },
    { value: 'LEARNING', label: '📚 Learning' },
    { value: 'OTHER',    label: '📌 Other' },
  ];

  return (
    <div className="card" style={{ position: 'sticky', top: 84 }}>
      <div className="card-header">
        <h3><Filter size={14} /> Filters</h3>
        {hasActiveFilters && (
          <button
            className="btn btn-ghost btn-sm"
            style={{ fontSize: '.72rem', gap: 4 }}
            onClick={() => setFilters({ status: 'all', priority: 'all', category: 'all' })}
          >
            <X size={11} /> Clear
          </button>
        )}
      </div>

      <div className="card-body" style={{ padding: '16px 14px' }}>

        {/* Status */}
        <div style={{ marginBottom: 20 }}>
          <SectionLabel>Status</SectionLabel>
          {statuses.map(s => (
            <FilterBtn
              key={s.value}
              active={filters.status === s.value}
              color={s.color}
              onClick={() => setFilters({ status: s.value })}
            >
              {s.label}
            </FilterBtn>
          ))}
        </div>

        {/* Priority */}
        <div style={{ marginBottom: 20 }}>
          <SectionLabel>Priority</SectionLabel>
          {priorities.map(p => (
            <FilterBtn
              key={p.value}
              active={filters.priority === p.value}
              color={p.color}
              onClick={() => setFilters({ priority: p.value })}
            >
              {p.label}
            </FilterBtn>
          ))}
        </div>

        {/* Category */}
        <div>
          <SectionLabel>Category</SectionLabel>
          {categories.map(c => (
            <FilterBtn
              key={c.value}
              active={filters.category === c.value}
              onClick={() => setFilters({ category: c.value })}
            >
              {c.label}
            </FilterBtn>
          ))}
        </div>

      </div>
    </div>
  );
};

export default TaskFilters;
