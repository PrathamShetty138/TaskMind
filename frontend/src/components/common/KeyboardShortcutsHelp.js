import React, { useState, useEffect } from 'react';
import { Keyboard, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const shortcuts = [
  { category: 'Navigation',  key: 'Ctrl+1',  desc: 'Dashboard' },
  { category: 'Navigation',  key: 'Ctrl+2',  desc: 'Tasks' },
  { category: 'Navigation',  key: 'Ctrl+3',  desc: 'Analytics' },
  { category: 'Navigation',  key: 'Ctrl+4',  desc: 'Profile' },
  { category: 'Navigation',  key: 'Ctrl+5',  desc: 'Settings' },
  { category: 'Actions',     key: 'Ctrl+N',  desc: 'New task' },
  { category: 'Actions',     key: 'Ctrl+/',  desc: 'Search' },
  { category: 'Actions',     key: 'Ctrl+S',  desc: 'Save form' },
  { category: 'Actions',     key: 'Ctrl+R',  desc: 'Refresh data' },
  { category: 'General',     key: 'Esc',     desc: 'Close modal' },
  { category: 'General',     key: '?',       desc: 'Show shortcuts' },
];

const grouped = shortcuts.reduce((acc, s) => {
  (acc[s.category] = acc[s.category] || []).push(s);
  return acc;
}, {});

const Kbd = ({ children }) => (
  <kbd style={{
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    borderBottom: '2px solid var(--border-hover)',
    borderRadius: 'var(--r-sm)',
    padding: '2px 7px',
    fontSize: '.72rem',
    fontFamily: 'monospace',
    color: 'var(--text-1)',
  }}>
    {children}
  </kbd>
);

const KeyboardShortcutsHelp = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === '?' && !['INPUT','TEXTAREA'].includes(e.target.tagName)) {
        setOpen(v => !v);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  return (
    <>
      {/* FAB */}
      <button
        onClick={() => setOpen(true)}
        title="Keyboard shortcuts  (?)"
        style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 1000,
          width: 44, height: 44, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--accent), #7c3aed)',
          border: 'none', color: '#fff', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 16px rgba(99,102,241,.5)',
          transition: 'transform var(--t), box-shadow var(--t)',
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.1)'; e.currentTarget.style.boxShadow = 'var(--shadow-glow)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)';   e.currentTarget.style.boxShadow = '0 4px 16px rgba(99,102,241,.5)'; }}
      >
        <Keyboard size={19} />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.7)', backdropFilter: 'blur(4px)', zIndex: 10000 }}
            />
            <motion.div
              initial={{ opacity: 0, scale: .93, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: .93, y: 20 }}
              transition={{ duration: .2, ease: [.16,.77,.43,.98] }}
              style={{
                position: 'fixed', top: '50%', left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 10001,
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--r-xl)',
                boxShadow: '0 24px 80px rgba(0,0,0,.75)',
                width: '90vw', maxWidth: 520,
                maxHeight: '80vh', overflow: 'hidden',
                display: 'flex', flexDirection: 'column',
              }}
            >
              {/* Header */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '20px 24px', borderBottom: '1px solid var(--border)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: 'var(--r-md)',
                    background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Keyboard size={17} style={{ color: 'var(--accent-hover)' }} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Keyboard Shortcuts</div>
                    <div style={{ fontSize: '.72rem', color: 'var(--text-3)' }}>Press <Kbd>?</Kbd> anytime to toggle</div>
                  </div>
                </div>
                <button onClick={() => setOpen(false)} style={{
                  width: 30, height: 30, border: '1px solid var(--border)',
                  borderRadius: 'var(--r-sm)', background: 'var(--bg-elevated)',
                  color: 'var(--text-2)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <X size={14} />
                </button>
              </div>

              {/* Content */}
              <div style={{ padding: 24, overflow: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
                {Object.entries(grouped).map(([cat, items]) => (
                  <div key={cat}>
                    <div style={{ fontSize: '.7rem', fontWeight: 700, color: 'var(--accent-hover)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 10 }}>
                      {cat}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {items.map(s => (
                        <div key={s.key} style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          padding: '7px 10px',
                          background: 'var(--bg-elevated)',
                          borderRadius: 'var(--r-sm)',
                          border: '1px solid var(--border)',
                        }}>
                          <span style={{ fontSize: '.8125rem', color: 'var(--text-2)' }}>{s.desc}</span>
                          <Kbd>{s.key}</Kbd>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default KeyboardShortcutsHelp;
