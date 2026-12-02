/**
 * AuthShell.jsx – Shared layout wrapper for Sign In, Register, and Password Reset pages.
 */
import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function AuthShell({ title, subtitle, children, footer }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1rem',
        background: 'var(--color-bg-base)',
        position: 'relative',
      }}
    >
      {/* Top-right theme toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        className="btn btn-ghost btn-icon"
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        style={{ position: 'fixed', top: '1rem', right: '1rem' }}
      >
        {isDark ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      <div style={{ width: '100%', maxWidth: '430px' }}>
        {/* Brand header */}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
            textDecoration: 'none',
            marginBottom: '1.75rem',
          }}
        >
          <div className="sidebar-logo-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M9 11l3 3L22 4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="sidebar-logo-text" style={{ fontSize: '1.375rem' }}>
            DueMate
          </span>
        </Link>

        {/* Auth card */}
        <div className="card card-elevated">
          <div className="card-body" style={{ padding: '1.75rem' }}>
            <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
              <h1
                style={{
                  fontSize: '1.375rem',
                  fontWeight: 800,
                  color: 'var(--color-text-primary)',
                  letterSpacing: '-0.02em',
                }}
              >
                {title}
              </h1>
              {subtitle && (
                <p
                  style={{
                    marginTop: '0.375rem',
                    fontSize: '0.875rem',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  {subtitle}
                </p>
              )}
            </div>

            {children}
          </div>
        </div>

        {footer && (
          <div
            style={{
              marginTop: '1.25rem',
              textAlign: 'center',
              fontSize: '0.875rem',
              color: 'var(--color-text-secondary)',
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
