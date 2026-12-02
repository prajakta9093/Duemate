/**
 * Navbar.jsx – Top navigation bar.
 *
 * Features:
 *  - Mobile hamburger to toggle sidebar
 *  - Global search input (Phase 9 wires real search)
 *  - Notification bell with unread badge (Phase 4)
 *  - Theme toggle button
 *  - User avatar + dropdown
 */
import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  User,
  Settings,
  LogOut,
  ChevronDown,
  Plus,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';

export default function Navbar({ onMobileMenuToggle }) {
  const { isDark, toggleTheme } = useTheme();
  const { user, logout, isAuth } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  // Close user menu on outside click
  useEffect(() => {
    function handleOutside(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // TODO Phase 9: wire real search
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = async () => {
    setUserMenuOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar" role="banner">
      {/* Mobile hamburger */}
      <button
        id="navbar-mobile-menu-btn"
        onClick={onMobileMenuToggle}
        className="btn btn-ghost btn-icon md:hidden"
        aria-label="Toggle navigation menu"
      >
        <Menu size={20} />
      </button>

      {/* Global search */}
      <form
        onSubmit={handleSearch}
        className="navbar-search"
        role="search"
        aria-label="Global search"
      >
        <div className="input-wrapper" style={{ position: 'relative' }}>
          <span className="input-icon" aria-hidden="true">
            <Search size={16} />
          </span>
          <input
            id="navbar-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks, notes, events…"
            className="input search-input input-with-icon"
            style={{ width: '100%' }}
            aria-label="Search tasks, notes and events"
          />
        </div>
      </form>

      {/* Right actions */}
      <div className="navbar-actions">
        {/* Quick create – Phase 3 will open the task modal */}
        <button
          id="navbar-quick-create-btn"
          className="btn btn-primary btn-sm"
          aria-label="Create new task"
          onClick={() => navigate('/tasks?new=1')}
        >
          <Plus size={16} />
          <span className="hidden sm:inline">New Task</span>
        </button>

        {/* Notifications bell – Phase 4 */}
        <div style={{ position: 'relative' }}>
          <button
            id="navbar-notifications-btn"
            className="btn btn-ghost btn-icon"
            aria-label="Notifications"
            data-tooltip="Notifications"
            onClick={() => navigate('/reminders')}
          >
            <Bell size={20} />
            {/* TODO Phase 4: show real unread count */}
          </button>
        </div>

        {/* Theme toggle */}
        <button
          id="navbar-theme-toggle-btn"
          onClick={toggleTheme}
          className="btn btn-ghost btn-icon"
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          data-tooltip={isDark ? 'Light mode' : 'Dark mode'}
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* User menu */}
        {isAuth && user ? (
          <div ref={userMenuRef} style={{ position: 'relative' }}>
            <button
              id="navbar-user-menu-btn"
              onClick={() => setUserMenuOpen((o) => !o)}
              className="btn btn-ghost btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.375rem 0.5rem' }}
              aria-label="User menu"
              aria-expanded={userMenuOpen}
              aria-haspopup="true"
            >
              <Avatar name={user.name} src={user.avatar} size="sm" />
              <span
                className="hidden sm:inline truncate"
                style={{ maxWidth: '100px', fontSize: '0.875rem', fontWeight: 600 }}
              >
                {user.name}
              </span>
              <ChevronDown size={14} style={{ opacity: 0.6 }} />
            </button>

            {userMenuOpen && (
              <div
                className="dropdown-menu"
                style={{ right: 0, top: 'calc(100% + 8px)' }}
                role="menu"
              >
                <div style={{ padding: '0.5rem 0.75rem 0.375rem' }}>
                  <p style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                    {user.name}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{user.email}</p>
                </div>
                <div className="dropdown-separator" />
                <Link to="/profile" className="dropdown-item" role="menuitem" onClick={() => setUserMenuOpen(false)}>
                  <User size={16} /> Profile
                </Link>
                <Link to="/settings" className="dropdown-item" role="menuitem" onClick={() => setUserMenuOpen(false)}>
                  <Settings size={16} /> Settings
                </Link>
                <div className="dropdown-separator" />
                <button className="dropdown-item danger" role="menuitem" onClick={handleLogout}>
                  <LogOut size={16} /> Log out
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link to="/login" className="btn btn-primary btn-sm" id="navbar-login-btn">
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
