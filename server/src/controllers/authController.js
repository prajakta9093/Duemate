/**
 * authController.js – HTTP handlers for authentication and account management.
 * Delegates all business logic to authService and manages httpOnly JWT cookies.
 */
import { env } from '../config/env.js';
import { authService } from '../services/authService.js';

const COOKIE_NAME = 'token';

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd(),
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  };
}

function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, getCookieOptions());
}

function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd(),
    path: '/',
  });
}

export async function register(req, res, next) {
  try {
    const { name, email, password, timezone, theme } = req.body;
    const { user, token } = await authService.register({
      name,
      email,
      password,
      timezone,
      theme,
    });
    setAuthCookie(res, token);
    res.status(201).json({ success: true, user });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.login({ email, password });
    setAuthCookie(res, token);
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
}

export async function logout(_req, res) {
  clearAuthCookie(res);
  res.status(200).json({ success: true, message: 'Signed out successfully.' });
}

export async function getMe(req, res, next) {
  try {
    const user = await authService.getProfile(req.userId);
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { name, theme, preferences } = req.body;
    const user = await authService.updateProfile(req.userId, {
      name,
      theme,
      preferences,
    });
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
}

export async function uploadAvatar(req, res, next) {
  try {
    const user = await authService.updateAvatar(req.userId, req.file);
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
}

export async function deleteAvatar(req, res, next) {
  try {
    const user = await authService.removeAvatar(req.userId);
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    await authService.changePassword(req.userId, {
      currentPassword,
      newPassword,
    });
    res.status(200).json({ success: true, message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    await authService.forgotPassword(req.body.email);
    res.status(200).json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    await authService.resetPassword({ token, password });
    clearAuthCookie(res);
    res.status(200).json({
      success: true,
      message: 'Your password has been reset. Please sign in with your new password.',
    });
  } catch (err) {
    next(err);
  }
}
