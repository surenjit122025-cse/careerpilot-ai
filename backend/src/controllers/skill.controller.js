import { query } from '../config/db.js';
import { sendSuccess } from '../utils/response.js';

export const getSkills = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const result = await query(
      'SELECT id, name, category FROM skills ORDER BY name LIMIT $1 OFFSET $2',
      [limit, offset]
    );
    
    const countResult = await query('SELECT COUNT(*) FROM skills');
    const total = parseInt(countResult.rows[0].count);

    sendSuccess(res, 'Skills retrieved successfully', {
      skills: result.rows,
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

export const getSkillGaps = async (req, res, next) => {
  try {
    const profileRes = await query(
      'SELECT id, target_career_id FROM student_profiles WHERE user_id = $1',
      [req.user.id]
    );
    if (profileRes.rows.length === 0) {
      const error = new Error('Profile not found');
      error.statusCode = 404;
      error.errorCode = 'NOT_FOUND';
      throw error;
    }
    
    const profile = profileRes.rows[0];
    if (!profile.target_career_id) {
      const error = new Error('No target career selected');
      error.statusCode = 400;
      error.errorCode = 'BAD_REQUEST';
      throw error;
    }

    const targetSkillsRes = await query(
      `SELECT s.id, s.name, s.category, crs.is_core, crs.importance, crs.required_proficiency 
       FROM skills s 
       JOIN career_role_skills crs ON s.id = crs.skill_id 
       WHERE crs.career_role_id = $1`,
      [profile.target_career_id]
    );
    
    const studentSkillsRes = await query(
      `SELECT s.id, s.name, ss.proficiency_level 
       FROM skills s 
       JOIN student_skills ss ON s.id = ss.skill_id 
       WHERE ss.student_profile_id = $1`,
      [profile.id]
    );

    const studentSkillsMap = {};
    studentSkillsRes.rows.forEach(ss => {
      studentSkillsMap[ss.id] = ss;
    });

    const gaps = {
      Critical: [],
      High: [],
      Medium: [],
      Low: []
    };
    
    const matched = [];

    targetSkillsRes.rows.forEach(ts => {
      const importance = ts.importance || (ts.is_core ? 'Critical' : 'High');
      const reqProf = ts.required_proficiency || 'Intermediate';
      
      const ss = studentSkillsMap[ts.id];
      if (!ss) {
        if (gaps[importance]) gaps[importance].push({ ...ts, importance, required_proficiency: reqProf, status: 'Missing' });
        else gaps['Medium'].push({ ...ts, importance: 'Medium', required_proficiency: reqProf, status: 'Missing' });
      } else {
        matched.push({ ...ts, student_proficiency: ss.proficiency_level, required_proficiency: reqProf, status: 'Matched' });
      }
    });

    const totalTarget = targetSkillsRes.rows.length;
    const matchScore = totalTarget === 0 ? 0 : Math.round((matched.length / totalTarget) * 100);

    sendSuccess(res, 'Skill gaps retrieved', { gaps, matched, matchScore });
  } catch (error) {
    next(error);
  }
};

export const getSkillGraph = async (req, res, next) => {
  try {
    const profileRes = await query(
      'SELECT sp.id, sp.target_career_id, c.title as career_title FROM student_profiles sp LEFT JOIN career_roles c ON sp.target_career_id = c.id WHERE sp.user_id = $1',
      [req.user.id]
    );
    if (profileRes.rows.length === 0 || !profileRes.rows[0].target_career_id) return sendSuccess(res, 'No target career', null);
    
    const profile = profileRes.rows[0];
    const targetSkillsRes = await query(
      `SELECT s.name, s.category, crs.is_core, crs.importance
       FROM skills s 
       JOIN career_role_skills crs ON s.id = crs.skill_id 
       WHERE crs.career_role_id = $1`,
      [profile.target_career_id]
    );
    
    const coreSkills = targetSkillsRes.rows.filter(s => s.is_core || s.importance === 'Critical').map(s => ({ name: s.name, category: s.category }));
    const advancedSkills = targetSkillsRes.rows.filter(s => !s.is_core && s.importance !== 'Critical').map(s => ({ name: s.name, category: s.category }));
    
    const graphData = {
      name: profile.career_title,
      children: []
    };
    
    if (coreSkills.length > 0) {
      graphData.children.push({
        name: 'Core Skills',
        children: coreSkills.map(s => ({ name: s.name, value: 100 }))
      });
    }
    
    if (advancedSkills.length > 0) {
      graphData.children.push({
        name: 'Advanced Skills',
        children: advancedSkills.map(s => ({ name: s.name, value: 50 }))
      });
    }

    sendSuccess(res, 'Skill graph retrieved', graphData);
  } catch (error) {
    next(error);
  }
};
