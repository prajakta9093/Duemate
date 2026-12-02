/**
 * TaskCard.jsx – Task list item card with status toggle, metadata badges, and quick actions.
 */
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Circle, Edit2, Folder, Paperclip, Trash2 } from 'lucide-react';
import Badge, { PriorityBadge, StatusBadge } from '../../components/ui/Badge';
import { formatDeadlineLabel, isTaskOverdue } from '../../utils/taskHelpers';

export default function TaskCard({ task, onToggleComplete, onEdit, onDelete }) {
  const overdue = isTaskOverdue(task);
  const isCompleted = task.status === 'completed';

  return (
    <article
      className="card"
      style={{
        borderColor: overdue ? 'rgba(239, 68, 68, 0.45)' : undefined,
        transition: 'border-color var(--transition-fast), box-shadow var(--transition-fast)',
      }}
    >
      <div
        className="card-body"
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '0.875rem',
          padding: '1rem 1.25rem',
        }}
      >
        {/* Quick complete toggle */}
        <button
          type="button"
          onClick={() => onToggleComplete(task)}
          aria-label={isCompleted ? `Mark "${task.title}" as to do` : `Mark "${task.title}" as completed`}
          style={{
            background: 'none',
            border: 'none',
            padding: '0.125rem 0 0',
            cursor: 'pointer',
            color: isCompleted ? 'var(--color-success)' : 'var(--color-text-muted)',
            flexShrink: 0,
            display: 'flex',
          }}
        >
          {isCompleted ? <CheckCircle2 size={20} /> : <Circle size={20} />}
        </button>

        {/* Main task details */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Link
              to={`/tasks/${task._id}`}
              style={{
                fontSize: '0.975rem',
                fontWeight: 700,
                color: isCompleted ? 'var(--color-text-muted)' : 'var(--color-text-primary)',
                textDecoration: isCompleted ? 'line-through' : 'none',
              }}
            >
              {task.title}
            </Link>

            <PriorityBadge priority={task.priority} />
            <StatusBadge status={overdue ? 'overdue' : task.status} />
          </div>

          {task.description && (
            <p
              className="truncate"
              style={{
                marginTop: '0.375rem',
                fontSize: '0.8375rem',
                color: 'var(--color-text-secondary)',
                maxWidth: '72ch',
              }}
            >
              {task.description}
            </p>
          )}

          {/* Metadata row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginTop: '0.625rem',
              fontSize: '0.78125rem',
              color: 'var(--color-text-muted)',
            }}
          >
            {task.deadline && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  color: overdue ? 'var(--color-error)' : 'var(--color-text-secondary)',
                  fontWeight: overdue ? 600 : 500,
                }}
              >
                <Calendar size={13} />
                {formatDeadlineLabel(task.deadline)}
              </span>
            )}

            {task.category && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <Folder size={13} />
                {task.category}
              </span>
            )}

            {task.attachments?.length > 0 && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <Paperclip size={13} />
                {task.attachments.length}
              </span>
            )}

            {task.tags?.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="tag">
                #{tag}
              </Badge>
            ))}
            {task.tags?.length > 3 && (
              <span>+{task.tags.length - 3} more</span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
          <button
            type="button"
            className="btn btn-ghost btn-icon btn-sm"
            onClick={() => onEdit(task)}
            aria-label={`Edit "${task.title}"`}
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-icon btn-sm"
            onClick={() => onDelete(task)}
            aria-label={`Delete "${task.title}"`}
            style={{ color: 'var(--color-error)' }}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}
