import { query } from '../config/db.js';
import { sendSuccess } from '../utils/response.js';

export const getCareers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const result = await query(
      'SELECT id, title, description, industry FROM career_roles ORDER BY title LIMIT $1 OFFSET $2',
      [limit, offset]
    );
    
    const countResult = await query('SELECT COUNT(*) FROM career_roles');
    const total = parseInt(countResult.rows[0].count);

    sendSuccess(res, 'Careers retrieved successfully', {
      careers: result.rows,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getCareerById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const careerResult = await query(
      'SELECT id, title, description, industry FROM career_roles WHERE id = $1',
      [id]
    );

    if (careerResult.rows.length === 0) {
      const error = new Error('Career role not found');
      error.statusCode = 404;
      error.errorCode = 'NOT_FOUND';
      throw error;
    }

    const skillsResult = await query(
      `SELECT s.id, s.name, s.category, crs.is_core 
       FROM skills s
       JOIN career_role_skills crs ON s.id = crs.skill_id
       WHERE crs.career_role_id = $1`,
      [id]
    );

    const career = careerResult.rows[0];
    career.skills = skillsResult.rows;

    sendSuccess(res, 'Career role retrieved successfully', career);
  } catch (error) {
    next(error);
  }
};

export const recommendCareers = async (req, res, next) => {
  try {
    const profileRes = await query('SELECT * FROM student_profiles WHERE user_id = $1', [req.user.id]);
    if (profileRes.rows.length === 0) return sendError(res, 'Profile not found', 'NOT_FOUND', 404);
    
    const profile = profileRes.rows[0];
    
    const skillsRes = await query(
      `SELECT s.name FROM skills s JOIN student_skills ss ON s.id = ss.skill_id WHERE ss.student_profile_id = $1`,
      [profile.id]
    );
    const studentSkills = skillsRes.rows.map(r => r.name);
    
    const rolesRes = await query('SELECT id, title FROM career_roles');
    const roleSkillsRes = await query(
      `SELECT crs.career_role_id, s.name FROM career_role_skills crs JOIN skills s ON crs.skill_id = s.id`
    );
    
    const roles = rolesRes.rows.map(r => {
      const skillsForRole = roleSkillsRes.rows.filter(rs => rs.career_role_id === r.id).map(rs => rs.name);
      return { id: r.id, title: r.title, skills: skillsForRole };
    });
    
    const payload = {
      student_skills: studentSkills,
      interested_domains: profile.interested_domains || [],
      roles
    };
    
    const mlRes = await fetch('http://127.0.0.1:8001/ai/career/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    if (!mlRes.ok) return sendError(res, 'ML Service failed', 'SERVER_ERROR', 500);
    const { recommendations } = await mlRes.json();
    
    await query('DELETE FROM career_recommendations WHERE student_profile_id = $1', [profile.id]);
    
    for (const rec of recommendations) {
      await query(
        `INSERT INTO career_recommendations 
        (student_profile_id, career_role_id, match_score, matching_skills, missing_skills, reasoning) 
        VALUES ($1, $2, $3, $4, $5, $6)`,
        [profile.id, rec.career_role_id, rec.match_score, JSON.stringify(rec.matching_skills), JSON.stringify(rec.missing_skills), rec.reasoning]
      );
    }
    
    sendSuccess(res, 'Careers recommended successfully', recommendations);
  } catch (error) {
    next(error);
  }
};

export const selectTargetCareer = async (req, res, next) => {
  try {
    const { career_role_id } = req.body;
    const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [req.user.id]);
    if (profileRes.rows.length === 0) return sendError(res, 'Profile not found', 'NOT_FOUND', 404);
    
    await query(
      'UPDATE student_profiles SET target_career_id = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [career_role_id, profileRes.rows[0].id]
    );
    
    sendSuccess(res, 'Target career selected successfully');
  } catch (error) {
    next(error);
  }
};

export const getCareerRecommendations = async (req, res, next) => {
  try {
    const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [req.user.id]);
    if (profileRes.rows.length === 0) return sendError(res, 'Profile not found', 'NOT_FOUND', 404);
    
    const recs = await query(
      `SELECT cr.id, cr.match_score, cr.matching_skills, cr.missing_skills, cr.reasoning, 
              c.id as career_role_id, c.title, c.description
       FROM career_recommendations cr
       JOIN career_roles c ON cr.career_role_id = c.id
       WHERE cr.student_profile_id = $1
       ORDER BY cr.match_score DESC`,
      [profileRes.rows[0].id]
    );
    
    sendSuccess(res, 'Recommendations retrieved', recs.rows);
  } catch (error) {
    next(error);
  }
};

export const getCurrentCareer = async (req, res, next) => {
  try {
    const profileRes = await query(
      `SELECT c.* FROM student_profiles sp 
       JOIN career_roles c ON sp.target_career_id = c.id 
       WHERE sp.user_id = $1`,
      [req.user.id]
    );
    
    if (profileRes.rows.length === 0) {
      return sendSuccess(res, 'No target career selected', null);
    }
    
    sendSuccess(res, 'Target career retrieved', profileRes.rows[0]);
  } catch (error) {
    next(error);
  }
};
