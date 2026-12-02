/**
 * appError.js – Operational HTTP error class caught by central errorHandler.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.status = statusCode;
    if (errors) {
      this.errors = errors;
      this.isValidationError = true;
    }
    Error.captureStackTrace(this, this.constructor);
  }
}
