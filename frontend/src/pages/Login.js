import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, ArrowLeft, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import TaskMindLogo from '../components/common/TaskMindLogo';
import './Login.css';

const Login = () => {
  const { login, register, loading } = useAuth();
  const [tab, setTab] = useState('login');
  const [showPw, setShowPw] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [forgotEmail, setForgotEmail] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (tab === 'login') {
      await login(form.email, form.password);
    } else {
      if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
      await register(form.name, form.email, form.password);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    if (!forgotEmail) { toast.error('Enter your email'); return; }
    setForgotLoading(true);
    try {
      await axios.post('/api/auth/forgot-password', { email: forgotEmail });
      setForgotSent(true);
      toast.success('Reset link sent!');
    } catch { setForgotSent(true); toast.success('If that email exists, a link was sent.'); }
    finally { setForgotLoading(false); }
  };

  const switchTab = (t) => {
    setTab(t); setForm({ name:'', email:'', password:'' });
    setForgotSent(false); setForgotEmail(''); setShowPw(false);
  };

  const dots = Array.from({ length: 42 });

  return (
    <div className="login-page">

      {/* ══ LEFT HERO ══ */}
      <div className="login-hero">
        <div className="login-hero-grid" />
        <div className="hero-dots">{dots.map((_, i) => <span key={i} />)}</div>

        <div className="hero-content">
          <div className="hero-eyebrow">
            <div className="hero-eyebrow-dot" />
            AI-Powered Task Management
          </div>

          <h1 className="hero-title">
            Manage tasks<br />
            <span>smarter, not harder.</span>
          </h1>

          <p className="hero-subtitle">
            TaskMind uses AI to schedule, prioritise, and track your work — so you can focus on what actually matters every day.
          </p>

          <div className="hero-features">
            {[
              { icon: '🤖', title: 'AI Scheduling', desc: 'Auto-schedules tasks within your working hours' },
              { icon: '📊', title: 'Deep Analytics', desc: 'Track productivity trends and completion rates' },
              { icon: '⚡', title: 'Smart Alerts',   desc: 'Never miss a deadline with smart reminders' },
              { icon: '🔒', title: 'Secure & Private', desc: 'JWT auth, data isolation, encrypted storage' },
            ].map(f => (
              <div className="hero-feature" key={f.title}>
                <div className="hero-feature-icon">{f.icon}</div>
                <div className="hero-feature-text">
                  <strong>{f.title}</strong>
                  <span>{f.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══ RIGHT FORM PANEL ══ */}
      <div className="login-panel">
        <motion.div
          className="login-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .4, ease: [.16,.77,.43,.98] }}
        >
          {/* Logo */}
          <div className="login-logo">
            <TaskMindLogo size={46} />
            <div>
              <div className="login-brand-name">TaskMind</div>
              <div className="login-brand-sub">AI Scheduler</div>
            </div>
          </div>

          <AnimatePresence mode="wait">

            {/* Forgot */}
            {tab === 'forgot' ? (
              <motion.div key="forgot"
                initial={{ opacity:0, x:16 }} animate={{ opacity:1, x:0 }}
                exit={{ opacity:0, x:-16 }} transition={{ duration:.2 }}
              >
                <button className="forgot-back" onClick={() => switchTab('login')}>
                  <ArrowLeft size={15} /> Back to Sign In
                </button>
                <div className="login-heading">
                  <h2>Reset Password</h2>
                  <p>Enter your email and we'll send a reset link.</p>
                </div>
                {forgotSent ? (
                  <div className="login-success-msg">
                    ✅ Check <strong>{forgotEmail}</strong> for the reset link.
                  </div>
                ) : (
                  <form onSubmit={handleForgot}>
                    <div className="login-input-group">
                      <label className="login-input-label">Email Address</label>
                      <div className="login-input-wrap">
                        <Mail size={15} className="login-input-icon" />
                        <input type="email" className="login-input" placeholder="you@example.com"
                          value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} required />
                      </div>
                    </div>
                    <button type="submit" className="login-submit" disabled={forgotLoading}>
                      {forgotLoading ? <div className="login-spinner" /> : <><Send size={15}/> Send Reset Link</>}
                    </button>
                  </form>
                )}
              </motion.div>

            ) : (
              /* Login / Register */
              <motion.div key="auth"
                initial={{ opacity:0, x:-16 }} animate={{ opacity:1, x:0 }}
                exit={{ opacity:0, x:16 }} transition={{ duration:.2 }}
              >
                <div className="login-tabs">
                  <button className={`login-tab ${tab==='login'?'active':''}`} onClick={()=>switchTab('login')} type="button">Sign In</button>
                  <button className={`login-tab ${tab==='register'?'active':''}`} onClick={()=>switchTab('register')} type="button">Sign Up</button>
                </div>

                <div className="login-heading">
                  <h2>{tab==='login' ? 'Welcome back' : 'Create account'}</h2>
                  <p>{tab==='login' ? 'Sign in to continue to your dashboard' : 'Join TaskMind and supercharge your productivity'}</p>
                </div>

                <form onSubmit={handleSubmit}>
                  <AnimatePresence>
                    {tab === 'register' && (
                      <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }}
                        exit={{ opacity:0, height:0 }} transition={{ duration:.2 }} style={{ overflow:'hidden' }}>
                        <div className="login-input-group">
                          <label className="login-input-label">Full Name</label>
                          <div className="login-input-wrap">
                            <User size={15} className="login-input-icon" />
                            <input type="text" name="name" className="login-input" placeholder="Your full name"
                              value={form.name} onChange={handleChange} required={tab==='register'} />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="login-input-group">
                    <label className="login-input-label">Email Address</label>
                    <div className="login-input-wrap">
                      <Mail size={15} className="login-input-icon" />
                      <input type="email" name="email" className="login-input" placeholder="you@example.com"
                        value={form.email} onChange={handleChange} required />
                    </div>
                  </div>

                  <div className="login-input-group">
                    <label className="login-input-label">Password</label>
                    <div className="login-input-wrap">
                      <Lock size={15} className="login-input-icon" />
                      <input type={showPw?'text':'password'} name="password" className="login-input"
                        placeholder={tab==='register'?'Min. 6 characters':'Your password'}
                        value={form.password} onChange={handleChange} required minLength={6} style={{ paddingRight:42 }} />
                      <div className="login-input-right">
                        <button type="button" className="login-eye-btn" onClick={()=>setShowPw(!showPw)}>
                          {showPw ? <EyeOff size={15}/> : <Eye size={15}/>}
                        </button>
                      </div>
                    </div>
                  </div>

                  {tab==='login' && (
                    <div className="login-forgot">
                      <button type="button" onClick={()=>switchTab('forgot')}>Forgot password?</button>
                    </div>
                  )}

                  <button type="submit" className="login-submit" disabled={loading}>
                    {loading ? <div className="login-spinner" /> : tab==='login' ? 'Sign In' : 'Create Account'}
                  </button>
                </form>

                <div className="login-footer">
                  {tab==='login' ? "Don't have an account?" : 'Already have an account?'}
                  <button onClick={()=>switchTab(tab==='login'?'register':'login')}>
                    {tab==='login' ? 'Sign Up' : 'Sign In'}
                  </button>
                </div>

                <div className="login-features">
                  {[['🤖','AI Scheduling'],['📊','Analytics'],['⚡','Alerts'],['🔒','Secure']].map(([icon,label])=>(
                    <div key={label} className="login-feature">
                      <span className="login-feature-icon">{icon}</span>
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
