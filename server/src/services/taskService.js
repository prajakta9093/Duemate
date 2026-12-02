/**
 * taskService.js – Business logic for Tasks (central entity in DueMate).
 *
 * Emits domain events via eventBus so activity logging, reminders,
 * notifications, and Google sync stay decoupled.
 */
import mongoose from 'mongoose';
import Task from '../models/Task.js';
import eventBus from '../events/eventBus.js';
import { AppError } from '../utils/appError.js';
import { storageService } from './storageService.js';

const MAX_ATTACHMENTS_PER_TASK = 10;

function escapeRegex(value = '') {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  const seen = new Set();
  const out = [];
  for (const raw of tags) {
    if (typeof raw !== 'string') continue;
    const clean = raw.trim().toLowerCase();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean.slice(0, 40));
    }
  }
  return out.slice(0, 20);
}

function parseOptionalDate(val) {
  if (val === null || val === undefined || val === '') return null;
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) {
    throw new AppError('Invalid date format.', 422);
  }
  return d;
}

function validateDateOrder(startDate, deadline) {
  if (startDate && deadline && startDate.getTime() > deadline.getTime()) {
    throw new AppError('Start date cannot be after deadline.', 422, [
      { field: 'deadline', message: 'Deadline must be on or after start date' },
    ]);
  }
}

function datesDiffer(a, b) {
  const ta = a ? new Date(a).getTime() : null;
  const tb = b ? new Date(b).getTime() : null;
  return ta !== tb;
}

/**
 * List tasks for a user with filtering, search, sorting, pagination, and facets.
 */
export async function listTasks(userId, query = {}) {
  const uid = new mongoose.Types.ObjectId(String(userId));
  const now = new Date();

  const match = { userId: uid };

  if (query.status === 'overdue') {
    match.status = { $ne: 'completed' };
    match.deadline = { $lt: now, $ne: null };
  } else if (['todo', 'in-progress', 'completed'].includes(query.status)) {
    match.status = query.status;
  }

  if (['low', 'medium', 'high', 'urgent'].includes(query.priority)) {
    match.priority = query.priority;
  }

  if (typeof query.category === 'string' && query.category.trim()) {
    match.category = query.category.trim();
  }

  if (typeof query.tag === 'string' && query.tag.trim()) {
    match.tags = query.tag.trim().toLowerCase();
  }

  if (query.from || query.to) {
    match.deadline = match.deadline || {};
    if (query.from) match.deadline.$gte = new Date(query.from);
    if (query.to) match.deadline.$lte = new Date(query.to);
  }

  if (typeof query.search === 'string' && query.search.trim()) {
    const rx = new RegExp(escapeRegex(query.search.trim()), 'i');
    match.$or = [
      { title: rx },
      { description: rx },
      { category: rx },
      { tags: rx },
    ];
  }

  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const sortBy = query.sortBy || 'deadline';
  const sortOrder = query.sortOrder === 'desc' ? -1 : 1;

  const pipeline = [{ $match: match }];

  if (sortBy === 'priority') {
    pipeline.push({
      $addFields: {
        _priorityWeight: {
          $switch: {
            branches: [
              { case: { $eq: ['$priority', 'urgent'] }, then: 4 },
              { case: { $eq: ['$priority', 'high'] }, then: 3 },
              { case: { $eq: ['$priority', 'medium'] }, then: 2 },
              { case: { $eq: ['$priority', 'low'] }, then: 1 },
            ],
            default: 0,
          },
        },
      },
    });
    pipeline.push({ $sort: { _priorityWeight: sortOrder, createdAt: -1 } });
    pipeline.push({ $project: { _priorityWeight: 0 } });
  } else if (sortBy === 'deadline') {
    pipeline.push({
      $addFields: {
        _hasDeadline: { $cond: [{ $ifNull: ['$deadline', false] }, 0, 1] },
      },
    });
    pipeline.push({ $sort: { _hasDeadline: 1, deadline: sortOrder, createdAt: -1 } });
    pipeline.push({ $project: { _hasDeadline: 0 } });
  } else if (['createdAt', 'updatedAt', 'title'].includes(sortBy)) {
    pipeline.push({ $sort: { [sortBy]: sortOrder, _id: -1 } });
  } else {
    pipeline.push({ $sort: { createdAt: -1 } });
  }

  pipeline.push({ $skip: skip }, { $limit: limit });

  const [tasks, total, categories, tags] = await Promise.all([
    Task.aggregate(pipeline),
    Task.countDocuments(match),
    Task.distinct('category', { userId: uid }),
    Task.distinct('tags', { userId: uid }),
  ]);

  return {
    tasks,
    pagination: {
      total,
      page,
      limit,
      pages: Math.max(1, Math.ceil(total / limit)),
    },
    facets: {
      categories: categories.filter(Boolean).sort(),
      tags: tags.filter(Boolean).sort(),
    },
  };
}

/**
 * Fetch a single task owned by userId.
 */
export async function getTaskById(userId, taskId) {
  const task = await Task.findOne({ _id: taskId, userId });
  if (!task) {
    throw new AppError('Task not found.', 404);
  }
  return task;
}

/**
 * Create a new task and emit task.created (+ task.completed if created completed).
 */
export async function createTask(userId, payload, { source = 'local' } = {}) {
  const startDate = parseOptionalDate(payload.startDate);
  const deadline = parseOptionalDate(payload.deadline);
  validateDateOrder(startDate, deadline);

  const status = payload.status || 'todo';
  const task = await Task.create({
    userId,
    title: payload.title.trim(),
    description: typeof payload.description === 'string' ? payload.description.trim() : '',
    startDate,
    deadline,
    priority: payload.priority || 'medium',
    status,
    category: typeof payload.category === 'string' && payload.category.trim() ? payload.category.trim() : 'General',
    tags: normalizeTags(payload.tags),
    completedAt: status === 'completed' ? new Date() : null,
  });

  eventBus.emit('task.created', { task, source });
  if (task.status === 'completed') {
    eventBus.emit('task.completed', { task, source });
  }

  return task;
}

/**
 * Update an existing task and emit granular domain events.
 */
export async function updateTask(userId, taskId, updates, { source = 'local' } = {}) {
  const task = await Task.findOne({ _id: taskId, userId });
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  const oldStatus = task.status;
  const oldDeadline = task.deadline;
  const changes = {};

  if (updates.title !== undefined && updates.title.trim() !== task.title) {
    changes.title = { from: task.title, to: updates.title.trim() };
    task.title = updates.title.trim();
  }

  if (updates.description !== undefined) {
    const nextDesc = typeof updates.description === 'string' ? updates.description.trim() : '';
    if (nextDesc !== task.description) {
      changes.description = true;
      task.description = nextDesc;
    }
  }

  const nextStartDate =
    updates.startDate !== undefined ? parseOptionalDate(updates.startDate) : task.startDate;
  const nextDeadline =
    updates.deadline !== undefined ? parseOptionalDate(updates.deadline) : task.deadline;

  validateDateOrder(nextStartDate, nextDeadline);

  if (updates.startDate !== undefined && datesDiffer(task.startDate, nextStartDate)) {
    changes.startDate = { from: task.startDate, to: nextStartDate };
    task.startDate = nextStartDate;
  }

  const deadlineChanged = updates.deadline !== undefined && datesDiffer(oldDeadline, nextDeadline);
  if (deadlineChanged) {
    task.deadline = nextDeadline;
  }

  if (updates.priority !== undefined && updates.priority !== task.priority) {
    changes.priority = { from: task.priority, to: updates.priority };
    task.priority = updates.priority;
  }

  if (updates.category !== undefined) {
    const nextCat =
      typeof updates.category === 'string' && updates.category.trim()
        ? updates.category.trim()
        : 'General';
    if (nextCat !== task.category) {
      changes.category = { from: task.category, to: nextCat };
      task.category = nextCat;
    }
  }

  if (updates.tags !== undefined) {
    const nextTags = normalizeTags(updates.tags);
    if (JSON.stringify(nextTags) !== JSON.stringify(task.tags)) {
      changes.tags = nextTags;
      task.tags = nextTags;
    }
  }

  const statusChanged = updates.status !== undefined && updates.status !== oldStatus;
  if (statusChanged) {
    task.status = updates.status;
    if (updates.status === 'completed') {
      task.completedAt = new Date();
    } else if (oldStatus === 'completed') {
      task.completedAt = null;
    }
  }

  await task.save();

  if (Object.keys(changes).length > 0) {
    eventBus.emit('task.updated', { task, changes, source });
  }
  if (deadlineChanged) {
    eventBus.emit('task.deadlineChanged', {
      task,
      oldDeadline,
      newDeadline: task.deadline,
      source,
    });
  }
  if (statusChanged) {
    eventBus.emit('task.statusChanged', {
      task,
      oldStatus,
      newStatus: task.status,
      source,
    });
    if (task.status === 'completed') {
      eventBus.emit('task.completed', { task, source });
    }
  }

  return task;
}

/**
 * Delete a task, clean up its stored attachment files, and emit task.deleted for cascades.
 */
export async function deleteTask(userId, taskId, { source = 'local' } = {}) {
  const task = await Task.findOneAndDelete({ _id: taskId, userId });
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  if (Array.isArray(task.attachments) && task.attachments.length > 0) {
    await Promise.all(
      task.attachments.map((att) => storageService.delete(att.key || att.url)),
    );
  }

  eventBus.emit('task.deleted', {
    taskId: task._id,
    userId,
    attachments: task.attachments,
    googleEventId: task.googleEventId,
    source,
  });

  return task;
}

/**
 * Attach a validated uploaded file to a task.
 */
export async function addAttachment(userId, taskId, file) {
  if (!file) {
    throw new AppError('Please choose a file to upload.', 400);
  }

  const task = await Task.findOne({ _id: taskId, userId });
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  if (task.attachments.length >= MAX_ATTACHMENTS_PER_TASK) {
    throw new AppError(`Maximum of ${MAX_ATTACHMENTS_PER_TASK} attachments allowed per task.`, 400);
  }

  const saved = await storageService.save(file, 'attachments');
  task.attachments.push({
    key: saved.key,
    url: saved.url,
    filename: saved.filename,
    originalName: saved.originalName,
    mimeType: saved.mimeType,
    size: saved.size,
  });

  await task.save();

  eventBus.emit('task.updated', {
    task,
    changes: { attachmentAdded: saved.originalName },
    source: 'local',
  });

  return task;
}

/**
 * Remove an attachment from a task and delete the underlying file.
 */
export async function removeAttachment(userId, taskId, attachmentId) {
  const task = await Task.findOne({ _id: taskId, userId });
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  const attachment = task.attachments.id(attachmentId);
  if (!attachment) {
    throw new AppError('Attachment not found.', 404);
  }

  const removedName = attachment.originalName;
  const fileRef = attachment.key || attachment.url;

  attachment.deleteOne();
  await task.save();
  await storageService.delete(fileRef);

  eventBus.emit('task.updated', {
    task,
    changes: { attachmentRemoved: removedName },
    source: 'local',
  });

  return task;
}

export const taskService = {
  listTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  addAttachment,
  removeAttachment,
};

export default taskService;
