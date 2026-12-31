import Joi from 'joi';

export const updateProfileSchema = Joi.object({
  fullName: Joi.string().min(2).max(100).trim(),
  full_name: Joi.string().min(2).max(100).trim(),
  headline: Joi.string().max(255).allow('', null),
  bio: Joi.string().max(2000).allow('', null),
  avatarUrl: Joi.string().max(512).allow('', null),
  avatar_url: Joi.string().max(512).allow('', null),
  educationLevel: Joi.string().max(100).allow('', null),
  education_level: Joi.string().max(100).allow('', null),
  college: Joi.string().max(255).allow('', null),
  degree: Joi.string().max(100).allow('', null),
  branch: Joi.string().max(100).allow('', null),
  graduationYear: Joi.number().integer().min(1970).max(2100).allow(null),
  graduation_year: Joi.number().integer().min(1970).max(2100).allow(null),
  location: Joi.string().max(255).allow('', null),
  currentYear: Joi.string().max(50).allow('', null),
  current_year: Joi.string().max(50).allow('', null),
  experienceLevel: Joi.string().max(50).allow('', null),
  experience_level: Joi.string().max(50).allow('', null),
  interestedDomains: Joi.array().items(Joi.string()).allow(null),
  interested_domains: Joi.array().items(Joi.string()).allow(null),
  preferredRoles: Joi.array().items(Joi.string()).allow(null),
  preferred_roles: Joi.array().items(Joi.string()).allow(null),
  preferredLocations: Joi.array().items(Joi.string()).allow(null),
  preferred_locations: Joi.array().items(Joi.string()).allow(null),
  workPreference: Joi.string().valid('Remote', 'Hybrid', 'On-site', 'Flexible', '').allow(null),
  work_preference: Joi.string().valid('Remote', 'Hybrid', 'On-site', 'Flexible', '').allow(null),
  onboardingCompleted: Joi.boolean(),
  onboarding_completed: Joi.boolean(),
  targetCareerId: Joi.string().uuid().allow(null, ''),
  target_career_id: Joi.string().uuid().allow(null, '')
}).min(1);

export const addSkillSchema = Joi.object({
  skillId: Joi.string().uuid().required(),
  proficiencyLevel: Joi.string().valid('Beginner', 'Intermediate', 'Advanced', 'Expert').required(),
});

export const updateSkillSchema = Joi.object({
  proficiencyLevel: Joi.string().valid('Beginner', 'Intermediate', 'Advanced', 'Expert').required(),
});
