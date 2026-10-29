import { query } from '../config/db.js';
import { sendSuccess } from '../utils/response.js';
import {
  computeCareerRecommendations,
  generateSkillGapAnalysis,
  getStudentFullContext,
} from '../services/careerRecommendationService.js';
import { logger } from '../utils/logger.js';

export const getCareers = async (req, res, next) => {
  try {
    const { page, limit, offset } = req.pagination;
    const { search, domain } = req.query;

    let sql = 'SELECT id, title, slug, domain, description, salary_min, salary_max, market_demand_index, created_at, updated_at FROM career_roles';
    let countSql = 'SELECT COUNT(*) FROM career_roles';
    const params = [];
    const conditions = [];

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      conditions.push(`(title ILIKE $${params.length} OR domain ILIKE $${params.length} OR description ILIKE $${params.length})`);
    }

    if (domain && domain.trim()) {
      params.push(domain.trim());
      conditions.push(`domain = $${params.length}`);
    }

    if (conditions.length > 0) {
      const whereClause = ` WHERE ${conditions.join(' AND ')}`;
      sql += whereClause;
      countSql += whereClause;
    }

    // Execute count
    const countResult = await query(countSql, params);
    const total = parseInt(countResult.rows[0]?.count || 0, 10);

    // Apply sorting and pagination
    sql += ` ORDER BY title ASC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await query(sql, params);

    return sendSuccess(res, 'Career roles retrieved successfully', {
      careers: result.rows,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getCareerById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Support lookup by UUID or slug
    const careerResult = await query(
      `SELECT id, title, slug, domain, description, salary_min, salary_max, market_demand_index, created_at, updated_at 
       FROM career_roles 
       WHERE id::text = $1 OR slug = $1`,
      [id]
    );

    if (!careerResult.rows || careerResult.rows.length === 0) {
      const error = new Error(`Career role not found with identifier '${id}'`);
      error.statusCode = 404;
      error.errorCode = 'NOT_FOUND';
      throw error;
    }

    const career = careerResult.rows[0];

    // Fetch associated skills via career_role_skills junction table
    const skillsResult = await query(
      `SELECT s.id, s.name, s.category, s.description,
              crs.importance, crs.is_core, crs.required_proficiency, crs.weight
       FROM skills s
       JOIN career_role_skills crs ON s.id = crs.skill_id
       WHERE crs.career_role_id = $1
       ORDER BY crs.weight DESC, s.name ASC`,
      [career.id]
    );

    career.skills = skillsResult.rows || [];

    return sendSuccess(res, 'Career role retrieved successfully', career);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/career/recommend
 * Triggers full AI career recommendation computation based on candidate profile, skills, and resume.
 */
export const recommendCareerRoles = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { profile, recommendations } = await computeCareerRecommendations(userId);

    return sendSuccess(res, 'Career recommendations calculated successfully', {
      student_profile_id: profile.id,
      evaluated_count: recommendations.length,
      recommendations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/career/recommendations
 * Retrieves stored recommendations for the authenticated student, or calculates on the fly if none exist.
 */
export const getStoredRecommendations = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { profile } = await getStudentFullContext(userId);

    // Check stored recommendations
    const storedRes = await query(
      `SELECT cr.*, r.title, r.slug, r.domain, r.description, r.salary_min, r.salary_max, r.market_demand_index 
       FROM career_recommendations cr
       JOIN career_roles r ON cr.career_role_id = r.id
       WHERE cr.student_profile_id = $1
       ORDER BY cr.match_score DESC`,
      [profile.id]
    );

    if (storedRes.rows && storedRes.rows.length > 0) {
      const formatted = storedRes.rows.map(r => ({
        role_id: r.career_role_id,
        title: r.title,
        slug: r.slug,
        domain: r.domain,
        description: r.description,
        salary_min: r.salary_min,
        salary_max: r.salary_max,
        market_demand_index: parseFloat(r.market_demand_index),
        match_score: parseFloat(r.match_score),
        matching_skills: typeof r.matching_skills === 'string' ? JSON.parse(r.matching_skills) : (r.matching_skills || []),
        missing_skills: typeof r.missing_skills === 'string' ? JSON.parse(r.missing_skills) : (r.missing_skills || []),
        why_fits: r.why_fits,
        recommended_next_step: r.recommended_next_step,
        score_breakdown: typeof r.score_breakdown === 'string' ? JSON.parse(r.score_breakdown) : (r.score_breakdown || {}),
      }));

      return sendSuccess(res, 'Career recommendations retrieved successfully', {
        student_profile_id: profile.id,
        recommendations: formatted,
      });
    }

    // None stored yet; calculate fresh
    const { recommendations } = await computeCareerRecommendations(userId);
    return sendSuccess(res, 'Career recommendations calculated successfully', {
      student_profile_id: profile.id,
      evaluated_count: recommendations.length,
      recommendations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/career/select
 * Sets the student's target career role and immediately computes the detailed skill-gap analysis.
 */
export const selectTargetRole = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const targetRoleId = req.body.career_role_id || req.body.role_id;

    if (!targetRoleId) {
      const error = new Error('career_role_id is required');
      error.statusCode = 400;
      error.errorCode = 'VALIDATION_ERROR';
      throw error;
    }

    const { profile } = await getStudentFullContext(userId);

    // Verify role exists
    const roleRes = await query(
      `SELECT * FROM career_roles WHERE id::text = $1 OR slug = $1`,
      [targetRoleId]
    );

    if (!roleRes.rows || roleRes.rows.length === 0) {
      const error = new Error(`Target career role '${targetRoleId}' does not exist`);
      error.statusCode = 404;
      error.errorCode = 'ROLE_NOT_FOUND';
      throw error;
    }

    const targetRole = roleRes.rows[0];

    // Check match score from stored recommendations or calculate
    let matchScore = 75.0;
    const recRes = await query(
      `SELECT match_score FROM career_recommendations 
       WHERE student_profile_id = $1 AND career_role_id = $2`,
      [profile.id, targetRole.id]
    );

    if (recRes.rows && recRes.rows.length > 0) {
      matchScore = parseFloat(recRes.rows[0].match_score);
    } else {
      const { recommendations } = await computeCareerRecommendations(userId);
      const matchedRec = recommendations.find(r => r.role_id === targetRole.id);
      if (matchedRec) matchScore = matchedRec.match_score;
    }

    // Update target career and career_readiness_score in student profile
    await query(
      `UPDATE student_profiles 
       SET target_career_id = $1, career_readiness_score = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3`,
      [targetRole.id, matchScore, profile.id]
    );

    // Generate detailed Skill-Gap Analysis
    const gapAnalysis = await generateSkillGapAnalysis(profile.id, targetRole.id);

    logger.info('Target career role selected by student', {
      userId,
      roleTitle: targetRole.title,
      readinessScore: matchScore,
      gapCount: gapAnalysis.summary.gap_count,
    });

    return sendSuccess(res, `Target career role '${targetRole.title}' selected successfully`, {
      target_role: targetRole,
      readiness_score: matchScore,
      skill_gaps: gapAnalysis.skill_gaps,
      matching_skills: gapAnalysis.matching_skills,
      summary: gapAnalysis.summary,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/career/current
 * Returns the currently active target career role along with its current skill-gap breakdown.
 */
export const getCurrentTargetCareer = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { profile } = await getStudentFullContext(userId);

    if (!profile.target_career_id) {
      return sendSuccess(res, 'No target career role currently selected', {
        selected: false,
        target_role: null,
      });
    }

    const roleRes = await query(
      `SELECT * FROM career_roles WHERE id = $1`,
      [profile.target_career_id]
    );

    if (!roleRes.rows || roleRes.rows.length === 0) {
      return sendSuccess(res, 'Target career role not found', {
        selected: false,
        target_role: null,
      });
    }

    const targetRole = roleRes.rows[0];

    // Fetch stored skill gaps
    const gapsRes = await query(
      `SELECT sg.*, s.name as skill_name, s.category as skill_category
       FROM skill_gaps sg
       JOIN skills s ON sg.skill_id = s.id
       WHERE sg.student_profile_id = $1 AND sg.career_role_id = $2
       ORDER BY sg.recommended_priority ASC`,
      [profile.id, targetRole.id]
    );

    let skillGaps = gapsRes.rows || [];
    let gapSummary = null;

    if (skillGaps.length === 0) {
      const generated = await generateSkillGapAnalysis(profile.id, targetRole.id);
      skillGaps = generated.skill_gaps;
      gapSummary = generated.summary;
    } else {
      gapSummary = {
        total_gaps: skillGaps.length,
        critical_gaps_count: skillGaps.filter(g => g.gap_severity === 'Critical').length,
        high_gaps_count: skillGaps.filter(g => g.gap_severity === 'High').length,
        medium_gaps_count: skillGaps.filter(g => g.gap_severity === 'Medium' || g.gap_severity === 'Low').length,
      };
    }

    // Fetch recommendation rationale if exists
    const recRes = await query(
      `SELECT match_score, why_fits, recommended_next_step, matching_skills 
       FROM career_recommendations 
       WHERE student_profile_id = $1 AND career_role_id = $2`,
      [profile.id, targetRole.id]
    );

    const rec = recRes.rows?.[0] || {};

    return sendSuccess(res, 'Current target career role retrieved successfully', {
      selected: true,
      target_role: targetRole,
      readiness_score: parseFloat(profile.career_readiness_score || rec.match_score || 0),
      why_fits: rec.why_fits || `Strategic career trajectory in ${targetRole.domain}.`,
      recommended_next_step: rec.recommended_next_step || 'Continue building proficiency in demanded role skills.',
      matching_skills: typeof rec.matching_skills === 'string' ? JSON.parse(rec.matching_skills) : (rec.matching_skills || []),
      skill_gaps: skillGaps,
      summary: gapSummary,
    });
  } catch (error) {
    next(error);
  }
};
