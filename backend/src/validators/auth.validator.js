import Joi from 'joi';

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=[\]{}|;:,.<>])/;

export const registerSchema = Joi.object({
  email: Joi.string().email().lowercase().trim().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required',
  }),
  password: Joi.string()
    .min(8)
    .max(72)
    .pattern(passwordPattern)
    .required()
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'string.pattern.base':
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
      'any.required': 'Password is required',
    }),
  fullName: Joi.string().min(2).max(100).trim().required().messages({
    'string.min': 'Full name must be at least 2 characters',
    'any.required': 'Full name is required',
  }),
  role: Joi.string()
    .valid('STUDENT', 'RECRUITER', 'student', 'recruiter')
    .default('STUDENT')
    .insensitive()
    .messages({
      'any.only': "Role must be 'STUDENT' or 'RECRUITER'",
    }),
  educationLevel: Joi.string().allow('', null).optional(),
  companyName: Joi.string().allow('', null).optional(),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().lowercase().trim().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required',
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required',
  }),
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().lowercase().trim().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required',
  }),
});

export const resetPasswordSchema = Joi.object({
  token: Joi.string().trim().required().messages({
    'any.required': 'Reset token is required',
  }),
  newPassword: Joi.string()
    .min(8)
    .max(72)
    .pattern(passwordPattern)
    .required()
    .messages({
      'string.min': 'New password must be at least 8 characters long',
      'string.pattern.base':
        'New password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
      'any.required': 'New password is required',
    }),
});

export const sendOtpSchema = Joi.object({
  email: Joi.string().email().lowercase().trim().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required',
  }),
  purpose: Joi.string().valid('LOGIN', 'VERIFY_EMAIL').default('LOGIN').messages({
    'any.only': "OTP purpose must be 'LOGIN' or 'VERIFY_EMAIL'",
  }),
});

export const verifyOtpSchema = Joi.object({
  email: Joi.string().email().lowercase().trim().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required',
  }),
  otp: Joi.string()
    .trim()
    .pattern(/^\d{6}$/)
    .required()
    .messages({
      'string.pattern.base': 'OTP must be a valid 6-digit code',
      'any.required': 'Verification code is required',
    }),
  purpose: Joi.string().valid('LOGIN', 'VERIFY_EMAIL').default('LOGIN').messages({
    'any.only': "OTP purpose must be 'LOGIN' or 'VERIFY_EMAIL'",
  }),
});
