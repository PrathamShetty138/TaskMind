import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, CheckSquare, BarChart3, Settings,
  LogOut, User, Search
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import TaskMindLogo from '../common/TaskMindLogo';
import './Navbar.css';

const Navbar = ({ onSearchClick }) => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { path: '/',           icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/tasks',      icon: CheckSquare,     label: 'Tasks'     },
    { path: '/analytics',  icon: BarChart3,        label: 'Analytics' },
    { path: '/profile',    icon: User,             label: 'Profile'   },
    { path: '/settings',   icon: Settings,         label: 'Settings'  },
  ];

  const avatarUrl = user?.avatar
    ? (user.avatar.startsWith('http') ? user.avatar : `http://localhost:5000${user.avatar}`)
    : null;

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <nav className="navbar">
      <div className="navbar-container">

        {/* ── Brand ── */}
        <Link to="/" className="navbar-brand">
          {/* Custom SVG logo — no emoji */}
          <TaskMindLogo size={38} />
          <div className="brand-text">
            <span className="brand-name">TaskMind</span>
            <span className="brand-subtitle">AI Scheduler</span>
          </div>
        </Link>

        {/* ── Nav links ── */}
        <div className="navbar-nav">
          {navItems.map(({ path, icon: Icon, label }) => {
            const active = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`nav-item ${active ? 'active' : ''}`}
              >
                <Icon size={15} />
                <span>{label}</span>
              </Link>
            );
          })}

          <button
            onClick={onSearchClick}
            className="nav-item search-btn"
            title="Search (Ctrl+/)"
          >
            <Search size={14} />
            <span>Search</span>
            <span className="search-kbd">Ctrl+/</span>
          </button>
        </div>

        {/* ── User section ── */}
        <div className="navbar-user">
          <Link to="/profile" className="user-info">
            <div className="user-avatar">
              {avatarUrl
                ? <img src={avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : initials
              }
            </div>
            <div className="user-details">
              <span className="user-name">{user?.name}</span>
              <span className="user-email">{user?.email}</span>
            </div>
          </Link>

          <button className="logout-btn" onClick={logout} title="Sign out">
            <LogOut size={15} />
            <span className="logout-label">Sign out</span>
          </button>
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
