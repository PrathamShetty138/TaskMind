import React, { useState } from 'react';
import { useTask } from '../../context/TaskContext';
import toast from 'react-hot-toast';
import { Clock, Tag } from 'lucide-react';

const CATEGORIES = ['WORK', 'PERSONAL', 'URGENT', 'MEETING', 'LEARNING', 'OTHER'];

const CAT_EMOJI = {
  WORK: '💼', PERSONAL: '👤', URGENT: '🔥', MEETING: '🤝', LEARNING: '📚', OTHER: '📌',
};

const TaskFormModal = ({ onClose }) => {
  const { createTask } = useTask();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', priority: 2,
    deadline: '', estimatedDuration: 30,
    category: 'WORK', tags: '', notes: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Task title is required'); return; }
    if (!form.deadline)      { toast.error('Deadline is required');   return; }
    setLoading(true);
    try {
      await createTask({
        title:             form.title.trim(),
        description:       form.description.trim(),
        priority:          parseInt(form.priority),
        deadline:          new Date(form.deadline).toISOString(),
        estimatedDuration: parseInt(form.estimatedDuration),
        category:          form.category,
        tags:              form.tags.split(',').map(t => t.trim()).filter(Boolean),
        notes:             form.notes.trim(),
        status:            'PENDING',
      });
      onClose();
    } catch {
      toast.error('Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  const PriorityBtn = ({ value, label, color, icon }) => (
    <button
      type="button"
      onClick={() => setForm(p => ({ ...p, priority: value }))}
      style={{
        flex: 1, padding: '10px 8px', borderRadius: 'var(--r-md)', cursor: 'pointer',
        border: `1px solid ${form.priority === value ? color + '50' : 'var(--border)'}`,
        background: form.priority === value ? color + '15' : 'var(--bg-elevated)',
        color: form.priority === value ? color : 'var(--text-2)',
        fontFamily: 'inherit', transition: 'all var(--t)', textAlign: 'center',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
        boxShadow: form.priority === value ? `0 0 0 3px ${color}18` : 'none',
      }}
    >
      <span style={{ fontSize: '.9rem' }}>{icon}</span>
      <span style={{ fontSize: '.72rem', fontWeight: 700 }}>{label}</span>
    </button>
  );

  return (
    <form onSubmit={handleSubmit}>

      {/* Title */}
      <div className="form-group">
        <label className="form-label">Task Title *</label>
        <input
          name="title" className="form-input" autoFocus
          placeholder="What needs to be done?"
          value={form.title} onChange={handleChange} required
          style={{ fontSize: '1rem', fontWeight: 500 }}
        />
      </div>

      {/* Description */}
      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea
          name="description" className="form-textarea"
          placeholder="Add details, context, or notes…"
          value={form.description} onChange={handleChange} rows={3}
        />
      </div>

      {/* Priority picker */}
      <div className="form-group">
        <label className="form-label">Priority</label>
        <div style={{ display: 'flex', gap: 10 }}>
          <PriorityBtn value={1} label="High"   color="var(--danger)"  icon="🔴" />
          <PriorityBtn value={2} label="Medium" color="var(--warning)" icon="🟡" />
          <PriorityBtn value={3} label="Low"    color="var(--success)" icon="🟢" />
        </div>
      </div>

      {/* Category */}
      <div className="form-group">
        <label className="form-label">Category</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {CATEGORIES.map(c => (
            <button
              key={c} type="button"
              onClick={() => setForm(p => ({ ...p, category: c }))}
              style={{
                padding: '6px 12px', borderRadius: 'var(--r-full)', cursor: 'pointer',
                border: `1px solid ${form.category === c ? 'rgba(99,102,241,.4)' : 'var(--border)'}`,
                background: form.category === c ? 'var(--accent-dim)' : 'var(--bg-elevated)',
                color: form.category === c ? 'var(--accent-hover)' : 'var(--text-2)',
                fontFamily: 'inherit', fontSize: '.78rem', fontWeight: 600,
                transition: 'all var(--t)',
              }}
            >
              {CAT_EMOJI[c]} {c}
            </button>
          ))}
        </div>
      </div>

      {/* Deadline + Duration */}
      <div className="grid-2" style={{ gap: 12 }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Deadline *</label>
          <input
            type="datetime-local" name="deadline" className="form-input"
            value={form.deadline} onChange={handleChange} required
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={11} /> Duration (min)
            </span>
          </label>
          <input
            type="number" name="estimatedDuration" className="form-input"
            value={form.estimatedDuration} onChange={handleChange}
            min={15} max={480} step={15}
          />
        </div>
      </div>

      {/* Tags */}
      <div className="form-group" style={{ marginTop: 14 }}>
        <label className="form-label">
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Tag size={11} /> Tags
          </span>
        </label>
        <input
          name="tags" className="form-input"
          placeholder="e.g. design, client, urgent (comma separated)"
          value={form.tags} onChange={handleChange}
        />
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 10 }}>
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating…' : '+ Create Task'}
        </button>
      </div>

    </form>
  );
};

export default TaskFormModal;
