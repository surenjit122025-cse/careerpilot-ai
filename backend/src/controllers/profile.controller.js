import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const getProfile = async (req, res, next) => {
  try {
    const result = await query('SELECT * FROM student_profiles WHERE user_id = $1', [req.user.id]);
    if (result.rows.length === 0) return sendError(res, 'Profile not found', 'NOT_FOUND', 404);

    const profile = result.rows[0];
    const skillsRes = await query(
      `SELECT ss.id, ss.skill_id, s.name, s.category, ss.proficiency_level
       FROM student_skills ss
       JOIN skills s ON ss.skill_id = s.id
       WHERE ss.student_profile_id = $1`, [profile.id]
    );
    profile.skills = skillsRes.rows;

    sendSuccess(res, 'Profile retrieved', profile);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const fields = req.body;
    const allowedFields = [
      'fullName', 'location', 'educationLevel', 'college', 'degree', 'branch', 
      'graduationYear', 'currentYear', 'experienceLevel', 'interestedDomains', 
      'preferredRoles', 'preferredLocations', 'workPreference', 'onboardingCompleted'
    ];
    
    let updateQuery = 'UPDATE student_profiles SET updated_at = CURRENT_TIMESTAMP';
    let values = [];
    let count = 1;

    for (let key of allowedFields) {
      if (fields[key] !== undefined) {
        let dbKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        let value = fields[key];
        if (Array.isArray(value)) value = JSON.stringify(value);
        
        updateQuery += `, ${dbKey} = $${count}`;
        values.push(value);
        count++;
      }
    }

    if (values.length === 0) return sendError(res, 'No fields to update', 'BAD_REQUEST', 400);

    updateQuery += ` WHERE user_id = $${count} RETURNING *`;
    values.push(req.user.id);

    const result = await query(updateQuery, values);
    sendSuccess(res, 'Profile updated successfully', result.rows[0]);
  } catch (error) {
    next(error);
  }
};

export const addSkill = async (req, res, next) => {
  try {
    const { skillId, proficiencyLevel } = req.body;
    const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [req.user.id]);
    if (profileRes.rows.length === 0) return sendError(res, 'Profile not found', 'NOT_FOUND', 404);
    
    const profileId = profileRes.rows[0].id;
    
    const result = await query(
      `INSERT INTO student_skills (student_profile_id, skill_id, proficiency_level) 
       VALUES ($1, $2, $3) RETURNING id, proficiency_level`,
      [profileId, skillId, proficiencyLevel]
    );

    sendSuccess(res, 'Skill added successfully', result.rows[0], 201);
  } catch (error) {
    if (error.code === '23505') return sendError(res, 'Skill already added', 'DUPLICATE_SKILL', 400);
    next(error);
  }
};

export const updateSkill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { proficiencyLevel } = req.body;

    const result = await query(
      'UPDATE student_skills SET proficiency_level = $1 WHERE id = $2 RETURNING id, proficiency_level',
      [proficiencyLevel, id]
    );
    
    if (result.rows.length === 0) return sendError(res, 'Skill not found', 'NOT_FOUND', 404);
    sendSuccess(res, 'Skill updated successfully', result.rows[0]);
  } catch (error) {
    next(error);
  }
};

export const removeSkill = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await query('DELETE FROM student_skills WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) return sendError(res, 'Skill not found', 'NOT_FOUND', 404);
    sendSuccess(res, 'Skill removed successfully');
  } catch (error) {
    next(error);
  }
};
