import Joi from 'joi';

export const createJobSchema = Joi.object({
  title: Joi.string().trim().min(2).max(160).required().messages({
    'string.min': 'Job title must be at least 2 characters',
    'any.required': 'Job title is required',
  }),
  company_name: Joi.string().trim().min(1).max(160).allow('', null),
  career_role_title: Joi.string().trim().max(160).allow('', null),
  location: Joi.string().trim().max(200).allow('', null),
  work_mode: Joi.string().valid('Remote', 'Hybrid', 'On-site', 'Onsite', 'Flexible').allow('', null),
  experience_level: Joi.string().max(60).allow('', null),
  min_experience_years: Joi.number().min(0).max(50),
  salary_min: Joi.number().min(0).max(1000000000),
  salary_max: Joi.number().min(0).max(1000000000),
  salary_currency: Joi.string().max(10).allow('', null),
  description: Joi.string().max(15000).allow('', null),
  responsibilities: Joi.array().items(Joi.string().max(1000)),
  requirements: Joi.array().items(Joi.string().max(1000)),
}).unknown(true);

export const createApplicationSchema = Joi.object({
  job_id: Joi.string().max(120).allow('', null),
  company_name: Joi.string().trim().min(1).max(160).required().messages({
    'any.required': 'Company name is required',
  }),
  role_title: Joi.string().trim().min(1).max(160).required().messages({
    'any.required': 'Role title is required',
  }),
  status: Joi.string()
    .valid('SAVED', 'APPLIED', 'ASSESSMENT', 'INTERVIEW', 'REJECTED', 'OFFER')
    .default('APPLIED'),
  location: Joi.string().max(200).allow('', null),
  salary_range: Joi.string().max(120).allow('', null),
  notes: Joi.string().max(10000).allow('', null),
  job_url: Joi.string().max(1000).allow('', null),
}).unknown(true);

export const updateApplicationSchema = Joi.object({
  status: Joi.string().valid('SAVED', 'APPLIED', 'ASSESSMENT', 'INTERVIEW', 'REJECTED', 'OFFER'),
  notes: Joi.string().max(10000).allow('', null),
  salary_range: Joi.string().max(120).allow('', null),
  location: Joi.string().max(200).allow('', null),
  interview_date: Joi.string().max(80).allow('', null),
  deadline: Joi.string().max(80).allow('', null),
}).unknown(true);

export const startAssessmentSchema = Joi.object({
  skill_id: Joi.string().max(120).allow('', null),
  skill_name: Joi.string().trim().max(120).allow('', null),
  initial_difficulty: Joi.string().valid('Easy', 'Medium', 'Hard').allow('', null),
})
  .or('skill_id', 'skill_name')
  .unknown(true)
  .messages({
    'object.missing': 'Either skill_id or skill_name must be provided',
  });

export const assessmentSessionSchema = Joi.object({
  assessment_id: Joi.string().trim().required().messages({
    'any.required': 'assessment_id is required',
  }),
}).unknown(true);

export const submitAssessmentAnswerSchema = Joi.object({
  assessment_id: Joi.string().trim().required().messages({
    'any.required': 'assessment_id is required',
  }),
  question_id: Joi.string().trim().required().messages({
    'any.required': 'question_id is required',
  }),
  user_answer: Joi.alternatives().try(Joi.string().allow(''), Joi.number(), Joi.array(), Joi.boolean()),
  answer: Joi.alternatives().try(Joi.string().allow(''), Joi.number(), Joi.array(), Joi.boolean()),
  time_spent_seconds: Joi.number().min(0).max(7200),
}).unknown(true);

export const startInterviewSchema = Joi.object({
  role_title: Joi.string().trim().max(160).allow('', null),
  interview_type: Joi.string().max(80).allow('', null),
  difficulty: Joi.string().max(40).allow('', null),
  question_count: Joi.number().integer().min(1).max(20),
}).unknown(true);

export const submitInterviewAnswerSchema = Joi.object({
  question_index: Joi.number().integer().min(0).max(50).required().messages({
    'any.required': 'question_index is required',
  }),
  answer: Joi.string().trim().min(1).max(20000).required().messages({
    'any.required': 'Interview answer text is required',
  }),
  duration_seconds: Joi.number().min(0).max(7200).default(0),
}).unknown(true);

export const reviewCodeSchema = Joi.object({
  question: Joi.string().max(5000).allow('', null),
  code: Joi.string().trim().min(10).max(30000).required().messages({
    'string.min': 'Please write at least 10 characters of code before requesting a review.',
    'any.required': 'Code content is required',
  }),
  language: Joi.string().max(40).default('JavaScript'),
}).unknown(true);

export const assistantMessageSchema = Joi.object({
  message: Joi.string().trim().min(1).max(10000).required().messages({
    'any.required': 'Message content is required',
  }),
}).unknown(true);

const skillItemSchema = Joi.alternatives().try(
  Joi.string().max(120),
  Joi.object({
    skill_name: Joi.string().max(120),
    name: Joi.string().max(120),
  }).unknown(true)
);

export const tailorApplicationSchema = Joi.object({
  job_id: Joi.string().max(120).allow('', null),
  company_name: Joi.string().max(160).allow('', null),
  role_title: Joi.string().max(160).allow('', null),
  tone: Joi.string().max(40).allow('', null),
  resume_id: Joi.string().max(120).allow('', null),
  matching_skills: Joi.array().items(skillItemSchema),
  missing_skills: Joi.array().items(skillItemSchema),
}).unknown(true);

export const jobPrepSchema = Joi.object({
  job_id: Joi.string().max(120).allow('', null),
  company_name: Joi.string().max(160).allow('', null),
  role_title: Joi.string().max(160).allow('', null),
  experience_level: Joi.string().max(60).allow('', null),
  matching_skills: Joi.array().items(skillItemSchema),
  missing_skills: Joi.array().items(skillItemSchema),
}).unknown(true);
