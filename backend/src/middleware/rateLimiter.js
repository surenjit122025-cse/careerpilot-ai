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
 * Dedicated password recovery rate limiter:
 * Prevents email flooding and reset token brute-force attempts
 */
export const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'test' ? 1000 : 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many password reset requests. Please wait 15 minutes before trying again.',
    errorCode: 'RATE_LIMIT_EXCEEDED',
  },
});

/**
 * Dedicated OTP send rate limiter:
 * Prevents OTP email flooding
 */
export const otpSendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 1000 : 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many verification code requests. Please wait 15 minutes before trying again.',
    errorCode: 'RATE_LIMIT_EXCEEDED',
  },
});

/**
 * Dedicated OTP verification rate limiter:
 * Guards against automated OTP guessing across endpoints
 */
export const otpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 1000 : 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many OTP verification attempts. Please wait 15 minutes before trying again.',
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
