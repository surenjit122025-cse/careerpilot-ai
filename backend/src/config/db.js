import pkg from 'pg';
const { Pool } = pkg;
import crypto from 'crypto';
import bcrypt from 'bcrypt';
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
 * In-memory fallback stores for offline/testing mode
 */
const inMemoryUsers = [
  {
    id: 'c0000001-0000-0000-0000-000000000001',
    email: 'admin@careerpilot.ai',
    password_hash: bcrypt.hashSync('Admin@12345', 10),
    role: 'ADMIN',
    is_active: true,
    is_verified: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];
const inMemoryStudentProfiles = [];
const inMemoryRecruiterProfiles = [];
const inMemoryCompanies = [];
const inMemoryPasswordResets = [];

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
 * or falls back to in-memory store when offline.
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
 * Memory fallback query executor matching SQL semantics for Phase 2 & 3
 */
function executeFallbackQuery(text, params) {
  const normalized = text.toLowerCase().replace(/\s+/g, ' ').trim();

  // Transactions
  if (normalized === 'begin' || normalized === 'commit' || normalized === 'rollback') {
    return { rows: [] };
  }

  // --- USERS & AUTH ---

  // 1. SELECT ... FROM users WHERE email = $1
  if (normalized.includes('from users') && normalized.includes('email = $1')) {
    const email = (params[0] || '').toLowerCase().trim();
    const user = inMemoryUsers.find(u => u.email.toLowerCase() === email);
    return { rows: user ? [{ ...user }] : [] };
  }

  // 2. SELECT ... FROM users WHERE id = $1
  if (normalized.includes('from users') && normalized.includes('id = $1')) {
    const id = params[0];
    const user = inMemoryUsers.find(u => u.id === id);
    return { rows: user ? [{ ...user }] : [] };
  }

  // 3. INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3)
  if (normalized.startsWith('insert into users')) {
    const email = params[0].toLowerCase().trim();
    const password_hash = params[1];
    const role = (params[2] || 'STUDENT').toUpperCase();

    // Check duplicate
    if (inMemoryUsers.some(u => u.email.toLowerCase() === email)) {
      const err = new Error('duplicate key value violates unique constraint "users_email_key"');
      err.code = '23505';
      throw err;
    }

    const newUser = {
      id: crypto.randomUUID(),
      email,
      password_hash,
      role,
      is_active: true,
      is_verified: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryUsers.push(newUser);
    return { rows: [{ ...newUser }] };
  }

  // 4. UPDATE users SET password_hash = $1 WHERE email = $2 OR id = $2
  if (normalized.startsWith('update users set password_hash')) {
    const newHash = params[0];
    const target = params[1];
    const user = inMemoryUsers.find(u => u.id === target || u.email.toLowerCase() === (target || '').toLowerCase());
    if (user) {
      user.password_hash = newHash;
      user.updated_at = new Date().toISOString();
      return { rows: [{ ...user }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 5. INSERT INTO student_profiles
  if (normalized.startsWith('insert into student_profiles')) {
    const newProfile = {
      id: crypto.randomUUID(),
      user_id: params[0],
      full_name: params[1],
      education_level: params[2] || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryStudentProfiles.push(newProfile);
    return { rows: [{ ...newProfile }] };
  }

  // 6. INSERT INTO recruiter_profiles
  if (normalized.startsWith('insert into recruiter_profiles')) {
    const newProfile = {
      id: crypto.randomUUID(),
      user_id: params[0],
      company_id: params[1] || null,
      designation: params[2] || null,
      verification_status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryRecruiterProfiles.push(newProfile);
    return { rows: [{ ...newProfile }] };
  }

  // 7. SELECT ... FROM student_profiles WHERE user_id = $1
  if (normalized.includes('from student_profiles') && normalized.includes('user_id = $1')) {
    const profile = inMemoryStudentProfiles.find(p => p.user_id === params[0]);
    return { rows: profile ? [{ ...profile }] : [] };
  }

  // 8. SELECT ... FROM recruiter_profiles WHERE user_id = $1
  if (normalized.includes('from recruiter_profiles') && normalized.includes('user_id = $1')) {
    const profile = inMemoryRecruiterProfiles.find(p => p.user_id === params[0]);
    return { rows: profile ? [{ ...profile }] : [] };
  }

  // 9. INSERT INTO password_resets (email, token, expires_at)
  if (normalized.startsWith('insert into password_resets')) {
    const reset = {
      id: crypto.randomUUID(),
      email: params[0].toLowerCase().trim(),
      token: params[1],
      expires_at: params[2],
      created_at: new Date().toISOString(),
    };
    inMemoryPasswordResets.push(reset);
    return { rows: [reset] };
  }

  // 10. SELECT ... FROM password_resets WHERE token = $1
  if (normalized.includes('from password_resets') && normalized.includes('token = $1')) {
    const token = params[0];
    const reset = inMemoryPasswordResets.find(r => r.token === token);
    return { rows: reset ? [{ ...reset }] : [] };
  }

  // 11. DELETE FROM password_resets WHERE token = $1 OR email = $1
  if (normalized.startsWith('delete from password_resets')) {
    const identifier = params[0];
    const initialLen = inMemoryPasswordResets.length;
    for (let i = inMemoryPasswordResets.length - 1; i >= 0; i--) {
      if (inMemoryPasswordResets[i].token === identifier || inMemoryPasswordResets[i].email === identifier.toLowerCase()) {
        inMemoryPasswordResets.splice(i, 1);
      }
    }
    return { rowCount: initialLen - inMemoryPasswordResets.length };
  }

  // --- SKILLS & CAREERS (Phase 2) ---

  // 12. Skills count
  if (normalized.includes('count(*)') && normalized.includes('from skills')) {
    let filtered = [...SEED_SKILLS];
    if (params.length > 0 && typeof params[0] === 'string' && params[0].startsWith('%')) {
      const term = params[0].replace(/%/g, '').toLowerCase();
      filtered = filtered.filter(s => s.name.toLowerCase().includes(term) || s.category.toLowerCase().includes(term));
    }
    return { rows: [{ count: filtered.length }] };
  }

  // 13. Skills list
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

  // 14. Career roles count
  if (normalized.includes('count(*)') && normalized.includes('from career_roles')) {
    let filtered = [...SEED_CAREER_ROLES];
    if (params.length > 0 && typeof params[0] === 'string' && params[0].startsWith('%')) {
      const term = params[0].replace(/%/g, '').toLowerCase();
      filtered = filtered.filter(c => c.title.toLowerCase().includes(term) || c.domain.toLowerCase().includes(term));
    }
    return { rows: [{ count: filtered.length }] };
  }

  // 15. Career roles list
  if (normalized.includes('from career_roles') && !normalized.includes('where')) {
    let filtered = [...SEED_CAREER_ROLES];
    filtered.sort((a, b) => a.title.localeCompare(b.title));
    const limit = params[params.length - 2] || 10;
    const offset = params[params.length - 1] || 0;
    return { rows: filtered.slice(offset, offset + limit) };
  }

  // 16. Single career role
  if (normalized.includes('from career_roles') && normalized.includes('where')) {
    const identifier = params[0];
    const role = SEED_CAREER_ROLES.find(r => r.id === identifier || r.slug === identifier);
    return { rows: role ? [role] : [] };
  }

  // 17. Career role skills junction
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
