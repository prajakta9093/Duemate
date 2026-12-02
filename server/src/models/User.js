/**
 * User.js – Mongoose schema for the Users collection.
 *
 * Fields:
 *   name, email, passwordHash, avatar, theme,
 *   preferences { emailNotifications, browserNotifications, timezone, defaultReminderOffsetDays },
 *   resetToken (hashed), resetExpires
 */
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const preferencesSchema = new mongoose.Schema(
  {
    emailNotifications: {
      type: Boolean,
      default: true,
    },
    browserNotifications: {
      type: Boolean,
      default: true,
    },
    timezone: {
      type: String,
      default: 'UTC',
      trim: true,
      maxlength: 64,
    },
    defaultReminderOffsetDays: {
      type: Number,
      default: 4,
      min: 0,
      max: 90,
    },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name must be at most 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },
    avatar: {
      type: String,
      default: '',
      trim: true,
    },
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'dark',
    },
    preferences: {
      type: preferencesSchema,
      default: () => ({}),
    },
    resetToken: {
      type: String,
      select: false,
    },
    resetExpires: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  },
);

/** Compare plaintext password against stored bcrypt hash */
userSchema.methods.comparePassword = function comparePassword(plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

/** Return safe user object without sensitive fields */
userSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id,
    _id: this._id,
    name: this.name,
    email: this.email,
    avatar: this.avatar,
    theme: this.theme,
    preferences: {
      emailNotifications: this.preferences?.emailNotifications ?? true,
      browserNotifications: this.preferences?.browserNotifications ?? true,
      timezone: this.preferences?.timezone ?? 'UTC',
      defaultReminderOffsetDays: this.preferences?.defaultReminderOffsetDays ?? 4,
    },
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const User = mongoose.model('User', userSchema);
export default User;
