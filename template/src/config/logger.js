import winston from 'winston';
import { env } from './env.js';

const { combine, timestamp, colorize, printf, json, errors } = winston.format;

/**
 * Custom console format for development: shows level, timestamp, and message in a readable way.
 */
const devFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ level, message, timestamp, stack }) => {
    return `${timestamp} [${level}]: ${stack || message}`;
  })
);

/**
 * JSON format for production: machine-readable, structured log entries.
 */
const prodFormat = combine(
  timestamp(),
  errors({ stack: true }),
  json()
);

/**
 * @type {winston.Logger}
 * Pre-configured Winston logger instance. Use this as the single logger
 * throughout the application instead of console.log.
 *
 * Log levels (low → high): error, warn, info, http, debug
 *
 * @example
 * import { logger } from '../config/logger.js';
 * logger.info('Server started');
 * logger.http('GET /api/v1/health 200');
 * logger.error('Something went wrong', { error });
 */
export const logger = winston.createLogger({
  // http level sits between info and debug — perfect for Morgan HTTP logs
  levels: { error: 0, warn: 1, info: 2, http: 3, debug: 4 },
  level: env.NODE_ENV === 'production' ? 'warn' : 'debug',
  format: env.NODE_ENV === 'production' ? prodFormat : devFormat,
  transports: [
    new winston.transports.Console(),
    // In production, you can add file transports:
    // new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    // new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});
