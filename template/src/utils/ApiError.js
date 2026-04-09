/**
 * @class ApiError
 * @extends Error
 *
 * A custom error class for operational API errors.
 * Distinguish between programmer errors (bugs) and operational errors (expected failures like
 * 404 Not Found or 400 Bad Request) to handle them appropriately in the global error handler.
 *
 * @example
 * // In a controller or service:
 * throw new ApiError(404, 'User not found');
 * throw new ApiError(400, 'Invalid input', [{ field: 'email', message: 'Invalid email' }]);
 */
export class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code for the error.
   * @param {string} message - Human-readable error message.
   * @param {Array} [errors=[]] - Optional array of validation or field-level error details.
   * @param {string} [stack=''] - Optional stack trace override.
   */
  constructor(statusCode, message, errors = [], stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.message = message;
    this.success = false;
    this.errors = errors;
    this.isOperational = true; // Used by global error handler to distinguish this from unexpected bugs

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}
