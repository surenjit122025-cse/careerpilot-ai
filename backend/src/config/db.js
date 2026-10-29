import pkg from 'pg';
const { Pool } = pkg;
import { config } from './env.js';
import { logger } from '../utils/logger.js';
import { SEED_SKILLS, SEED_CAREER_ROLES, SEED_ROLE_SKILLS } from './seedData.js';

let isPostgresConnected = false;
let hasLoggedFallback = false;

export const pool = new Pool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  max: config.db.max,
  idleTimeoutMillis: config.db.idleTimeoutMillis,
  connectionTimeoutMillis: config.db.connectionTimeoutMillis,
});

pool.on('error', (err) => {
  logger.error('Unexpected error on idle PostgreSQL client', { error: err.message });
});

/**
 * Checks connection to PostgreSQL
 */
export async function testConnection() {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW() AS current_time, current_database() as db_name');
    client.release();
    isPostgresConnected = true;
    logger.info('Connected to PostgreSQL successfully', {
      database: result.rows[0].db_name,
      serverTime: result.rows[0].current_time,
    });
    return { connected: true, details: result.rows[0] };
  } catch (error) {
    isPostgresConnected = false;
    if (!hasLoggedFallback) {
      logger.warn('PostgreSQL connection unavailable. Operating in resilient seed-store fallback mode.', {
        reason: error.message,
      });
      hasLoggedFallback = true;
    }
    return { connected: false, error: error.message };
  }
}

/**
 * Resilient query executor that performs SQL query on PostgreSQL
 * or falls back to in-memory seed data when offline.
 */
export async function query(text, params = []) {
  if (isPostgresConnected) {
    try {
      return await pool.query(text, params);
    } catch (err) {
      logger.error('PostgreSQL query execution error', { query: text, error: err.message });
      throw err;
    }
  }

  // Fallback simulator for offline/sandbox testing
  return executeFallbackQuery(text, params);
}

/**
 * Memory fallback query executor matching SQL semantics for Phase 2 APIs
 */
function executeFallbackQuery(text, params) {
  const normalized = text.toLowerCase().replace(/\s+/g, ' ').trim();

  // 1. Skills count: SELECT COUNT(*) FROM skills
  if (normalized.includes('count(*)') && normalized.includes('from skills')) {
    let filtered = [...SEED_SKILLS];
    if (params.length > 0 && typeof params[0] === 'string' && params[0].startsWith('%')) {
      const term = params[0].replace(/%/g, '').toLowerCase();
      filtered = filtered.filter(s => s.name.toLowerCase().includes(term) || s.category.toLowerCase().includes(term));
    }
    return { rows: [{ count: filtered.length }] };
  }

  // 2. Skills list: SELECT id, name, category, description FROM skills
  if (normalized.includes('from skills') && !normalized.includes('career_role_skills')) {
    let filtered = [...SEED_SKILLS];
    if (params.length > 2 && typeof params[0] === 'string' && params[0].startsWith('%')) {
      const term = params[0].replace(/%/g, '').toLowerCase();
      filtered = filtered.filter(s => s.name.toLowerCase().includes(term) || s.category.toLowerCase().includes(term));
    }
    filtered.sort((a, b) => a.name.localeCompare(b.name));
    const limit = params[params.length - 2] || 20;
    const offset = params[params.length - 1] || 0;
    return { rows: filtered.slice(offset, offset + limit) };
  }

  // 3. Career roles count: SELECT COUNT(*) FROM career_roles
  if (normalized.includes('count(*)') && normalized.includes('from career_roles')) {
    let filtered = [...SEED_CAREER_ROLES];
    if (params.length > 0 && typeof params[0] === 'string' && params[0].startsWith('%')) {
      const term = params[0].replace(/%/g, '').toLowerCase();
      filtered = filtered.filter(c => c.title.toLowerCase().includes(term) || c.domain.toLowerCase().includes(term));
    }
    return { rows: [{ count: filtered.length }] };
  }

  // 4. Career roles list: SELECT id, title, slug, domain... FROM career_roles
  if (normalized.includes('from career_roles') && !normalized.includes('where')) {
    let filtered = [...SEED_CAREER_ROLES];
    filtered.sort((a, b) => a.title.localeCompare(b.title));
    const limit = params[params.length - 2] || 10;
    const offset = params[params.length - 1] || 0;
    return { rows: filtered.slice(offset, offset + limit) };
  }

  // 5. Single career role by id or slug: SELECT ... FROM career_roles WHERE id = $1 OR slug = $1
  if (normalized.includes('from career_roles') && normalized.includes('where')) {
    const identifier = params[0];
    const role = SEED_CAREER_ROLES.find(r => r.id === identifier || r.slug === identifier);
    return { rows: role ? [role] : [] };
  }

  // 6. Career role skills junction: SELECT ... FROM skills s JOIN career_role_skills crs ...
  if (normalized.includes('career_role_skills') && normalized.includes('skills')) {
    const roleId = params[0];
    const role = SEED_CAREER_ROLES.find(r => r.id === roleId || r.slug === roleId);
    if (!role) return { rows: [] };

    const roleSkills = SEED_ROLE_SKILLS.filter(rs => rs.career_role_slug === role.slug);
    const rows = roleSkills.map(rs => {
      const skill = SEED_SKILLS.find(s => s.name === rs.skill_name) || {};
      return {
        id: skill.id,
        name: rs.skill_name,
        category: skill.category,
        description: skill.description,
        importance: rs.importance,
        is_core: rs.is_core,
        required_proficiency: rs.required_proficiency,
        weight: rs.weight,
      };
    });
    return { rows };
  }

  return { rows: [] };
}

export function getDatabaseStatus() {
  return {
    connected: isPostgresConnected,
    mode: isPostgresConnected ? 'PostgreSQL 16' : 'Resilient In-Memory Schema Mode',
    host: config.db.host,
    database: config.db.database,
  };
}
