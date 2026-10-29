import Joi from 'joi';

export const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).required()
    .messages({'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'}),
  fullName: Joi.string().min(2).required(),
  role: Joi.string().valid('student', 'recruiter').required(),
  educationLevel: Joi.string().when('role', { is: 'student', then: Joi.required() }),
  companyName: Joi.string().when('role', { is: 'recruiter', then: Joi.required() })
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});
