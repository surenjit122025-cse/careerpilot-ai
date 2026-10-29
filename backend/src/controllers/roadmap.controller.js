import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/response.js';
import fetch from 'node-fetch'; // or use native fetch if available

export const generateRoadmap = async (req, res, next) => {
  try {
    const profileRes = await query(
      'SELECT sp.id, sp.target_career_id, c.title as target_career FROM student_profiles sp JOIN career_roles c ON sp.target_career_id = c.id WHERE sp.user_id = $1',
      [req.user.id]
    );
    if (profileRes.rows.length === 0) return sendError(res, 'Profile or target career not found', 'NOT_FOUND', 404);
    
    const profile = profileRes.rows[0];

    // Get Target Skills
    const targetSkillsRes = await query(
      `SELECT s.id, s.name, crs.importance 
       FROM skills s 
       JOIN career_role_skills crs ON s.id = crs.skill_id 
       WHERE crs.career_role_id = $1`,
      [profile.target_career_id]
    );
    
    // Get Student Skills
    const studentSkillsRes = await query(
      `SELECT skill_id FROM student_skills WHERE student_profile_id = $1`,
      [profile.id]
    );
    const studentSkillIds = new Set(studentSkillsRes.rows.map(s => s.skill_id));

    // Find Missing Skills
    const missingSkills = targetSkillsRes.rows.filter(s => !studentSkillIds.has(s.id));

    if (missingSkills.length === 0) {
      return sendError(res, 'No missing skills to generate a roadmap. You are ready!', 'BAD_REQUEST', 400);
    }

    // Call ML Service
    const mlRes = await fetch('http://127.0.0.1:8001/ai/roadmap/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        target_career: profile.target_career,
        missing_skills: missingSkills.map(s => ({ id: s.id, name: s.name, importance: s.importance || 'Medium' }))
      })
    });
    
    if (!mlRes.ok) return sendError(res, 'ML Service failed', 'SERVER_ERROR', 500);
    const { items } = await mlRes.json();
    
    const totalHours = items.reduce((acc, curr) => acc + curr.estimated_hours, 0);

    // Create or Update Roadmap
    await query('DELETE FROM roadmaps WHERE student_profile_id = $1', [profile.id]);
    const roadmapRes = await query(
      `INSERT INTO roadmaps (student_profile_id, career_role_id, title, estimated_total_hours) 
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [profile.id, profile.target_career_id, `Mastering ${profile.target_career}`, totalHours]
    );
    const roadmapId = roadmapRes.rows[0].id;

    // Insert Items
    for (const item of items) {
      await query(
        `INSERT INTO roadmap_items 
        (roadmap_id, skill_id, phase_order, description, prerequisites, difficulty, estimated_hours, learning_objectives, practice_task, assessment, project) 
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          roadmapId, item.skill_id, item.phase_order, item.description, 
          JSON.stringify(item.prerequisites), item.difficulty, item.estimated_hours, 
          JSON.stringify(item.learning_objectives), item.practice_task, item.assessment, item.project
        ]
      );
    }

    sendSuccess(res, 'Roadmap generated successfully');
  } catch (error) {
    next(error);
  }
};

export const getRoadmap = async (req, res, next) => {
  try {
    const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [req.user.id]);
    if (profileRes.rows.length === 0) return sendError(res, 'Profile not found', 'NOT_FOUND', 404);
    
    const roadmapRes = await query('SELECT * FROM roadmaps WHERE student_profile_id = $1', [profileRes.rows[0].id]);
    if (roadmapRes.rows.length === 0) return sendSuccess(res, 'No roadmap found', null);
    
    const roadmap = roadmapRes.rows[0];
    const itemsRes = await query(
      `SELECT ri.*, s.name as skill_name 
       FROM roadmap_items ri 
       JOIN skills s ON ri.skill_id = s.id 
       WHERE ri.roadmap_id = $1 
       ORDER BY ri.phase_order ASC`, 
      [roadmap.id]
    );
    
    roadmap.items = itemsRes.rows;
    sendSuccess(res, 'Roadmap retrieved', roadmap);
  } catch (error) {
    next(error);
  }
};

export const updateRoadmapItemStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // NOT_STARTED, IN_PROGRESS, COMPLETED
    
    if (!['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED'].includes(status)) {
      return sendError(res, 'Invalid status', 'BAD_REQUEST', 400);
    }

    await query('UPDATE roadmap_items SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [status, id]);
    
    // Update progress percentage
    const itemRes = await query('SELECT roadmap_id FROM roadmap_items WHERE id = $1', [id]);
    if (itemRes.rows.length > 0) {
      const roadmapId = itemRes.rows[0].roadmap_id;
      const allItemsRes = await query('SELECT status FROM roadmap_items WHERE roadmap_id = $1', [roadmapId]);
      
      const total = allItemsRes.rows.length;
      const completed = allItemsRes.rows.filter(i => i.status === 'COMPLETED').length;
      const progress = total === 0 ? 0 : Math.round((completed / total) * 100);
      
      await query('UPDATE roadmaps SET progress_percentage = $1 WHERE id = $2', [progress, roadmapId]);
    }
    
    sendSuccess(res, 'Status updated');
  } catch (error) {
    next(error);
  }
};
