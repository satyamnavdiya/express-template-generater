import rateLimit from 'express-rate-limit';

/**
 * Default API rate limiter.
 * Limits each IP to 100 requests per 15 minutes.
 * Apply this globally in app.js or selectively on sensitive routes.
 *
 * @type {import('express-rate-limit').RateLimitRequestHandler}
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,   // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false,     // Disable the `X-RateLimit-*` headers
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.',
  },
});

/**
 * Stricter rate limiter for sensitive auth endpoints (e.g., login, register).
 * Limits each IP to 10 requests per 15 minutes.
 *
 * @type {import('express-rate-limit').RateLimitRequestHandler}
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many auth attempts from this IP, please try again after 15 minutes.',
  },
});
