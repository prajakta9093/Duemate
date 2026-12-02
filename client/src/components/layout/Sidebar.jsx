/**
 * Sidebar.jsx – Main navigation sidebar.
 *
 * Features:
 *  - Logo + brand name
 *  - Collapsible (icon-only mode on desktop)
 *  - Navigation items with active state via React Router
 *  - Notification badge on bell icon (Phase 4)
 *  - User mini-profile at the bottom
 *  - Mobile overlay mode
 */
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  FileText,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';

const NAV_SECTIONS = [
  {
    label: 'Main',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/tasks',     icon: CheckSquare,     label: 'Tasks' },
      { to: '/calendar',  icon: Calendar,         label: 'Calendar' },
      { to: '/notes',     icon: FileText,         label: 'Notes' },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/reminders',    icon: Bell,     label: 'Reminders',    badgeKey: 'reminders' },
      { to: '/settings',     icon: Settings, label: 'Settings' },
    ],
  },
];

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}
        aria-label="Main navigation"
      >
        {/* ── Logo ───────────────────────────────────────────── */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M9 11l3 3L22 4" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          {!collapsed && (
            <span className="sidebar-logo-text">DueMate</span>
          )}

          {/* Collapse toggle – desktop only */}
          <button
            id="sidebar-collapse-btn"
            onClick={() => setCollapsed((c) => !c)}
            className="btn btn-ghost btn-icon btn-sm hidden md:flex"
            style={{ marginLeft: 'auto' }}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            data-tooltip={collapsed ? 'Expand' : 'Collapse'}
          >
            {collapsed
              ? <ChevronRight size={16} />
              : <ChevronLeft  size={16} />
            }
          </button>
        </div>

        {/* ── Navigation ─────────────────────────────────────── */}
        <nav className="sidebar-nav" aria-label="Primary navigation">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              {!collapsed && (
                <p className="nav-section-label">{section.label}</p>
              )}
              {section.items.map(({ to, icon: Icon, label, badgeKey }) => (
                <NavLink
                  key={to}
                  to={to}
                  id={`nav-${to.replace('/', '')}`}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setMobileOpen(false)}
                  data-tooltip={collapsed ? label : undefined}
                  aria-label={collapsed ? label : undefined}
                >
                  <Icon size={20} className="nav-item-icon" aria-hidden="true" />
                  {!collapsed && <span>{label}</span>}
                  {/* TODO Phase 4: show real unread badge */}
                  {!collapsed && badgeKey === 'reminders' && false && (
                    <span className="nav-badge">3</span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* ── Footer / User profile ──────────────────────────── */}
        <div className="sidebar-footer">
          {user ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.5rem',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
              }}
            >
              <Avatar
                name={user.name}
                src={user.avatar}
                size="sm"
              />
              {!collapsed && (
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p
                    className="truncate"
                    style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-primary)' }}
                  >
                    {user.name}
                  </p>
                  <p
                    className="truncate"
                    style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}
                  >
                    {user.email}
                  </p>
                </div>
              )}
              {!collapsed && (
                <button
                  id="sidebar-logout-btn"
                  onClick={handleLogout}
                  className="btn btn-ghost btn-icon btn-sm"
                  aria-label="Log out"
                  data-tooltip="Log out"
                >
                  <LogOut size={16} />
                </button>
              )}
            </div>
          ) : (
            /* Guest placeholder */
            <NavLink
              to="/login"
              className="nav-item"
              data-tooltip={collapsed ? 'Sign in' : undefined}
            >
              <User size={20} className="nav-item-icon" />
              {!collapsed && <span>Sign In</span>}
            </NavLink>
          )}
        </div>
      </aside>
    </>
  );
}
