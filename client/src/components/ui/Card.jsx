/**
 * Card.jsx – Surface container component.
 *
 * Props:
 *   title    – optional card header text
 *   actions  – optional ReactNode rendered in the header right slot
 *   footer   – optional ReactNode rendered in the card footer
 *   elevated – adds extra shadow
 *   glass    – applies glassmorphism style
 *   hover    – enables hover lift effect
 *   noPad    – removes body padding (for full-bleed content)
 *   as       – root element ('div' default; can be 'article', 'section', Link, etc.)
 */
export default function Card({
  children,
  title,
  subtitle,
  actions,
  footer,
  elevated = false,
  glass = false,
  hover = false,
  noPad = false,
  className = '',
  as: Tag = 'div',
  ...props
}) {
  const classes = [
    'card',
    elevated ? 'card-elevated' : '',
    glass    ? 'card-glass'    : '',
    hover    ? 'card-hover'    : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag className={classes} {...props}>
      {(title || actions) && (
        <div className="card-header">
          <div>
            {title && (
              <h3
                style={{
                  fontSize: '1rem',
                  fontWeight: 700,
                  color: 'var(--color-text-primary)',
                }}
              >
                {title}
              </h3>
            )}
            {subtitle && (
              <p
                style={{
                  fontSize: '0.8125rem',
                  color: 'var(--color-text-muted)',
                  marginTop: '0.125rem',
                }}
              >
                {subtitle}
              </p>
            )}
          </div>
          {actions && <div style={{ flexShrink: 0 }}>{actions}</div>}
        </div>
      )}

      <div className={noPad ? '' : 'card-body'}>{children}</div>

      {footer && <div className="card-footer">{footer}</div>}
    </Tag>
  );
}
