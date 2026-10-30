import { query } from '../config/db.js';
import { sendSuccess } from '../utils/response.js';
import { computeSkillGaps, computeSkillGraph } from '../services/skillGapService.js';

/**
 * GET /api/skills
 * Retrieves paginated catalog of all platform skills
 */
export const getSkills = async (req, res, next) => {
  try {
    const { page, limit, offset } = req.pagination;
    const { search, category } = req.query;

    let sql = 'SELECT id, name, category, description, created_at, updated_at FROM skills';
    let countSql = 'SELECT COUNT(*) FROM skills';
    const params = [];
    const conditions = [];

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      conditions.push(`(name ILIKE $${params.length} OR category ILIKE $${params.length})`);
    }

    if (category && category.trim()) {
      params.push(category.trim());
      conditions.push(`category = $${params.length}`);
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
    sql += ` ORDER BY name ASC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const skillsResult = await query(sql, params);

    return sendSuccess(res, 'Skills retrieved successfully', {
      skills: skillsResult.rows,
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

/**
 * GET /api/skills/gaps
 * Computes deep skill gap analysis comparing student's profile vs target career requirements
 */
export const getSkillGaps = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const requestedRoleId = req.query.career_role_id || null;

    const gapAnalysis = await computeSkillGaps(userId, requestedRoleId);

    return sendSuccess(res, 'Skill gap analysis computed successfully', gapAnalysis);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/skills/graph
 * Computes 4-tier interactive skill graph DAG: Career -> Core -> Advanced -> Prerequisites
 */
export const getSkillGraph = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const requestedRoleId = req.query.career_role_id || null;

    const skillGraph = await computeSkillGraph(userId, requestedRoleId);

    return sendSuccess(res, 'Skill graph computed successfully', skillGraph);
  } catch (error) {
    next(error);
  }
};
