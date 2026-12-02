/**
 * Dashboard.jsx – Main dashboard page (Phase 1 visual stub).
 *
 * Phase 1: Renders the layout shell with placeholder stat cards
 * and a "coming soon" section so the design system can be verified.
 *
 * Phase 9: Replaced with live data from /api/dashboard aggregation.
 */
import { Link } from 'react-router-dom';
import {
  CheckSquare,
  Clock,
  AlertCircle,
  TrendingUp,
  Calendar,
  FileText,
  Bell,
  ArrowRight,
} from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';

const STAT_CARDS = [
  {
    id: 'stat-total',
    label: 'Total Tasks',
    value: '—',
    icon: <CheckSquare size={22} />,
    iconBg: 'rgba(99,102,241,0.12)',
    iconColor: 'var(--color-brand-500)',
    to: '/tasks',
  },
  {
    id: 'stat-completed',
    label: 'Completed',
    value: '—',
    icon: <TrendingUp size={22} />,
    iconBg: 'rgba(16,185,129,0.12)',
    iconColor: 'var(--color-success)',
    to: '/tasks?status=completed',
  },
  {
    id: 'stat-pending',
    label: 'In Progress',
    value: '—',
    icon: <Clock size={22} />,
    iconBg: 'rgba(59,130,246,0.12)',
    iconColor: 'var(--color-info)',
    to: '/tasks?status=in-progress',
  },
  {
    id: 'stat-overdue',
    label: 'Overdue',
    value: '—',
    icon: <AlertCircle size={22} />,
    iconBg: 'rgba(239,68,68,0.12)',
    iconColor: 'var(--color-error)',
    to: '/tasks?status=overdue',
  },
];

const QUICK_LINKS = [
  { to: '/tasks',    icon: <CheckSquare size={20} />, label: 'Manage Tasks',      description: 'View and organise your task list' },
  { to: '/calendar', icon: <Calendar size={20} />,    label: 'Open Calendar',     description: 'See deadlines and events on the calendar' },
  { to: '/notes',    icon: <FileText size={20} />,    label: 'Browse Notes',      description: 'Rich-text notes linked to your tasks' },
  { to: '/reminders',icon: <Bell size={20} />,        label: 'View Reminders',    description: 'Smart reminders that never let you miss a deadline' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0] || '';

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">
          Good day{firstName ? `, ${firstName}` : ''} 👋 — <span className="text-gradient">Welcome to DueMate</span>
        </h1>
        <p className="page-subtitle">
          Your connected hub for tasks, calendar, notes and reminders. Live data arrives in Phase 9.
        </p>
      </div>

      {/* ── Stat Cards ──────────────────────────────────────── */}
      <div className="grid-stats" style={{ marginBottom: '1.5rem' }}>
        {STAT_CARDS.map(({ id, label, value, icon, iconBg, iconColor, to }) => (
          <Link key={id} id={id} to={to} className="stat-card" aria-label={`${label}: ${value}`}>
            <div className="stat-icon" style={{ background: iconBg, color: iconColor }}>
              {icon}
            </div>
            <div>
              <div className="stat-value">{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* ── Main grid ───────────────────────────────────────── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: '1rem',
        }}
      >
        {/* Quick links card */}
        <Card
          title="Quick Access"
          subtitle="Jump to any section"
          elevated
          actions={
            <Badge variant="brand">Phase 1</Badge>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {QUICK_LINKS.map(({ to, icon, label, description }) => (
              <Link
                key={to}
                to={to}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.875rem',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-lg)',
                  textDecoration: 'none',
                  color: 'inherit',
                  transition: 'all var(--transition-fast)',
                  border: '1px solid transparent',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--color-bg-elevated)';
                  e.currentTarget.style.borderColor = 'var(--color-border)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '';
                  e.currentTarget.style.borderColor = 'transparent';
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 'var(--radius-lg)',
                    background: 'rgba(99,102,241,0.1)',
                    color: 'var(--color-brand-500)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                    {label}
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                    {description}
                  </p>
                </div>
                <ArrowRight size={16} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
              </Link>
            ))}
          </div>
        </Card>

        {/* Phase roadmap teaser */}
        <Card
          title="Coming in Future Phases"
          subtitle="DueMate is built phase-by-phase"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            {[
              { phase: '2', label: 'Auth & Profiles',       done: true },
              { phase: '3', label: 'Task Management',        done: true },
              { phase: '4', label: 'Smart Reminders',        done: false },
              { phase: '5', label: 'Calendar & Drag & Drop', done: false },
              { phase: '6', label: 'Rich Notes (TipTap)',    done: false },
              { phase: '7', label: 'Comments & Activity',   done: false },
              { phase: '8', label: 'Google Calendar Sync',  done: false },
              { phase: '9', label: 'Dashboard & Reports',   done: false },
            ].map(({ phase, label, done }) => (
              <div
                key={phase}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.5rem 0.75rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--color-bg-elevated)',
                }}
              >
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: done ? 'var(--color-success)' : 'rgba(99,102,241,0.15)',
                    color: done ? 'white' : 'var(--color-brand-500)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.6875rem',
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {phase}
                </span>
                <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                  {label}
                </span>
                {done && (
                  <Badge variant="success" style={{ marginLeft: 'auto' }}>
                    Done
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
