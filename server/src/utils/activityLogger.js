/**
 * activityLogger.js – Single central helper for writing ActivityLogs entries.
 *
 * Usage: await logActivity(userId, taskId, action, meta)
 */
import ActivityLog from '../models/ActivityLog.js';
import { logger } from './logger.js';

export async function logActivity(userId, taskId, action, meta = {}) {
  try {
    if (!userId || !taskId || !action) return null;
    return await ActivityLog.create({
      userId,
      taskId,
      action,
      meta,
    });
  } catch (err) {
    // Activity logging should never crash the primary user operation
    logger.error(`Failed to write ActivityLog (${action}):`, err.message);
    return null;
  }
}

export default logActivity;
