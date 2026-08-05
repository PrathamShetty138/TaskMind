import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useAnimation, AnimatePresence } from 'framer-motion';
import './LandingPage.css';

/* ─── Animated counter ─── */
const Counter = ({ target, suffix = '', duration = 2000 }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target, duration]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
};

/* ─── Typing animation ─── */
const words = ['Smarter.', 'Faster.', 'Together.'];
const Typewriter = () => {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[idx];
    const speed = deleting ? 60 : 120;
    const timer = setTimeout(() => {
      if (!deleting) {
        setText(word.slice(0, text.length + 1));
        if (text.length + 1 === word.length) {
          setTimeout(() => setDeleting(true), 1400);
        }
      } else {
        setText(word.slice(0, text.length - 1));
        if (text.length === 0) {
          setDeleting(false);
          setIdx((idx + 1) % words.length);
        }
      }
    }, speed);
    return () => clearTimeout(timer);
  }, [text, deleting, idx]);

  return (
    <span className="lp-title-grad">
      {text}
      <span style={{ animation: 'badgePulse 1s step-end infinite', opacity: text.length > 0 ? 1 : 0 }}>|</span>
    </span>
  );
};

import TaskMindLogo from '../components/common/TaskMindLogo';

/* ─── Landing Page Inline Logo (used inside LP) ─── */
const LpLogo = ({ size = 38 }) => <TaskMindLogo size={size} />;
const Particles = () => {
  const particles = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    size: Math.random() * 4 + 2,
    duration: Math.random() * 12 + 8,
    delay: Math.random() * 10,
    color: ['#3b82f6','#60a5fa','#93c5fd','#1d4ed8','#2563eb'][Math.floor(Math.random()*5)],
  }));

  return (
    <div className="lp-particles">
      {particles.map(p => (
        <div key={p.id} className="lp-particle" style={{
          left: p.left,
          width: p.size, height: p.size,
          background: p.color,
          boxShadow: `0 0 ${p.size * 2}px ${p.color}`,
          animationDuration: `${p.duration}s`,
          animationDelay: `${p.delay}s`,
        }} />
      ))}
    </div>
  );
};

/* ─── Feature cards data ─── */
const features = [
  {
    icon: '🤖', iconClass: '', title: 'AI-Powered Scheduling',
    desc: 'Our intelligent engine automatically prioritises, schedules, and reschedules your tasks based on deadlines, priority, and your working hours.',
  },
  {
    icon: '📊', iconClass: 'green', title: 'Deep Analytics',
    desc: 'Track completion rates, productivity trends, and performance metrics with beautiful interactive charts and real-time insights.',
  },
  {
    icon: '⚡', iconClass: 'yellow', title: 'Smart Alerts',
    desc: 'Never miss a deadline. Get intelligent reminders at the right time via email and in-app notifications tailored to each task.',
  },
  {
    icon: '🎯', iconClass: 'pink', title: 'Priority Engine',
    desc: 'Three-tier priority system ensures your most critical work always gets done first. High, Medium, Low — TaskMind handles the rest.',
  },
  {
    icon: '🔍', iconClass: 'cyan', title: 'Instant Search',
    desc: 'Find any task instantly with global fuzzy search. Filter by status, priority, category, or deadline with a single keystroke.',
  },
  {
    icon: '🔒', iconClass: 'violet', title: 'Secure & Private',
    desc: 'Enterprise-grade JWT authentication, encrypted storage, and full data isolation. Your tasks are yours alone.',
  },
];

/* ─── Main Landing Page ─── */
const LandingPage = ({ onGetStarted }) => {
  const demoControls = useAnimation();
  const demoRef = useRef(null);
  const demoInView = useInView(demoRef, { once: true, margin: '-100px' });

  useEffect(() => {
    if (demoInView) demoControls.start({ opacity: 1, y: 0 });
  }, [demoInView, demoControls]);

  const bars = [0.45, 0.7, 0.55, 0.85, 0.6, 0.9, 0.75];

  const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: [0.16, 0.77, 0.43, 0.98] },
  });

  return (
    <div className="lp">

      {/* ── Animated background ── */}
      <div className="lp-bg">
        <div className="lp-orb lp-orb-1" />
        <div className="lp-orb lp-orb-2" />
        <div className="lp-orb lp-orb-3" />
        <div className="lp-grid" />
        <Particles />
      </div>

      {/* ── Navbar ── */}
      <motion.nav
        className="lp-nav"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="lp-nav-logo">
          <TaskMindLogo size={36} />
          <div>
            <div className="lp-nav-name">TaskMind</div>
            <span className="lp-nav-sub">AI Scheduler</span>
          </div>
        </div>
        <div className="lp-nav-actions">
          <button className="lp-btn-ghost" onClick={onGetStarted}>Sign In</button>
          <button className="lp-btn-primary" onClick={onGetStarted}>
            Get Started Free →
          </button>
        </div>
      </motion.nav>

      {/* ══ HERO ══ */}
      <section className="lp-hero">

        <motion.div {...fadeUp(0.1)}>
          <div className="lp-badge">
            <div className="lp-badge-dot" />
            New — AI Scheduling v2.0 is live
          </div>
        </motion.div>

        <motion.h1 className="lp-title" {...fadeUp(0.2)}>
          Manage your tasks<br />
          <Typewriter />
        </motion.h1>

        <motion.p className="lp-subtitle" {...fadeUp(0.35)}>
          TaskMind uses artificial intelligence to schedule, prioritise, and track your tasks — so you can focus on what actually matters.
        </motion.p>

        <motion.div className="lp-cta-row" {...fadeUp(0.45)}>
          <button className="lp-cta-primary" onClick={onGetStarted}>
            <span>🚀</span> Start for Free
          </button>
          <button className="lp-cta-secondary" onClick={onGetStarted}>
            Sign in to your account
          </button>
        </motion.div>

        {/* Social proof */}
        <motion.div className="lp-social-proof" {...fadeUp(0.55)}>
          <div className="lp-avatars">
            {[
              { bg: '#1d4ed8', l: 'A' }, { bg: '#2563eb', l: 'B' },
              { bg: '#3b82f6', l: 'C' }, { bg: '#1e40af', l: 'D' },
              { bg: '#60a5fa', l: 'E' },
            ].map(a => (
              <div key={a.l} className="lp-avatar" style={{ background: a.bg }}>{a.l}</div>
            ))}
          </div>
          <span>Loved by <strong style={{ color: '#a5b4fc' }}>2,400+</strong> users</span>
          <span style={{ color: '#f59e0b' }}>★★★★★</span>
        </motion.div>
      </section>

      {/* ══ DEMO CARD ══ */}
      <div className="lp-demo">
        <motion.div
          ref={demoRef}
          className="lp-demo-wrap"
          initial={{ opacity: 0, y: 60 }}
          animate={demoControls}
          transition={{ duration: 0.8, ease: [0.16, 0.77, 0.43, 0.98] }}
        >
          <div className="lp-demo-card">
            {/* Browser bar */}
            <div className="lp-demo-bar">
              <div className="lp-demo-dots">
                <div className="lp-demo-dot r" />
                <div className="lp-demo-dot y" />
                <div className="lp-demo-dot g" />
              </div>
              <div className="lp-demo-url">
                <div className="lp-demo-url-dot" />
                taskmind.app/dashboard
              </div>
            </div>

            {/* Dashboard mockup */}
            <div className="lp-demo-body">
              {/* Stats */}
              <div className="lp-demo-stats">
                {[
                  { label: 'Active Tasks', val: '12', sub: '3 in progress' },
                  { label: 'Completed',    val: '48', sub: 'this month' },
                  { label: 'Success Rate', val: '94%', sub: 'excellent!' },
                  { label: 'Streak',       val: '7d',  sub: 'keep going!' },
                ].map((s, i) => (
                  <motion.div
                    key={s.label}
                    className="lp-demo-stat"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={demoInView ? { opacity: 1, scale: 1 } : {}}
                    transition={{ delay: 0.3 + i * 0.1 }}
                  >
                    <div className="lp-demo-stat-label">{s.label}</div>
                    <div className="lp-demo-stat-val">{s.val}</div>
                    <div className="lp-demo-stat-sub">{s.sub}</div>
                  </motion.div>
                ))}
              </div>

              {/* Charts + tasks */}
              <div className="lp-demo-row">
                {/* Bar chart */}
                <div className="lp-demo-panel">
                  <div className="lp-demo-panel-title">📈 Weekly Productivity</div>
                  <div className="lp-chart">
                    {bars.map((h, i) => (
                      <motion.div
                        key={i}
                        className="lp-bar"
                        style={{ height: `${h * 100}%`, animationDelay: `${i * 0.1}s` }}
                        initial={{ scaleY: 0 }}
                        animate={demoInView ? { scaleY: 1 } : {}}
                        transition={{ delay: 0.6 + i * 0.08, duration: 0.5, ease: 'easeOut' }}
                      />
                    ))}
                  </div>
                </div>

                {/* Task list */}
                <div className="lp-demo-panel">
                  <div className="lp-demo-panel-title">📋 Upcoming Tasks</div>
                  {[
                    { text: 'Finish project report',  badge: 'high',  color: '#f87171', done: false },
                    { text: 'Team standup meeting',   badge: 'med',   color: '#f59e0b', done: false },
                    { text: 'Review pull requests',   badge: 'done',  color: '#818cf8', done: true  },
                    { text: 'Update documentation',   badge: 'low',   color: '#10b981', done: false },
                    { text: 'Deploy to production',   badge: 'high',  color: '#f87171', done: false },
                  ].map((t, i) => (
                    <motion.div
                      key={i}
                      className="lp-task-item"
                      initial={{ opacity: 0, x: -16 }}
                      animate={demoInView ? { opacity: 1, x: 0 } : {}}
                      transition={{ delay: 0.7 + i * 0.08 }}
                    >
                      <div className="lp-task-dot" style={{
                        background: t.color,
                        boxShadow: `0 0 6px ${t.color}`,
                      }} />
                      <div className="lp-task-text" style={{
                        textDecoration: t.done ? 'line-through' : 'none',
                        opacity: t.done ? 0.5 : 1,
                      }}>
                        {t.text}
                      </div>
                      <div className={`lp-task-badge ${t.badge}`}>
                        {t.badge === 'done' ? '✓ Done' : t.badge}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ══ STATS STRIP ══ */}
      <div className="lp-stats-strip">
        <div className="lp-stats-inner">
          {[
            { num: 2400, suffix: '+',  label: 'Active Users' },
            { num: 98,   suffix: '%',  label: 'Uptime' },
            { num: 50000, suffix: '+', label: 'Tasks Managed' },
            { num: 4.9,  suffix: '★',  label: 'Average Rating' },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="lp-stat-num">
                <Counter target={s.num} suffix={s.suffix} />
              </div>
              <div className="lp-stat-lbl">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ══ FEATURES ══ */}
      <section className="lp-features">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="lp-section-label">Features</div>
          <h2 className="lp-section-title">Everything you need to stay productive</h2>
          <p className="lp-section-sub">Built for individuals and teams who want to get more done with less effort.</p>
        </motion.div>

        <div className="lp-features-grid">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              className="lp-feature-card"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: 'easeOut' }}
              whileHover={{ scale: 1.02 }}
            >
              <div className={`lp-feature-icon ${f.iconClass}`}>{f.icon}</div>
              <div className="lp-feature-title">{f.title}</div>
              <div className="lp-feature-desc">{f.desc}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ══ HOW IT WORKS ══ */}
      <section className="lp-steps">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="lp-section-label">How it works</div>
          <h2 className="lp-section-title">Up and running in minutes</h2>
          <p className="lp-section-sub" style={{ marginBottom: 52 }}>Three simple steps to a perfectly organised day.</p>
        </motion.div>

        <div className="lp-steps-grid">
          {[
            { n: '1', title: 'Create your tasks',    desc: 'Add tasks with titles, descriptions, deadlines, priorities, and categories. Takes less than 30 seconds.' },
            { n: '2', title: 'Let AI schedule them', desc: 'Hit "Reschedule All" and our AI engine fits every task into your working hours based on priority and deadline.' },
            { n: '3', title: 'Track & achieve',      desc: 'Monitor your progress in real-time, get deadline alerts, and celebrate your productivity streaks.' },
          ].map((s, i) => (
            <motion.div
              key={s.n}
              className="lp-step"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
            >
              <div className="lp-step-num">{s.n}</div>
              <div className="lp-step-title">{s.title}</div>
              <div className="lp-step-desc">{s.desc}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ══ CTA ══ */}
      <section className="lp-cta-section">
        <motion.div
          className="lp-cta-box"
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.16, 0.77, 0.43, 0.98] }}
        >
          {/* Floating orb inside box */}
          <div style={{
            position: 'absolute', top: -80, right: -80,
            width: 240, height: 240, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(59,130,246,.2), transparent 70%)',
            pointerEvents: 'none',
          }} />

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="lp-cta-title">Ready to take control<br />of your time?</h2>
            <p className="lp-cta-sub">
              Join thousands of users who use TaskMind to get more done every day. Free to start, no credit card required.
            </p>
            <div className="lp-cta-btns">
              <button className="lp-cta-primary" onClick={onGetStarted}>
                <span>🚀</span> Create Free Account
              </button>
              <button className="lp-cta-secondary" onClick={onGetStarted}>
                Sign in instead
              </button>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer className="lp-footer">
        <div className="lp-footer-brand">
          <TaskMindLogo size={28} />
          <div className="lp-footer-name">TaskMind</div>
        </div>
        <div className="lp-footer-copy">
          © {new Date().getFullYear()} TaskMind. Built with ❤️ for productivity.
        </div>
      </footer>

    </div>
  );
};

export default LandingPage;
