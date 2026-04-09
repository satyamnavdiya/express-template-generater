import { env } from './src/config/env.js';
import { connectDB } from './src/config/db.js';
import { logger } from './src/config/logger.js';
import app from './src/app.js';

/**
 * Application entry point.
 *
 * Responsibilities:
 * 1. Connect to MongoDB.
 * 2. Start the HTTP server only after a successful DB connection.
 * 3. Handle uncaught exceptions and unhandled promise rejections to
 *    prevent silent failures in production.
 */

// ─── Uncaught Exception Handler ───────────────────────────────────────────────
// Catches synchronous errors thrown outside of async contexts.
process.on('uncaughtException', (error) => {
  logger.error('UNCAUGHT EXCEPTION 🔥 — Shutting down...', { message: error.message, stack: error.stack });
  process.exit(1);
});

// ─── Boot Sequence ─────────────────────────────────────────────────────────────
const startServer = async () => {
  await connectDB();

  const server = app.listen(env.PORT, () => {
    logger.info(`🚀 Server running in ${env.NODE_ENV} mode on http://localhost:${env.PORT}`);
    logger.info(`📖 API v1 available at http://localhost:${env.PORT}/api/v1`);
    logger.info(`❤️  Health check: http://localhost:${env.PORT}/api/v1/health`);
  });

  // ─── Unhandled Promise Rejection Handler ────────────────────────────────────
  // Catches async errors not handled by a .catch() or try/catch.
  process.on('unhandledRejection', (reason, promise) => {
    logger.error('UNHANDLED REJECTION 🔥 — Shutting down...', { reason });
    // Gracefully close the server before exiting
    server.close(() => {
      process.exit(1);
    });
  });

  // ─── Graceful Shutdown (SIGTERM) ────────────────────────────────────────────
  // Handles signals from process managers like PM2 or Docker.
  process.on('SIGTERM', () => {
    logger.info('👋 SIGTERM received. Shutting down gracefully...');
    server.close(() => {
      logger.info('💤 Process terminated.');
    });
  });
};

startServer();
