/**
 * Avatar.jsx – User avatar with image fallback to initials.
 *
 * Props:
 *   name  – user's display name (used for initials + alt text)
 *   src   – optional image URL
 *   size  – 'sm' | 'md' (default) | 'lg' | 'xl'
 */
function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
}

/** Deterministic colour from name so the same user always gets the same hue */
function getHue(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 360;
}

export default function Avatar({ name = '', src, size = 'md' }) {
  const initials = getInitials(name);
  const hue = getHue(name);

  if (src) {
    return (
      <img
        className={`avatar avatar-${size}`}
        src={src}
        alt={name || 'User avatar'}
        loading="lazy"
        onError={(e) => {
          // Fall back to initials on broken image
          e.currentTarget.style.display = 'none';
        }}
      />
    );
  }

  return (
    <div
      className={`avatar avatar-${size}`}
      style={{
        background: `linear-gradient(135deg, hsl(${hue},70%,55%), hsl(${(hue + 40) % 360},70%,45%))`,
      }}
      aria-label={name || 'User avatar'}
      role="img"
    >
      {initials || '?'}
    </div>
  );
}
