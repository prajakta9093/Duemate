/**
 * authService.js – Authentication, profile, preferences, and password reset business logic.
 */
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/appError.js';
import { storageService } from './storageService.js';
import { emailService } from './emailService.js';

const BCRYPT_ROUNDS = env.NODE_ENV === 'test' ? 4 : 12;

function signAuthToken(userId) {
  return jwt.sign({ userId: String(userId) }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

function hashResetToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

/**
 * Register a new user account.
 */
export async function register({ name, email, password, timezone, theme }) {
  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409, [
      { field: 'email', message: 'Email is already registered' },
    ]);
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    theme: theme === 'light' || theme === 'dark' ? theme : 'dark',
    preferences: {
      timezone: timezone || 'UTC',
    },
  });

  const token = signAuthToken(user._id);
  return { user: user.toPublicJSON(), token };
}

/**
 * Authenticate an existing user by email and password.
 */
export async function login({ email, password }) {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signAuthToken(user._id);
  return { user: user.toPublicJSON(), token };
}

/**
 * Fetch the authenticated user's public profile.
 */
export async function getProfile(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  return user.toPublicJSON();
}

/**
 * Update user profile fields (name, theme, preferences).
 */
export async function updateProfile(userId, { name, theme, preferences }) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if (typeof name === 'string' && name.trim()) {
    user.name = name.trim();
  }

  if (theme === 'light' || theme === 'dark') {
    user.theme = theme;
  }

  if (preferences && typeof preferences === 'object') {
    if (typeof preferences.emailNotifications === 'boolean') {
      user.preferences.emailNotifications = preferences.emailNotifications;
    }
    if (typeof preferences.browserNotifications === 'boolean') {
      user.preferences.browserNotifications = preferences.browserNotifications;
    }
    if (typeof preferences.timezone === 'string' && preferences.timezone.trim()) {
      user.preferences.timezone = preferences.timezone.trim();
    }
    if (preferences.defaultReminderOffsetDays !== undefined) {
      user.preferences.defaultReminderOffsetDays = Number(preferences.defaultReminderOffsetDays);
    }
  }

  await user.save();
  return user.toPublicJSON();
}

/**
 * Upload a new avatar image and clean up any previous local avatar.
 */
export async function updateAvatar(userId, file) {
  if (!file) {
    throw new AppError('Please select an image file to upload.', 400);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const saved = await storageService.save(file, 'avatars');
  const previousAvatar = user.avatar;

  user.avatar = saved.url;
  await user.save();

  if (previousAvatar) {
    await storageService.delete(previousAvatar);
  }

  return user.toPublicJSON();
}

/**
 * Remove the user's current avatar image.
 */
export async function removeAvatar(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const previousAvatar = user.avatar;
  user.avatar = '';
  await user.save();

  if (previousAvatar) {
    await storageService.delete(previousAvatar);
  }

  return user.toPublicJSON();
}

/**
 * Change password while authenticated (requires currentPassword).
 */
export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const matches = await user.comparePassword(currentPassword);
  if (!matches) {
    throw new AppError('Current password is incorrect.', 400, [
      { field: 'currentPassword', message: 'Current password is incorrect' },
    ]);
  }

  user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await user.save();
}

/**
 * Generate a 1-hour hashed reset token and send reset email if the user exists.
 */
export async function forgotPassword(email) {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    return;
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  user.resetToken = hashResetToken(rawToken);
  user.resetExpires = new Date(Date.now() + env.RESET_TOKEN_EXPIRES_MS);
  await user.save();

  const resetUrl = `${env.CLIENT_URL}/reset-password/${rawToken}`;

  try {
    await emailService.sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl,
    });
  } catch (err) {
    // Clear token if email transport fails so user can retry cleanly
    user.resetToken = undefined;
    user.resetExpires = undefined;
    await user.save();
    throw new AppError(`Could not send password reset email: ${err.message}`, 500);
  }
}

/**
 * Verify reset token (hashed + unexpired) and update user password.
 */
export async function resetPassword({ token, password }) {
  const hashedToken = hashResetToken(token);
  const user = await User.findOne({
    resetToken: hashedToken,
    resetExpires: { $gt: new Date() },
  }).select('+resetToken +resetExpires +passwordHash');

  if (!user) {
    throw new AppError('Password reset link is invalid or has expired.', 400);
  }

  user.passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  user.resetToken = undefined;
  user.resetExpires = undefined;
  await user.save();
}

export const authService = {
  register,
  login,
  getProfile,
  updateProfile,
  updateAvatar,
  removeAvatar,
  changePassword,
  forgotPassword,
  resetPassword,
};

export default authService;
