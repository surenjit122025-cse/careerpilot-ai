import rateLimit from 'express-rate-limit';

/**
 * Global API rate limiter:
 * Limits rapid consecutive requests across all endpoints
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'test' ? 5000 : 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
    errorCode: 'RATE_LIMIT_EXCEEDED',
  },
});

/**
 * Strict authentication rate limiter:
 * Protects login, registration, and password recovery against brute-force attacks
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'test' ? 1000 : 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
    errorCode: 'RATE_LIMIT_EXCEEDED',
  },
});

/**
 * Test rate limiter for automated testing of 429 status response
 */
export const testLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 2, // Allow only 2 requests before triggering 429
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Rate limit exceeded for test endpoint.',
    errorCode: 'TOO_MANY_REQUESTS',
  },
});
