/**
 * validateMiddleware.js – Runs express-validator checks and forwards
 * structured 422 validation errors to the central errorHandler.
 */
import { validationResult } from 'express-validator';
import { AppError } from '../utils/appError.js';

export function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array({ onlyFirstError: true }).map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));

  return next(new AppError(errors[0]?.message || 'Validation failed', 422, errors));
}
