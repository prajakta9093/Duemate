/**
 * authMiddleware.js – Verifies JWT from httpOnly cookie and attaches req.user.
 */
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/appError.js';

export async function protect(req, _res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return next(new AppError('Authentication required. Please sign in.', 401));
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (!decoded?.userId) {
      return next(new AppError('Invalid authentication token.', 401));
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      return next(new AppError('Account no longer exists.', 401));
    }

    req.user = user;
    req.userId = user._id;
    return next();
  } catch (err) {
    return next(err);
  }
}
