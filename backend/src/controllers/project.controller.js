import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/response.js';
import fetch from 'node-fetch'; // or use native fetch if available

export const getProjects = async (req, res, next) => {
  try {
    const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [req.user.id]);
    if (profileRes.rows.length === 0) return sendError(res, 'Profile not found', 'NOT_FOUND', 404);
    
    const result = await query('SELECT * FROM projects WHERE student_profile_id = $1 ORDER BY created_at DESC', [profileRes.rows[0].id]);
    sendSuccess(res, 'Projects retrieved', result.rows);
  } catch (error) {
    next(error);
  }
};

export const getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [req.user.id]);
    if (profileRes.rows.length === 0) return sendError(res, 'Profile not found', 'NOT_FOUND', 404);
    
    const result = await query('SELECT * FROM projects WHERE id = $1 AND student_profile_id = $2', [id, profileRes.rows[0].id]);
    if (result.rows.length === 0) return sendError(res, 'Project not found', 'NOT_FOUND', 404);
    
    sendSuccess(res, 'Project retrieved', result.rows[0]);
  } catch (error) {
    next(error);
  }
};

export const recommendProjects = async (req, res, next) => {
  try {
    const profileRes = await query(
      'SELECT sp.id, sp.target_career_id, sp.interested_domains, sp.experience_level, c.title as target_career FROM student_profiles sp LEFT JOIN career_roles c ON sp.target_career_id = c.id WHERE sp.user_id = $1',
      [req.user.id]
    );
    if (profileRes.rows.length === 0) return sendError(res, 'Profile not found', 'NOT_FOUND', 404);
    const profile = profileRes.rows[0];
    if (!profile.target_career_id) return sendError(res, 'Target career not set', 'BAD_REQUEST', 400);

    // Get Student Skills
    const studentSkillsRes = await query(
      `SELECT s.id, s.name FROM skills s JOIN student_skills ss ON s.id = ss.skill_id WHERE ss.student_profile_id = $1`,
      [profile.id]
    );
    const currentSkills = studentSkillsRes.rows.map(s => s.name);
    const currentSkillIds = new Set(studentSkillsRes.rows.map(s => s.id));

    // Get Target Skills
    const targetSkillsRes = await query(
      `SELECT s.id, s.name FROM skills s JOIN career_role_skills crs ON s.id = crs.skill_id WHERE crs.career_role_id = $1`,
      [profile.target_career_id]
    );
    
    const missingSkills = targetSkillsRes.rows.filter(s => !currentSkillIds.has(s.id)).map(s => s.name);

    // Call ML Service
    const mlRes = await fetch('http://127.0.0.1:8001/ai/projects/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        target_career: profile.target_career,
        current_skills: currentSkills,
        missing_skills: missingSkills,
        interests: profile.interested_domains || [],
        experience_level: profile.experience_level || 'Beginner'
      })
    });
    
    if (!mlRes.ok) return sendError(res, 'ML Service failed', 'SERVER_ERROR', 500);
    const { projects } = await mlRes.json();
    
    // Clear old recommendations (optional, but good for keeping it clean)
    await query('DELETE FROM projects WHERE student_profile_id = $1', [profile.id]);
    
    // Insert new projects
    const insertedProjects = [];
    for (const proj of projects) {
      const result = await query(
        `INSERT INTO projects (student_profile_id, title, problem_statement, difficulty, skills_learned, technology_stack, milestones, expected_outcome, career_relevance) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
        [
          profile.id, proj.title, proj.problem_statement, proj.difficulty, 
          JSON.stringify(proj.skills_learned), JSON.stringify(proj.technology_stack), 
          JSON.stringify(proj.milestones), proj.expected_outcome, proj.career_relevance
        ]
      );
      insertedProjects.push(result.rows[0]);
    }
    
    sendSuccess(res, 'Projects recommended successfully', insertedProjects);
  } catch (error) {
    next(error);
  }
};
