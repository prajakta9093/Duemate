/**
 * NotFound.jsx – 404 page.
 */
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import Button from '../components/ui/Button';

export default function NotFound() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '70vh',
        textAlign: 'center',
        padding: '2rem',
      }}
    >
      {/* Big 404 */}
      <div
        style={{
          fontSize: '8rem',
          fontWeight: 900,
          lineHeight: 1,
          letterSpacing: '-0.05em',
          background: 'var(--color-brand-gradient)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          marginBottom: '1rem',
          userSelect: 'none',
        }}
        aria-hidden="true"
      >
        404
      </div>

      <h1
        style={{
          fontSize: '1.5rem',
          fontWeight: 800,
          color: 'var(--color-text-primary)',
          marginBottom: '0.5rem',
        }}
      >
        Page not found
      </h1>
      <p
        style={{
          fontSize: '1rem',
          color: 'var(--color-text-secondary)',
          maxWidth: '360px',
          marginBottom: '2rem',
          lineHeight: 1.6,
        }}
      >
        The page you're looking for doesn't exist or has been moved.
      </p>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Button
          as={Link}
          to="/dashboard"
          variant="primary"
          leftIcon={<Home size={16} />}
          id="not-found-home-btn"
        >
          Go to Dashboard
        </Button>
        <Button
          as="button"
          variant="secondary"
          leftIcon={<ArrowLeft size={16} />}
          id="not-found-back-btn"
          onClick={() => window.history.back()}
        >
          Go Back
        </Button>
      </div>
    </div>
  );
}
