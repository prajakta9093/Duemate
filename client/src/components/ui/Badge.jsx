/**
 * Badge.jsx – Status/label badge chip.
 *
 * Props:
 *   variant  – 'priority-low' | 'priority-medium' | 'priority-high' | 'priority-urgent'
 *              | 'status-todo' | 'status-in-progress' | 'status-completed' | 'status-overdue'
 *              | 'brand' | 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'tag'
 *   icon     – optional icon element
 *   dot      – shows a coloured dot before the label
 */
export default function Badge({ children, variant = 'neutral', icon, dot = false, className = '', ...props }) {
  return (
    <span className={`badge badge-${variant} ${className}`} {...props}>
      {dot && (
        <span
          aria-hidden="true"
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: 'currentColor',
            display: 'inline-block',
            flexShrink: 0,
          }}
        />
      )}
      {icon && <span aria-hidden="true" style={{ display: 'flex' }}>{icon}</span>}
      {children}
    </span>
  );
}

/**
 * PriorityBadge – convenience wrapper.
 */
export function PriorityBadge({ priority }) {
  const labels = { low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' };
  return (
    <Badge variant={`priority-${priority}`} dot>
      {labels[priority] || priority}
    </Badge>
  );
}

/**
 * StatusBadge – convenience wrapper.
 */
export function StatusBadge({ status }) {
  const labels = {
    todo:        'To Do',
    'in-progress': 'In Progress',
    completed:   'Completed',
    overdue:     'Overdue',
  };
  return (
    <Badge variant={`status-${status}`} dot>
      {labels[status] || status}
    </Badge>
  );
}
