import fs from 'fs';
import path from 'path';
import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/response.js';

function unlinkLocalAvatarIfExists(avatarUrl) {
  if (!avatarUrl || typeof avatarUrl !== 'string' || !avatarUrl.startsWith('/uploads/avatars/')) return;
  const filename = path.basename(avatarUrl);
  const fullPath = path.join(process.cwd(), 'uploads', 'avatars', filename);
  try {
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch {
    // Non-fatal cleanup
  }
}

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
      avatarUrl: 'avatar_url',
      avatar_url: 'avatar_url',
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
    };

    // If caller sent targetCareer name without targetCareerId, resolve its UUID from career_roles
    if (!fields.targetCareerId && !fields.target_career_id && (fields.targetCareer || fields.target_career)) {
      const requestedName = String(fields.targetCareer || fields.target_career).trim();
      const roleMatch = await query(
        `SELECT id FROM career_roles WHERE LOWER(title) = LOWER($1) OR LOWER(slug) = LOWER($1) LIMIT 1`,
        [requestedName]
      );
      if (roleMatch.rows?.[0]?.id) {
        fields.target_career_id = roleMatch.rows[0].id;
      }
    }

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

/**
 * POST /api/profile/avatar
 * Uploads or replaces the student's profile picture.
 */
export const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return sendError(res, 'No image file uploaded. Please select a JPG, PNG, or WebP photo.', 'BAD_REQUEST', 400);
    }

    const existingRes = await query(
      'SELECT id, avatar_url FROM student_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (existingRes.rows.length === 0) {
      unlinkLocalAvatarIfExists(`/uploads/avatars/${req.file.filename}`);
      return sendError(res, 'Student profile not found.', 'NOT_FOUND', 404);
    }

    const prevAvatarUrl = existingRes.rows[0].avatar_url;
    const newAvatarUrl = `/uploads/avatars/${req.file.filename}`;

    const updateRes = await query(
      `UPDATE student_profiles
       SET avatar_url = $1, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $2
       RETURNING *`,
      [newAvatarUrl, req.user.id]
    );

    if (prevAvatarUrl && prevAvatarUrl !== newAvatarUrl) {
      unlinkLocalAvatarIfExists(prevAvatarUrl);
    }

    return sendSuccess(res, 'Profile picture updated successfully.', {
      avatar_url: newAvatarUrl,
      profile: updateRes.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/profile/avatar
 * Removes the student's profile picture.
 */
export const removeAvatar = async (req, res, next) => {
  try {
    const existingRes = await query(
      'SELECT id, avatar_url FROM student_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (existingRes.rows.length === 0) {
      return sendError(res, 'Student profile not found.', 'NOT_FOUND', 404);
    }

    const prevAvatarUrl = existingRes.rows[0].avatar_url;

    const updateRes = await query(
      `UPDATE student_profiles
       SET avatar_url = $1, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $2
       RETURNING *`,
      [null, req.user.id]
    );

    unlinkLocalAvatarIfExists(prevAvatarUrl);

    return sendSuccess(res, 'Profile picture removed successfully.', {
      avatar_url: null,
      profile: updateRes.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/profile/public/:id
 * Read-only public student portfolio endpoint exposing safe showcase fields only.
 */
export const getPublicPortfolio = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id || typeof id !== 'string') {
      return sendError(res, 'Portfolio ID is required.', 'VALIDATION_ERROR', 400);
    }

    const profileRes = await query('SELECT * FROM student_profiles WHERE id = $1', [id]);
    if (profileRes.rows.length === 0) {
      return sendError(res, 'Student portfolio not found.', 'NOT_FOUND', 404);
    }

    const p = profileRes.rows[0];
    const parseJsonArray = (val) => {
      if (Array.isArray(val)) return val;
      if (typeof val === 'string') {
        try {
          const parsed = JSON.parse(val);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      }
      return [];
    };

    const skillsRes = await query(
      `SELECT ss.id, ss.proficiency_level, ss.verified, ss.created_at,
              s.name, s.category
       FROM student_skills ss
       JOIN skills s ON ss.skill_id = s.id
       WHERE ss.student_profile_id = $1
       ORDER BY ss.verified DESC, ss.created_at DESC`,
      [p.id]
    );

    const projectsRes = await query(
      `SELECT id, title, description, tech_stack, github_url, demo_url, status, created_at
       FROM projects
       WHERE student_profile_id = $1
       ORDER BY created_at DESC`,
      [p.id]
    );

    let targetCareer = '';
    if (p.target_career_id) {
      try {
        const roleRes = await query('SELECT title FROM career_roles WHERE id = $1', [p.target_career_id]);
        targetCareer = roleRes.rows?.[0]?.title || '';
      } catch {
        targetCareer = '';
      }
    }
    const preferredRoles = parseJsonArray(p.preferred_roles);
    if (!targetCareer && preferredRoles.length > 0) {
      targetCareer = preferredRoles[0];
    }

    const safeSkills = skillsRes.rows.map((sk) => ({
      id: sk.id,
      name: sk.name,
      category: sk.category || 'General',
      proficiency_level: sk.proficiency_level || 'Intermediate',
      verified: Boolean(sk.verified),
    }));

    const safeProjects = projectsRes.rows.map((proj) => ({
      id: proj.id,
      title: proj.title,
      description: proj.description || proj.problem_statement || '',
      tech_stack: parseJsonArray(proj.tech_stack?.length ? proj.tech_stack : proj.technology_stack),
      github_url: proj.github_url || '',
      demo_url: proj.demo_url || proj.live_demo_url || '',
      status: proj.status || 'IN_PROGRESS',
      created_at: proj.created_at,
    }));

    return sendSuccess(res, 'Public portfolio fetched successfully.', {
      id: p.id,
      full_name: p.full_name || 'Student Candidate',
      headline: p.headline || '',
      bio: p.bio || '',
      avatar_url: p.avatar_url || null,
      location: p.location || '',
      college: p.college || '',
      degree: p.degree || '',
      branch: p.branch || '',
      graduation_year: p.graduation_year || null,
      current_year: p.current_year || '',
      experience_level: p.experience_level || '',
      work_preference: p.work_preference || 'Flexible',
      interested_domains: parseJsonArray(p.interested_domains),
      preferred_roles: preferredRoles,
      target_career: targetCareer,
      career_readiness_score: Number(p.career_readiness_score) || 0,
      skills: safeSkills,
      projects: safeProjects,
    });
  } catch (error) {
    next(error);
  }
};
