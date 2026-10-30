import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/response.js';

/**
 * GET /api/profile
 * Retrieves the authenticated student's profile along with associated skills.
 */
export const getProfile = async (req, res, next) => {
  try {
    const profileRes = await query(
      `SELECT sp.*, u.email, u.role
       FROM student_profiles sp
       JOIN users u ON sp.user_id = u.id
       WHERE sp.user_id = $1`,
      [req.user.id]
    );

    if (profileRes.rows.length === 0) {
      return sendError(res, 'Student profile not found.', 'NOT_FOUND', 404);
    }

    const profile = profileRes.rows[0];

    // Fetch joined skills
    const skillsRes = await query(
      `SELECT ss.id, ss.skill_id AS "skillId", s.name, s.category, ss.proficiency_level AS "proficiencyLevel", ss.verified, ss.created_at AS "createdAt"
       FROM student_skills ss
       JOIN skills s ON ss.skill_id = s.id
       WHERE ss.student_profile_id = $1
       ORDER BY ss.created_at DESC`,
      [profile.id]
    );

    profile.skills = skillsRes.rows || [];

    // Parse JSON fields if returned as string
    ['interested_domains', 'preferred_roles', 'preferred_locations'].forEach((field) => {
      if (typeof profile[field] === 'string') {
        try {
          profile[field] = JSON.parse(profile[field]);
        } catch {
          profile[field] = [];
        }
      }
    });

    return sendSuccess(res, 'Student profile retrieved successfully.', profile);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/profile
 * Updates the authenticated student's profile details.
 */
export const updateProfile = async (req, res, next) => {
  try {
    const fields = req.body;
    const allowedMapping = {
      fullName: 'full_name',
      full_name: 'full_name',
      headline: 'headline',
      bio: 'bio',
      educationLevel: 'education_level',
      education_level: 'education_level',
      college: 'college',
      degree: 'degree',
      branch: 'branch',
      graduationYear: 'graduation_year',
      graduation_year: 'graduation_year',
      location: 'location',
      currentYear: 'current_year',
      current_year: 'current_year',
      experienceLevel: 'experience_level',
      experience_level: 'experience_level',
      interestedDomains: 'interested_domains',
      interested_domains: 'interested_domains',
      preferredRoles: 'preferred_roles',
      preferred_roles: 'preferred_roles',
      preferredLocations: 'preferred_locations',
      preferred_locations: 'preferred_locations',
      workPreference: 'work_preference',
      work_preference: 'work_preference',
      onboardingCompleted: 'onboarding_completed',
      onboarding_completed: 'onboarding_completed',
      targetCareerId: 'target_career_id',
      target_career_id: 'target_career_id',
      targetCareer: 'target_career',
      target_career: 'target_career',
    };

    const updatePairs = [];
    const values = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(fields)) {
      const dbCol = allowedMapping[key];
      if (dbCol && value !== undefined) {
        // Prevent duplicate mapping if both camel and snake provided
        if (updatePairs.some((p) => p.startsWith(`${dbCol} =`))) continue;

        let processedVal = value;
        if (['interested_domains', 'preferred_roles', 'preferred_locations'].includes(dbCol)) {
          processedVal = Array.isArray(value) ? JSON.stringify(value) : (value || '[]');
        }

        updatePairs.push(`${dbCol} = $${paramIndex}`);
        values.push(processedVal);
        paramIndex++;
      }
    }

    if (updatePairs.length === 0) {
      return sendError(res, 'No valid profile fields provided for update.', 'BAD_REQUEST', 400);
    }

    updatePairs.push('updated_at = CURRENT_TIMESTAMP');
    values.push(req.user.id);

    const updateSql = `
      UPDATE student_profiles
      SET ${updatePairs.join(', ')}
      WHERE user_id = $${paramIndex}
      RETURNING *
    `;

    const result = await query(updateSql, values);
    if (result.rows.length === 0) {
      return sendError(res, 'Student profile not found.', 'NOT_FOUND', 404);
    }

    const updatedProfile = result.rows[0];

    // Also attach current skills
    const skillsRes = await query(
      `SELECT ss.id, ss.skill_id AS "skillId", s.name, s.category, ss.proficiency_level AS "proficiencyLevel", ss.verified
       FROM student_skills ss
       JOIN skills s ON ss.skill_id = s.id
       WHERE ss.student_profile_id = $1
       ORDER BY ss.created_at DESC`,
      [updatedProfile.id]
    );
    updatedProfile.skills = skillsRes.rows || [];

    // Parse JSON fields
    ['interested_domains', 'preferred_roles', 'preferred_locations'].forEach((field) => {
      if (typeof updatedProfile[field] === 'string') {
        try {
          updatedProfile[field] = JSON.parse(updatedProfile[field]);
        } catch {
          updatedProfile[field] = [];
        }
      }
    });

    return sendSuccess(res, 'Profile updated successfully.', updatedProfile);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/profile/skills
 * Adds a skill with proficiency level to the student's profile.
 */
export const addSkill = async (req, res, next) => {
  try {
    const { skillId, proficiencyLevel } = req.body;

    const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [req.user.id]);
    if (profileRes.rows.length === 0) {
      return sendError(res, 'Student profile not found.', 'NOT_FOUND', 404);
    }
    const profileId = profileRes.rows[0].id;

    // Verify skill exists in canonical catalog
    const skillRes = await query('SELECT id, name, category FROM skills WHERE id = $1', [skillId]);
    if (skillRes.rows.length === 0) {
      return sendError(res, 'The selected skill does not exist in the taxonomy catalog.', 'INVALID_SKILL', 400);
    }
    const skill = skillRes.rows[0];

    // Check duplicate
    const existing = await query(
      'SELECT id FROM student_skills WHERE student_profile_id = $1 AND skill_id = $2',
      [profileId, skillId]
    );
    if (existing.rows && existing.rows.length > 0) {
      return sendError(res, `Skill "${skill.name}" is already in your profile.`, 'DUPLICATE_SKILL', 409);
    }

    const insertRes = await query(
      `INSERT INTO student_skills (student_profile_id, skill_id, proficiency_level)
       VALUES ($1, $2, $3)
       RETURNING id, student_profile_id, skill_id, proficiency_level, verified, created_at`,
      [profileId, skillId, proficiencyLevel]
    );

    const created = insertRes.rows[0];
    const skillData = {
      id: created.id,
      skillId: created.skill_id,
      name: skill.name,
      category: skill.category,
      proficiencyLevel: created.proficiency_level,
      verified: created.verified,
      createdAt: created.created_at,
    };

    return sendSuccess(res, `Skill "${skill.name}" added successfully.`, skillData, 201);
  } catch (error) {
    if (error.code === '23505') {
      return sendError(res, 'This skill has already been added to your profile.', 'DUPLICATE_SKILL', 409);
    }
    next(error);
  }
};

/**
 * PUT /api/profile/skills/:id
 * Updates proficiency level for a skill already in the student's profile.
 */
export const updateSkill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { proficiencyLevel } = req.body;

    const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [req.user.id]);
    if (profileRes.rows.length === 0) {
      return sendError(res, 'Student profile not found.', 'NOT_FOUND', 404);
    }
    const profileId = profileRes.rows[0].id;

    const updateRes = await query(
      `UPDATE student_skills
       SET proficiency_level = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 AND student_profile_id = $3
       RETURNING id, student_profile_id, skill_id, proficiency_level, updated_at`,
      [proficiencyLevel, id, profileId]
    );

    if (updateRes.rows.length === 0) {
      return sendError(res, 'Skill entry not found in your profile.', 'NOT_FOUND', 404);
    }

    const updated = updateRes.rows[0];

    // Fetch skill name & category
    const skillRes = await query('SELECT name, category FROM skills WHERE id = $1', [updated.skill_id]);
    const skillInfo = skillRes.rows[0] || {};

    return sendSuccess(res, 'Skill proficiency updated successfully.', {
      id: updated.id,
      skillId: updated.skill_id,
      name: skillInfo.name,
      category: skillInfo.category,
      proficiencyLevel: updated.proficiency_level,
      updatedAt: updated.updated_at,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/profile/skills/:id
 * Removes a skill from the student's profile.
 */
export const deleteSkill = async (req, res, next) => {
  try {
    const { id } = req.params;

    const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [req.user.id]);
    if (profileRes.rows.length === 0) {
      return sendError(res, 'Student profile not found.', 'NOT_FOUND', 404);
    }
    const profileId = profileRes.rows[0].id;

    const deleteRes = await query(
      `DELETE FROM student_skills
       WHERE id = $1 AND student_profile_id = $2
       RETURNING id, skill_id`,
      [id, profileId]
    );

    if (deleteRes.rows.length === 0) {
      return sendError(res, 'Skill entry not found in your profile.', 'NOT_FOUND', 404);
    }

    return sendSuccess(res, 'Skill removed from your profile successfully.', { id });
  } catch (error) {
    next(error);
  }
};
