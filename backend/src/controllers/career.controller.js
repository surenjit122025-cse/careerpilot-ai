import { query } from '../config/db.js';
import { sendSuccess } from '../utils/response.js';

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
