import { ApiError } from '../utils/ApiError.js';
import { logger } from '../config/logger.js';
import { env } from '../config/env.js';

/**
 * Global Express error handling middleware.
 * Must be registered LAST in app.js (after all routes).
 *
 * Handles:
 * - Custom `ApiError` instances (operational errors).
 * - Mongoose `CastError` (invalid ObjectId).
 * - Mongoose duplicate key errors (code 11000).
 * - Mongoose `ValidationError`.
 * - Zod `ZodError` passed from the validate middleware.
 * - Any other unhandled errors (treated as 500 Internal Server Error).
 *
 * @param {Error} err
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export const errorHandler = (err, req, res, next) => {
  let error = err;

  // If this is not already a known ApiError, try to normalize it
  if (!(error instanceof ApiError)) {
    let statusCode = 500;
    let message = 'Internal Server Error';
    let errors = [];

    // Mongoose: Invalid ObjectId
    if (error.name === 'CastError') {
      statusCode = 400;
      message = `Invalid ${error.path}: ${error.value}`;
    }
    // Mongoose: Duplicate field value
    else if (error.code === 11000) {
      statusCode = 409;
      const field = Object.keys(error.keyValue || {})[0];
      message = `Duplicate value for field: "${field}". Please use a different value.`;
    }
    // Mongoose: Validation errors
    else if (error.name === 'ValidationError') {
      statusCode = 422;
      message = 'Validation failed';
      errors = Object.values(error.errors).map((e) => ({
        field: e.path,
        message: e.message,
      }));
    }

    error = new ApiError(statusCode, message, errors, err.stack);
  }

  // Log non-operational errors (bugs) with full stack for debugging
  if (!error.isOperational) {
    logger.error('Non-operational error:', { message: error.message, stack: error.stack });
  }

  const response = {
    success: false,
    message: error.message,
    ...(error.errors?.length > 0 && { errors: error.errors }),
    // Only expose stack trace in development
    ...(env.NODE_ENV === 'development' && { stack: error.stack }),
  };

  res.status(error.statusCode || 500).json(response);
};
