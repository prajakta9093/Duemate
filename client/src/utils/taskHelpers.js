/**
 * taskHelpers.js – Date, overdue, and formatting helpers for tasks and attachments.
 */
import { format, isPast, isToday, isTomorrow } from 'date-fns';

export function isTaskOverdue(task) {
  if (!task || task.status === 'completed' || !task.deadline) return false;
  return isPast(new Date(task.deadline));
}

export function formatDeadlineLabel(dateValue) {
  if (!dateValue) return 'No deadline';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'Invalid date';

  const time = format(date, 'p');
  if (isToday(date)) return `Today at ${time}`;
  if (isTomorrow(date)) return `Tomorrow at ${time}`;
  return format(date, 'MMM d, yyyy · p');
}

export function toDateTimeLocalValue(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatFileSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
