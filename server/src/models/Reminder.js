/**
 * Reminder.js – Mongoose schema for the Reminders collection.
 *
 * Fields: userId, taskId, remindAt, channels[], sent, sentAt, isDefault, cancelled
 */
import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: true,
      index: true,
    },
    remindAt: {
      type: Date,
      required: [true, 'Reminder date and time is required'],
    },
    channels: {
      type: [String],
      enum: ['browser', 'email'],
      default: ['browser', 'email'],
    },
    sent: {
      type: Boolean,
      default: false,
    },
    sentAt: {
      type: Date,
      default: null,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    cancelled: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

reminderSchema.index({ remindAt: 1, sent: 1 });
reminderSchema.index({ userId: 1, taskId: 1, isDefault: 1 });

const Reminder = mongoose.model('Reminder', reminderSchema);
export default Reminder;
