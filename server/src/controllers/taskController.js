/**
 * taskController.js – Thin HTTP handlers delegating to taskService.
 */
import { taskService } from '../services/taskService.js';

export async function listTasks(req, res, next) {
  try {
    const result = await taskService.listTasks(req.userId, req.query);
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

export async function getTaskById(req, res, next) {
  try {
    const task = await taskService.getTaskById(req.userId, req.params.id);
    res.status(200).json({ success: true, task });
  } catch (err) {
    next(err);
  }
}

export async function createTask(req, res, next) {
  try {
    const task = await taskService.createTask(req.userId, req.body);
    res.status(201).json({ success: true, task });
  } catch (err) {
    next(err);
  }
}

export async function updateTask(req, res, next) {
  try {
    const task = await taskService.updateTask(req.userId, req.params.id, req.body);
    res.status(200).json({ success: true, task });
  } catch (err) {
    next(err);
  }
}

export async function deleteTask(req, res, next) {
  try {
    await taskService.deleteTask(req.userId, req.params.id);
    res.status(200).json({ success: true, message: 'Task deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function addAttachment(req, res, next) {
  try {
    const task = await taskService.addAttachment(req.userId, req.params.id, req.file);
    res.status(201).json({ success: true, task });
  } catch (err) {
    next(err);
  }
}

export async function removeAttachment(req, res, next) {
  try {
    const task = await taskService.removeAttachment(
      req.userId,
      req.params.id,
      req.params.attachmentId,
    );
    res.status(200).json({ success: true, task });
  } catch (err) {
    next(err);
  }
}
