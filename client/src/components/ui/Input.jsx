/**
 * Input.jsx – Reusable form input component.
 *
 * Renders a labeled, optionally icon-adorned input with
 * error and hint text. Supports input, textarea, and select.
 *
 * Props:
 *   label        – string label above the field
 *   id           – used for label[for] association (required for a11y)
 *   error        – error string shown below the field in red
 *   hint         – helper text shown below the field
 *   leftIcon     – icon element inside the left of the input
 *   rightIcon    – decorative icon element inside the right of the input
 *   rightElement – interactive element inside the right of the input (e.g. password toggle)
 *   size         – 'sm' | 'md' (default)
 *   as           – 'input' | 'textarea' | 'select'
 *   required     – adds * to label
 */
import { forwardRef } from 'react';
import { AlertCircle } from 'lucide-react';

const Input = forwardRef(function Input(
  {
    label,
    id,
    error,
    hint,
    leftIcon,
    rightIcon,
    rightElement,
    size = 'md',
    as: Tag = 'input',
    required,
    className = '',
    style,
    children, // for select options
    ...props
  },
  ref,
) {
  const sizeClass = size === 'sm' ? 'input-sm' : '';
  const errorClass = error ? 'error' : '';
  const iconClass  = leftIcon ? 'input-with-icon' : '';
  const hasRight   = !!(rightIcon || rightElement);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {label && (
        <label
          htmlFor={id}
          className="form-label"
        >
          {label}
          {required && (
            <span style={{ color: 'var(--color-error)', marginLeft: 2 }} aria-hidden="true">*</span>
          )}
        </label>
      )}

      <div className="input-wrapper">
        {leftIcon && (
          <span className="input-icon" aria-hidden="true">
            {leftIcon}
          </span>
        )}

        <Tag
          id={id}
          ref={ref}
          className={`input ${sizeClass} ${errorClass} ${iconClass} ${className}`}
          style={{ ...(hasRight ? { paddingRight: '2.5rem' } : {}), ...style }}
          aria-invalid={!!error}
          aria-describedby={
            error ? `${id}-error` : hint ? `${id}-hint` : undefined
          }
          {...props}
        >
          {children}
        </Tag>

        {rightElement ? (
          <span className="input-icon input-icon-right" style={{ pointerEvents: 'auto' }}>
            {rightElement}
          </span>
        ) : (
          rightIcon && (
            <span className="input-icon input-icon-right" aria-hidden="true">
              {rightIcon}
            </span>
          )
        )}
      </div>

      {error && (
        <p id={`${id}-error`} className="form-error" role="alert">
          <AlertCircle size={13} />
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={`${id}-hint`} className="form-hint">
          {hint}
        </p>
      )}
    </div>
  );
});

export default Input;
