import express from 'express';
import {
  register,
  login,
  logout,
  refresh,
  forgotPassword,
  resetPassword,
  sendEmailOtp,
  verifyEmailOtp,
  getMe,
  changePassword,
} from '../controllers/auth.controller.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { authenticate } from '../middleware/auth.middleware.js';
import {
  authLimiter,
  passwordResetLimiter,
  otpSendLimiter,
  otpVerifyLimiter,
} from '../middleware/rateLimiter.js';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  sendOtpSchema,
  verifyOtpSchema,
} from '../validators/auth.validator.js';

const router = express.Router();

router.post('/register', authLimiter, validateRequest(registerSchema), register);
router.post('/login', authLimiter, validateRequest(loginSchema), login);
router.post('/logout', logout);
router.post('/refresh', refresh);
router.post('/forgot-password', passwordResetLimiter, validateRequest(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', passwordResetLimiter, validateRequest(resetPasswordSchema), resetPassword);
router.post('/otp/send', otpSendLimiter, validateRequest(sendOtpSchema), sendEmailOtp);
router.post('/otp/verify', otpVerifyLimiter, validateRequest(verifyOtpSchema), verifyEmailOtp);
router.get('/me', authenticate, getMe);
router.post('/change-password', authenticate, changePassword);

export default router;
