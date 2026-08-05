import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Clock, Bell, Palette, Shield, Sun, Moon, CheckCircle2, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useTheme } from '../context/ThemeContext';

const Section = ({ icon: Icon, title, description, children, accent }) => (
  <motion.div
    className="card"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    style={{ marginBottom: 20 }}
  >
    <div className="card-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 9,
          background: accent || 'var(--accent-dim)',
          border: `1px solid ${accent ? accent.replace('.13', '.25') : 'var(--border-accent)'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Icon size={15} style={{ color: accent ? 'inherit' : 'var(--accent-hover)' }} />
        </div>
        <div>
          <h3 style={{ marginBottom: 1 }}>{title}</h3>
          {description && <p style={{ fontSize: '.72rem', color: 'var(--text-3)', fontWeight: 400, margin: 0 }}>{description}</p>}
        </div>
      </div>
    </div>
    <div className="card-body">{children}</div>
  </motion.div>
);

const Toggle = ({ checked, onChange }) => (
  <label style={{ position: 'relative', display: 'inline-block', width: 42, height: 24, flexShrink: 0, cursor: 'pointer' }}>
    <input type="checkbox" checked={checked} onChange={onChange} style={{ opacity: 0, width: 0, height: 0 }} />
    <span style={{
      position: 'absolute', inset: 0,
      background: checked ? 'var(--accent)' : 'var(--bg-elevated)',
      border: `1px solid ${checked ? 'var(--accent)' : 'var(--border)'}`,
      borderRadius: 12,
      transition: 'all .2s ease',
      boxShadow: checked ? '0 0 12px rgba(99,102,241,.35)' : 'none',
    }}>
      <span style={{
        position: 'absolute', top: 3, left: checked ? 21 : 3,
        width: 16, height: 16, borderRadius: '50%',
        background: '#fff', transition: 'left .2s ease',
        boxShadow: '0 1px 4px rgba(0,0,0,.4)',
      }} />
    </span>
  </label>
);

const Settings = () => {
  const { theme, changeTheme, scheduledTheme, updateScheduledTheme } = useTheme();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState({
    workingHours: { start: '09:00', end: '18:00' },
    bufferTime: 15,
    notifications: { taskReminders: true, scheduleUpdates: true, deadlineAlerts: true },
    theme: 'dark',
    autoReschedule: true,
  });

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/auth/settings', { headers: { Authorization: `Bearer ${token}` } });
        if (res.data.settings) setSettings(res.data.settings);
      } catch {
        const local = localStorage.getItem('taskSchedulerSettings');
        if (local) setSettings(JSON.parse(local));
      } finally { setLoading(false); }
    };
    load();
  }, []);

  useEffect(() => { setSettings(prev => ({ ...prev, theme })); }, [theme]);

  const set = (path, val) => {
    setSettings(prev => {
      const next = { ...prev };
      const keys = path.split('.');
      let cur = next;
      for (let i = 0; i < keys.length - 1; i++) cur = cur[keys[i]];
      cur[keys[keys.length - 1]] = val;
      if (path === 'theme') changeTheme(val);
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put('/api/auth/settings', { settings }, { headers: { Authorization: `Bearer ${token}` } });
      localStorage.setItem('taskSchedulerSettings', JSON.stringify(settings));
      setSaved(true); toast.success('Settings saved!');
      setTimeout(() => setSaved(false), 2500);
    } catch {
      localStorage.setItem('taskSchedulerSettings', JSON.stringify(settings));
      setSaved(true); toast.success('Settings saved locally!');
      setTimeout(() => setSaved(false), 2500);
    } finally { setSaving(false); }
  };

  if (loading) return <div className="page-container"><div className="loading">Loading settings...</div></div>;

  return (
    <motion.div className="page-container" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3 }}>

      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Customize your TaskMind experience</p>
        </div>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saved ? <CheckCircle2 size={15} /> : <Save size={15} />}
          {saving ? 'Saving…' : saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      <div className="grid-2">

        {/* ── Working Hours ── */}
        <Section icon={Clock} title="Working Hours" description="Define your productive time window">
          <div className="grid-2" style={{ gap: 12 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Start Time</label>
              <input type="time" className="form-input" value={settings.workingHours.start}
                onChange={e => set('workingHours.start', e.target.value)} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">End Time</label>
              <input type="time" className="form-input" value={settings.workingHours.end}
                onChange={e => set('workingHours.end', e.target.value)} />
            </div>
          </div>
          <div className="form-group" style={{ marginTop: 14, marginBottom: 0 }}>
            <label className="form-label">Buffer Between Tasks</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <input type="number" className="form-input" value={settings.bufferTime} min={0} max={60}
                onChange={e => set('bufferTime', parseInt(e.target.value))}
                style={{ maxWidth: 100 }} />
              <span style={{ fontSize: '.8rem', color: 'var(--text-3)' }}>minutes</span>
            </div>
            <p style={{ fontSize: '.72rem', color: 'var(--text-3)', marginTop: 5, lineHeight: 1.5 }}>
              Free buffer time automatically added between scheduled tasks
            </p>
          </div>
        </Section>

        {/* ── Notifications ── */}
        <Section icon={Bell} title="Notifications" description="Control how and when you're alerted">
          {[
            { key: 'taskReminders',   label: 'Task Reminders',  sub: 'Get reminded before tasks start' },
            { key: 'scheduleUpdates', label: 'Schedule Updates', sub: 'Alerts when your schedule changes' },
            { key: 'deadlineAlerts',  label: 'Deadline Alerts',  sub: 'Warnings for approaching deadlines' },
          ].map((item, i, arr) => (
            <div key={item.key} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '13px 0',
              borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none',
            }}>
              <div>
                <div style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--text-1)' }}>{item.label}</div>
                <div style={{ fontSize: '.75rem', color: 'var(--text-3)', marginTop: 2 }}>{item.sub}</div>
              </div>
              <Toggle
                checked={settings.notifications[item.key]}
                onChange={e => set(`notifications.${item.key}`, e.target.checked)}
              />
            </div>
          ))}
        </Section>

        {/* ── Appearance ── */}
        <Section icon={Palette} title="Appearance" description="Personalize your visual experience">
          <label className="form-label">Theme</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 20 }}>
            {[
              { value: 'dark',  emoji: '🌙', label: 'Dark',  sub: 'Default' },
              { value: 'light', emoji: '☀️', label: 'Light', sub: 'Bright' },
              { value: 'auto',  emoji: '🔄', label: 'Auto',  sub: 'System' },
            ].map(t => (
              <button key={t.value} onClick={() => set('theme', t.value)} style={{
                padding: '14px 10px', borderRadius: 'var(--r-md)', cursor: 'pointer',
                border: `1px solid ${settings.theme === t.value ? 'rgba(99,102,241,.5)' : 'var(--border)'}`,
                background: settings.theme === t.value ? 'var(--accent-dim)' : 'var(--bg-elevated)',
                color: settings.theme === t.value ? 'var(--accent-hover)' : 'var(--text-2)',
                fontFamily: 'inherit', transition: 'all var(--t)', textAlign: 'center',
                boxShadow: settings.theme === t.value ? '0 0 0 3px var(--accent-dim)' : 'none',
              }}>
                <div style={{ fontSize: '1.25rem', marginBottom: 4 }}>{t.emoji}</div>
                <div style={{ fontSize: '.78rem', fontWeight: 700 }}>{t.label}</div>
                <div style={{ fontSize: '.65rem', color: 'var(--text-3)', marginTop: 1 }}>{t.sub}</div>
              </button>
            ))}
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '13px 0', borderTop: '1px solid var(--border)',
          }}>
            <div>
              <div style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--text-1)' }}>Scheduled Theme Switching</div>
              <div style={{ fontSize: '.72rem', color: 'var(--text-3)', marginTop: 2 }}>Auto-switch light/dark by time of day</div>
            </div>
            <Toggle
              checked={scheduledTheme.enabled}
              onChange={e => updateScheduledTheme({ ...scheduledTheme, enabled: e.target.checked })}
            />
          </div>

          {scheduledTheme.enabled && (
            <div style={{
              padding: 14, background: 'var(--bg-elevated)',
              borderRadius: 'var(--r-md)', border: '1px solid var(--border)', marginTop: 10,
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Sun size={11} /> Light starts
                  </label>
                  <input type="time" className="form-input" value={scheduledTheme.lightStart}
                    onChange={e => updateScheduledTheme({ ...scheduledTheme, lightStart: e.target.value })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Moon size={11} /> Dark starts
                  </label>
                  <input type="time" className="form-input" value={scheduledTheme.darkStart}
                    onChange={e => updateScheduledTheme({ ...scheduledTheme, darkStart: e.target.value })} />
                </div>
              </div>
              <p style={{ fontSize: '.72rem', color: 'var(--text-3)', marginTop: 8 }}>
                Requires "Auto" theme to be active
              </p>
            </div>
          )}
        </Section>

        {/* ── AI Scheduling ── */}
        <Section icon={Shield} title="AI Scheduling" description="Intelligent task optimization settings">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
            <div>
              <div style={{ fontSize: '.875rem', fontWeight: 600, color: 'var(--text-1)', marginBottom: 4 }}>
                Auto-Reschedule on Changes
              </div>
              <div style={{ fontSize: '.78rem', color: 'var(--text-3)', lineHeight: 1.6, maxWidth: 260 }}>
                Automatically optimise your schedule whenever tasks are added, updated, or completed.
              </div>
            </div>
            <Toggle checked={settings.autoReschedule} onChange={e => set('autoReschedule', e.target.checked)} />
          </div>

          <div style={{
            marginTop: 20, padding: '14px 16px',
            background: 'linear-gradient(135deg, rgba(99,102,241,.1), rgba(124,58,237,.08))',
            border: '1px solid rgba(99,102,241,.2)',
            borderRadius: 'var(--r-md)',
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <Zap size={15} style={{ color: 'var(--accent-light)', flexShrink: 0, marginTop: 1 }} />
              <div>
                <div style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--accent-light)', marginBottom: 4 }}>
                  AI Tip
                </div>
                <div style={{ fontSize: '.78rem', color: 'var(--text-2)', lineHeight: 1.6 }}>
                  Enable auto-reschedule for the best experience. TaskMind prioritises high-urgency tasks within your working hours automatically.
                </div>
              </div>
            </div>
          </div>
        </Section>

      </div>
    </motion.div>
  );
};

export default Settings;
