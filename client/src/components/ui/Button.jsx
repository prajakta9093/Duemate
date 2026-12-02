/**
 * Button.jsx – Reusable button component.
 *
 * Props:
 *   variant  – 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'outline-primary'
 *   size     – 'sm' | 'md' | 'lg' | 'icon'
 *   loading  – shows spinner and disables button
 *   leftIcon – icon element rendered before label
 *   rightIcon– icon element rendered after label
 *   as       – 'button' (default) | 'a' | custom component (e.g. Link)
 */
import Spinner from './Spinner';

export default function Button({
  children,
  variant = 'secondary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className = '',
  as: Tag = 'button',
  ...props
}) {
  const sizeClass = size === 'sm' ? 'btn-sm' : size === 'lg' ? 'btn-lg' : size === 'icon' ? 'btn-icon' : '';
  const variantClass = `btn-${variant}`;

  return (
    <Tag
      className={`btn ${variantClass} ${sizeClass} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Spinner size="sm" />
      ) : (
        leftIcon && <span aria-hidden="true">{leftIcon}</span>
      )}
      {size !== 'icon' && children}
      {!loading && rightIcon && <span aria-hidden="true">{rightIcon}</span>}
    </Tag>
  );
}
