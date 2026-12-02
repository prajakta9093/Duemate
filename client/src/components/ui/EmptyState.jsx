/**
 * EmptyState.jsx – Illustrated empty / no-results placeholder.
 *
 * Props:
 *   icon        – ReactNode (Lucide icon) displayed in the icon box
 *   title       – heading text
 *   description – supporting text
 *   action      – ReactNode (usually a Button) shown below description
 */
export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="empty-state" role="status" aria-label={title}>
      {icon && (
        <div className="empty-state-icon" aria-hidden="true">
          {icon}
        </div>
      )}
      {title && <h3 className="empty-state-title">{title}</h3>}
      {description && (
        <p className="empty-state-description">{description}</p>
      )}
      {action && action}
    </div>
  );
}
