import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { apiLimiter } from './middlewares/rateLimiter.js';
import { errorHandler } from './middlewares/error.middleware.js';
import v1Router from './routes/v1/index.js';

const app = express();

// ─── Security Middleware ───────────────────────────────────────────────────────

/**
 * Helmet sets various HTTP response headers to protect against well-known vulnerabilities.
 */
app.use(helmet());

/**
 * CORS: Allow requests from origins defined in the ALLOWED_ORIGINS env variable.
 */
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g., mobile apps, curl, Postman)
      if (!origin) return callback(null, true);
      if (env.ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      callback(new Error(`CORS policy: Origin "${origin}" is not allowed.`));
    },
    credentials: true,
  })
);

// ─── Body Parsing ──────────────────────────────────────────────────────────────

app.use(express.json({ limit: '10kb' }));       // Parse JSON bodies, limit payload size
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// ─── Rate Limiting ─────────────────────────────────────────────────────────────

/**
 * Apply global rate limiting to all /api/* routes.
 */
app.use('/api', apiLimiter);

// ─── HTTP Request Logger (Morgan → Winston) ───────────────────────────────────

/**
 * Morgan logs every HTTP request. We pipe its output through the Winston logger
 * so all logs (HTTP + app) share the same format and destination.
 *
 * In development: uses 'dev' format → colourised one-liner per request.
 * In production:  uses 'combined' format → Apache-style structured log.
 *
 * Example dev output:
 *   GET /api/v1/health 200 4.231 ms - 89
 */
const morganStream = {
  write: (message) => logger.http(message.trim()),
};

app.use(
  morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev', {
    stream: morganStream,
    // Skip logging health checks in production to reduce noise
    skip: (req) => env.NODE_ENV === 'production' && req.url === '/api/v1/health',
  })
);

// ─── API Routes ────────────────────────────────────────────────────────────────

app.use('/api/v1', v1Router);

// ─── 404 Handler ──────────────────────────────────────────────────────────────

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
// NOTE: Must be the LAST middleware registered.

app.use(errorHandler);

export default app;
