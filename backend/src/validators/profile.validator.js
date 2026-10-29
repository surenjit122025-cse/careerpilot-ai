import Joi from 'joi';

export const updateProfileSchema = Joi.object({
  fullName: Joi.string().min(2),
  location: Joi.string(),
  educationLevel: Joi.string(),
  college: Joi.string(),
  degree: Joi.string(),
  branch: Joi.string(),
  graduationYear: Joi.number().integer().min(1900).max(2100),
  currentYear: Joi.string(),
  experienceLevel: Joi.string(),
  interestedDomains: Joi.array().items(Joi.string()),
  preferredRoles: Joi.array().items(Joi.string()),
  preferredLocations: Joi.array().items(Joi.string()),
  workPreference: Joi.string(),
  onboardingCompleted: Joi.boolean()
});

export const addSkillSchema = Joi.object({
  skillId: Joi.string().uuid().required(),
  proficiencyLevel: Joi.string().valid('Beginner', 'Intermediate', 'Advanced', 'Expert').required()
});

export const updateSkillSchema = Joi.object({
  proficiencyLevel: Joi.string().valid('Beginner', 'Intermediate', 'Advanced', 'Expert').required()
});
