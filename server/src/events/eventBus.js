/**
 * eventBus.js – Domain event bus built on Node's EventEmitter.
 *
 * Controllers call service functions; services emit events here.
 * Listeners in src/events/listeners/ subscribe and handle side-effects
 * (activity logs, reminders, notifications, Google sync) without coupling
 * the core domain logic to those concerns.
 *
 * Supported events (emitted progressively across phases):
 *
 *   Task events:
 *     task.created          { task }
 *     task.updated          { task, changes }
 *     task.deadlineChanged  { task, oldDeadline, newDeadline }
 *     task.statusChanged    { task, oldStatus, newStatus }
 *     task.completed        { task }
 *     task.deleted          { taskId, userId, attachments, googleEventId }
 *
 *   Comment events:
 *     comment.added         { comment, task }
 *     comment.edited        { comment }
 *     comment.deleted       { commentId, taskId }
 *
 *   Note events:
 *     note.linked           { note, task }
 *     note.unlinked         { note, task }
 *
 *   Calendar event events:
 *     event.created         { event }
 *     event.updated         { event, changes }
 *     event.deleted         { eventId, userId, googleEventId }
 *
 *   Reminder events:
 *     reminder.due          { reminder, task, user }
 *     task.overdue          { task, user }
 */
import EventEmitter from 'events';

class DomainEventBus extends EventEmitter {}

// Increase default listener limit for a busy bus
const eventBus = new DomainEventBus();
eventBus.setMaxListeners(50);

export default eventBus;
