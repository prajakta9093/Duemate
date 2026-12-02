/**
 * activityListener.js – Subscribes to domain events and records ActivityLogs via logActivity().
 */
import eventBus from '../eventBus.js';
import ActivityLog from '../../models/ActivityLog.js';
import { logActivity } from '../../utils/activityLogger.js';

export function registerActivityListener() {
  eventBus.on('task.created', async ({ task, source = 'local' }) => {
    await logActivity(task.userId, task._id, 'task.created', {
      title: task.title,
      priority: task.priority,
      status: task.status,
      deadline: task.deadline,
      source,
    });
  });

  eventBus.on('task.updated', async ({ task, changes, source = 'local' }) => {
    if (!changes || Object.keys(changes).length === 0) return;
    await logActivity(task.userId, task._id, 'task.updated', {
      changes,
      source,
    });
  });

  eventBus.on('task.deadlineChanged', async ({ task, oldDeadline, newDeadline, source = 'local' }) => {
    await logActivity(task.userId, task._id, 'task.deadlineChanged', {
      oldDeadline,
      newDeadline,
      source,
    });
  });

  eventBus.on('task.statusChanged', async ({ task, oldStatus, newStatus, source = 'local' }) => {
    await logActivity(task.userId, task._id, 'task.statusChanged', {
      from: oldStatus,
      to: newStatus,
      source,
    });
  });

  eventBus.on('task.completed', async ({ task, source = 'local' }) => {
    await logActivity(task.userId, task._id, 'task.completed', {
      completedAt: task.completedAt,
      source,
    });
  });

  // Cascade delete activity logs when a task is deleted
  eventBus.on('task.deleted', async ({ taskId, userId }) => {
    try {
      if (!taskId || !userId) return;
      await ActivityLog.deleteMany({ taskId, userId });
    } catch (err) {
      // Do not throw unhandled rejection from EventEmitter listener
      console.error('Failed to cascade delete ActivityLogs:', err.message);
    }
  });
}

export default registerActivityListener;
