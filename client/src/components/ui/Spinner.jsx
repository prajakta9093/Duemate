/**
 * Spinner.jsx – Loading indicator.
 *
 * Props:
 *   size    – 'sm' | 'md' (default) | 'lg'
 *   label   – accessible text (default 'Loading…')
 *   center  – wraps in a centred container
 */
export default function Spinner({ size = 'md', label = 'Loading…', center = false }) {
  const spinner = (
    <span
      className={`spinner spinner-${size}`}
      role="status"
      aria-label={label}
    />
  );

  if (center) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '3rem',
        }}
      >
        {spinner}
      </div>
    );
  }

  return spinner;
}

/**
 * PageSpinner – full-page loading overlay.
 */
export function PageSpinner({ label = 'Loading…' }) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
        background: 'var(--color-bg-base)',
        zIndex: 100,
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 'var(--radius-xl)',
          background: 'var(--color-brand-gradient)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-glow)',
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
          <path d="M9 11l3 3L22 4" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <Spinner size="md" label={label} />
      <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{label}</p>
    </div>
  );
}
