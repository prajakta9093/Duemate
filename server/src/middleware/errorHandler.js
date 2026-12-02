/**
 * errorHandler.js – Central Express error-handling middleware.
 *
 * All errors thrown or passed to next(err) land here.
 * Produces a consistent JSON envelope:
 *   { success: false, message: "...", errors: [...], stack: "..." (dev only) }
 *
 * Usage: app.use(errorHandler) AFTER all routes.
 */
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid ${err.path || 'ID'}` });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${field}`,
      errors: [{ field, message: `${field} already exists` }],
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expired' });
  }

  // Express-validator errors forwarded as { status, errors }
  if (err.isValidationError) {
    return res
      .status(err.status || 422)
      .json({ success: false, message: err.message, errors: err.errors });
  }

  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error';

  logger.error(`[${req.method}] ${req.path} → ${status}: ${message}`);

  res.status(status).json({
    success: false,
    message,
    // Only expose stack trace in development
    ...(env.isDev() && { stack: err.stack }),
  });
}
