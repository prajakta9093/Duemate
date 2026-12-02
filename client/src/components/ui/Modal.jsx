/**
 * Modal.jsx – Accessible dialog component.
 *
 * Uses a portal so it always renders on top regardless of CSS stacking context.
 * Traps focus inside and closes on Escape or overlay click.
 *
 * Props:
 *   isOpen   – boolean controlling visibility
 *   onClose  – called when user dismisses the modal
 *   title    – string shown in the header
 *   size     – 'md' (default) | 'lg' | 'xl'
 *   footer   – ReactNode rendered in the footer area
 *   closeOnOverlay – close when clicking the backdrop (default true)
 */
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  footer,
  closeOnOverlay = true,
}) {
  const dialogRef = useRef(null);

  // Focus trap + Escape key
  useEffect(() => {
    if (!isOpen) return;

    const previous = document.activeElement;
    dialogRef.current?.focus();

    function handleKey(e) {
      if (e.key === 'Escape') onClose();

      // Basic focus trap
      if (e.key === 'Tab') {
        const focusable = dialogRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable?.length) return;
        const first = focusable[0];
        const last  = focusable[focusable.length - 1];
        if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      }
    }

    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
      previous?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClass = size === 'lg' ? 'modal-lg' : size === 'xl' ? 'modal-xl' : '';

  return createPortal(
    <div
      className="modal-overlay"
      onClick={closeOnOverlay ? onClose : undefined}
      aria-modal="true"
      role="dialog"
      aria-labelledby={title ? 'modal-title' : undefined}
    >
      <div
        ref={dialogRef}
        className={`modal ${sizeClass}`}
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
        style={{ outline: 'none' }}
      >
        {/* Header */}
        <div className="modal-header">
          {title && (
            <h2 id="modal-title" className="modal-title">
              {title}
            </h2>
          )}
          <button
            id="modal-close-btn"
            onClick={onClose}
            className="btn btn-ghost btn-icon btn-sm"
            aria-label="Close dialog"
            style={{ marginLeft: 'auto', flexShrink: 0 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">{children}</div>

        {/* Footer */}
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
