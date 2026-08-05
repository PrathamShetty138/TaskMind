import React, { useState, useEffect, useCallback } from 'react';
import { Search, X, Clock, Calendar, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTask } from '../../context/TaskContext';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

const GlobalSearch = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const { tasks } = useTask();
  const navigate = useNavigate();

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setResults([]);
      setTimeout(() => document.getElementById('gs-input')?.focus(), 50);
    }
  }, [isOpen]);

  // Search
  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const q = query.toLowerCase();
    const filtered = tasks
      .filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tags?.some(tag => tag.toLowerCase().includes(q))
      )
      .sort((a, b) => {
        const aTitle = a.title.toLowerCase().includes(q);
        const bTitle = b.title.toLowerCase().includes(q);
        if (aTitle && !bTitle) return -1;
        if (!aTitle && bTitle) return 1;
        return new Date(a.deadline) - new Date(b.deadline);
      })
      .slice(0, 8);
    setResults(filtered);
    setSelectedIdx(0);
  }, [query, tasks]);

  const handleSelect = useCallback((task) => {
    navigate('/tasks');
    onClose();
  }, [navigate, onClose]);

  // Keyboard nav
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      switch (e.key) {
        case 'ArrowDown': e.preventDefault(); setSelectedIdx(i => Math.min(i + 1, results.length - 1)); break;
        case 'ArrowUp':   e.preventDefault(); setSelectedIdx(i => Math.max(i - 1, 0)); break;
        case 'Enter':     e.preventDefault(); if (results[selectedIdx]) handleSelect(results[selectedIdx]); break;
        case 'Escape':    onClose(); break;
        default: break;
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, results, selectedIdx, onClose, handleSelect]);

  const highlight = (text, q) => {
    if (!q.trim()) return text;
    const parts = text.split(new RegExp(`(${q})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === q.toLowerCase()
        ? <mark key={i} style={{ background: 'var(--accent-dim)', color: 'var(--accent-hover)', padding: '0 1px', borderRadius: 2 }}>{part}</mark>
        : part
    );
  };

  const statusColor = (s) => ({
    PENDING:     'var(--warning)',
    IN_PROGRESS: 'var(--accent-hover)',
    COMPLETED:   'var(--success)',
    MISSED:      'var(--danger)',
  })[s] ?? 'var(--text-3)';

  const prioColor = (p) => ['', 'var(--danger)', 'var(--warning)', 'var(--success)'][p] ?? 'var(--text-3)';

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,.75)', backdropFilter: 'blur(6px)',
          zIndex: 10000, display: 'flex', alignItems: 'flex-start',
          justifyContent: 'center', paddingTop: '10vh',
        }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: .94, y: -12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: .94, y: -12 }}
          transition={{ duration: .18, ease: [.16,.77,.43,.98] }}
          onClick={e => e.stopPropagation()}
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--r-xl)',
            boxShadow: '0 24px 80px rgba(0,0,0,.75)',
            width: '90vw', maxWidth: 600,
            maxHeight: '72vh',
            display: 'flex', flexDirection: 'column', overflow: 'hidden',
          }}
        >
          {/* Input */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '16px 20px',
            borderBottom: '1px solid var(--border)',
          }}>
            <Search size={18} style={{ color: 'var(--text-3)', flexShrink: 0 }} />
            <input
              id="gs-input"
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search tasks, categories, tags..."
              style={{
                flex: 1, border: 'none', outline: 'none',
                background: 'transparent', fontSize: '1rem',
                color: 'var(--text-1)',
              }}
            />
            <button onClick={onClose} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--text-3)', padding: 4, borderRadius: 4,
              display: 'flex', alignItems: 'center',
            }}>
              <X size={18} />
            </button>
          </div>

          {/* Results */}
          <div style={{ flex: 1, overflow: 'auto' }}>
            {!query.trim() ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-3)' }}>
                <Search size={36} style={{ opacity: .25, margin: '0 auto 12px' }} />
                <p style={{ fontSize: '.875rem' }}>Type to search across all your tasks</p>
                <p style={{ fontSize: '.75rem', marginTop: 8, color: 'var(--text-3)' }}>
                  ↑↓ navigate · Enter select · Esc close
                </p>
              </div>
            ) : results.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-3)' }}>
                <p>No tasks found for "<strong style={{ color: 'var(--text-2)' }}>{query}</strong>"</p>
              </div>
            ) : (
              results.map((task, i) => (
                <div
                  key={task._id}
                  onClick={() => handleSelect(task)}
                  onMouseEnter={() => setSelectedIdx(i)}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: 12,
                    padding: '14px 20px',
                    background: i === selectedIdx ? 'var(--bg-card-hover)' : 'transparent',
                    borderBottom: i < results.length - 1 ? '1px solid var(--border)' : 'none',
                    cursor: 'pointer', transition: 'background var(--t)',
                  }}
                >
                  <div style={{ width: 3, height: 40, borderRadius: 2, background: prioColor(task.priority), flexShrink: 0, marginTop: 2 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '.9rem', color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {highlight(task.title, query)}
                    </div>
                    {task.description && (
                      <div style={{ fontSize: '.78rem', color: 'var(--text-3)', marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {task.description.slice(0, 80)}
                      </div>
                    )}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 5 }}>
                      <span style={{ fontSize: '.7rem', color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Calendar size={10} />{format(new Date(task.deadline), 'MMM d')}
                      </span>
                      <span style={{ fontSize: '.7rem', color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={10} />{task.estimatedDuration}m
                      </span>
                      <span style={{ fontSize: '.7rem', fontWeight: 700, color: statusColor(task.status), textTransform: 'uppercase', letterSpacing: '.04em' }}>
                        {task.status.replace('_', ' ')}
                      </span>
                      {task.tags?.slice(0, 2).map(tag => (
                        <span key={tag} style={{ fontSize: '.68rem', color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Tag size={9} />{highlight(tag, query)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {results.length > 0 && (
            <div style={{ padding: '10px 20px', borderTop: '1px solid var(--border)', fontSize: '.72rem', color: 'var(--text-3)', textAlign: 'center' }}>
              {results.length} result{results.length !== 1 ? 's' : ''} · ↑↓ navigate · Enter to open
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default GlobalSearch;
