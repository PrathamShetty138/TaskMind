import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TaskProvider } from './context/TaskContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/layout/Navbar';
import Dashboard from './pages/Dashboard';
import TaskManager from './pages/TaskManager';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import Login from './pages/Login';
import TaskMindLogo from './components/common/TaskMindLogo';
import LandingPage from './pages/LandingPage';
import KeyboardShortcutsHelp from './components/common/KeyboardShortcutsHelp';
import GlobalSearch from './components/common/GlobalSearch';
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts';
import './App.css';
import './styles/themes.css';

// Force dark theme
if (!localStorage.getItem('taskMindTheme')) {
  localStorage.setItem('taskMindTheme', 'dark');
}
document.documentElement.classList.add('theme-dark');

const AppContent = () => {
  const { isAuthenticated, loading } = useAuth();
  const [showSearch, setShowSearch]   = useState(false);
  const [showLogin,  setShowLogin]    = useState(false);

  useKeyboardShortcuts({
    onSearch:     () => setShowSearch(true),
    onCloseModal: () => setShowSearch(false),
    isModalOpen:  showSearch,
  });

  /* ── Loading splash ── */
  if (loading) {
    return (
      <div className="loading-screen">
        <div style={{ textAlign: 'center' }}>
          <div style={{ margin: '0 auto 18px', display: 'flex', justifyContent: 'center' }}>
            <TaskMindLogo size={56} />
          </div>
          <div style={{ color: '#5572a0', fontSize: '.9rem', fontWeight: 500 }}>
            Loading TaskMind…
          </div>
        </div>
      </div>
    );
  }

  /* ── Not logged in ── */
  if (!isAuthenticated) {
    if (showLogin) return <Login />;
    return <LandingPage onGetStarted={() => setShowLogin(true)} />;
  }

  /* ── Logged in ── */
  return (
    <TaskProvider>
      <div className="app">
        <Navbar onSearchClick={() => setShowSearch(true)} />
        <main className="main-content">
          <Routes>
            <Route path="/"          element={<Dashboard />} />
            <Route path="/tasks"     element={<TaskManager />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings"  element={<Settings />} />
            <Route path="/profile"   element={<Profile />} />
            <Route path="*"          element={<Navigate to="/" />} />
          </Routes>
        </main>
        <KeyboardShortcutsHelp />
        <GlobalSearch isOpen={showSearch} onClose={() => setShowSearch(false)} />
      </div>
    </TaskProvider>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <AppContent />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#0d0d1f',
                color: '#eeeeff',
                border: '1px solid rgba(255,255,255,.08)',
                borderRadius: '11px',
                boxShadow: '0 8px 32px rgba(0,0,0,.7)',
                fontSize: '.875rem',
              },
              success: { iconTheme: { primary: '#10b981', secondary: '#0d0d1f' } },
              error:   { iconTheme: { primary: '#f87171', secondary: '#0d0d1f' } },
            }}
          />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
