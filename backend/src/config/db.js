import pkg from 'pg';
const { Pool } = pkg;
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcrypt';
import { config } from './env.js';
import { logger } from '../utils/logger.js';
import { SEED_SKILLS, SEED_CAREER_ROLES, SEED_ROLE_SKILLS, SEED_SKILL_PREREQUISITES } from './seedData.js';
import { SEED_JOBS } from './seedJobs.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORE_DIR = path.resolve(__dirname, '../../data');
const STORE_FILE = path.join(STORE_DIR, 'store.json');
const isDiskPersistenceEnabled = () => process.env.NODE_ENV !== 'test';

let isPostgresConnected = false;
let hasLoggedFallback = false;
let hasLoadedSnapshot = false;

const poolConfig = config.db.connectionString
  ? {
      connectionString: config.db.connectionString,
      ...(config.db.ssl ? { ssl: { rejectUnauthorized: false } } : {}),
      max: config.db.max,
      idleTimeoutMillis: config.db.idleTimeoutMillis,
      connectionTimeoutMillis: config.db.connectionTimeoutMillis,
    }
  : {
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password,
      database: config.db.database,
      ...(config.db.ssl ? { ssl: { rejectUnauthorized: false } } : {}),
      max: config.db.max,
      idleTimeoutMillis: config.db.idleTimeoutMillis,
      connectionTimeoutMillis: config.db.connectionTimeoutMillis,
    };

export const pool = new Pool(poolConfig);

pool.on('error', (err) => {
  logger.error('Unexpected error on idle PostgreSQL client', { error: err.message });
});

/**
 * In-memory fallback stores for offline/testing mode
 */
const inMemoryUsers =
  process.env.NODE_ENV !== 'production' || process.env.ADMIN_SEED_PASSWORD
    ? [
        {
          id: 'c0000001-0000-0000-0000-000000000001',
          email: process.env.ADMIN_SEED_EMAIL || 'admin@careerpilot.ai',
          password_hash: bcrypt.hashSync(process.env.ADMIN_SEED_PASSWORD || 'Admin@12345', 10),
          role: 'ADMIN',
          is_active: true,
          is_verified: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ]
    : [];
const inMemoryStudentProfiles = [];
const inMemoryStudentSkills = [];
const inMemoryRecruiterProfiles = [];
const inMemoryCompanies = [];
if (inMemoryCompanies.length === 0) {
  inMemoryCompanies.push({
    id: 'c1111111-1111-1111-1111-111111111111',
    name: 'Tech Innovators Inc.',
    industry: 'Enterprise Software & AI',
    website: 'https://techinnovators.example.com',
    logo_url: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=128&auto=format&fit=crop&q=80',
    description: 'Pioneering intelligent workflow infrastructure for modern engineering organizations.',
    company_size: '250-500 employees',
    location: 'Bengaluru, Karnataka, India',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
}
const inMemoryPasswordResets = [];
const inMemoryEmailOtps = [];
const inMemoryResumes = [];
const inMemoryResumeAnalysis = [];
const inMemoryCareerRecommendations = [];
const inMemorySkillGaps = [];
const inMemoryLearningRoadmaps = [];
const inMemoryRoadmapItems = [];
const inMemorySkillAssessments = [];
const inMemoryAssessmentQuestions = [];
const inMemoryAssessmentAnswers = [];
const inMemoryProjects = [];
const inMemoryJobs = SEED_JOBS.map((j) => {
  const { skills, ...job } = j;
  return {
    ...job,
    recruiter_profile_id: null,
    company_id: null,
    career_role_id: null,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
  };
});
const inMemoryJobSkills = [];
const inMemoryJobApplications = [];
const inMemoryMockInterviews = [];
const inMemoryInterviewQARecords = [];
const inMemoryAIConversations = [];
const inMemoryAIMessages = [];
SEED_JOBS.forEach((j) => {
  (j.skills || []).forEach((s, idx) => {
    inMemoryJobSkills.push({
      id: `js-${j.id.substring(0, 8)}-${idx + 1}`,
      job_id: j.id,
      skill_id: null,
      skill_name: s.skill_name,
      importance: s.importance || 'High',
      required_proficiency: s.required_proficiency || 'Intermediate',
      created_at: new Date().toISOString(),
    });
  });
});
const inMemorySkills = [...SEED_SKILLS];
const inMemoryCareerRoles = [...SEED_CAREER_ROLES];
const inMemoryContentModeration = [
  {
    id: 'm0000001-0000-0000-0000-000000000001',
    entity_type: 'JOB',
    entity_id: 'd0000001-0000-0000-0000-000000000001',
    reported_by: null,
    reason: 'Suspicious compensation discrepancy',
    description: 'Salary range appears misaligned with role seniority level.',
    status: 'PENDING',
    moderation_notes: null,
    moderated_by: null,
    created_at: new Date(Date.now() - 3600000).toISOString(),
    updated_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'm0000002-0000-0000-0000-000000000002',
    entity_type: 'PROJECT',
    entity_id: 'p0000001-0000-0000-0000-000000000001',
    reported_by: null,
    reason: 'Broken external repository link',
    description: 'Submitted demo URL returns 404 error.',
    status: 'PENDING',
    moderation_notes: null,
    moderated_by: null,
    created_at: new Date(Date.now() - 7200000).toISOString(),
    updated_at: new Date(Date.now() - 7200000).toISOString(),
  },
];
const inMemoryNotifications = [];
const inMemoryNotificationPreferences = [];
const inMemoryCareerReadinessHistory = [];
const inMemorySkillProgressHistory = [];

const FALLBACK_COLLECTIONS = {
  users: inMemoryUsers,
  studentProfiles: inMemoryStudentProfiles,
  studentSkills: inMemoryStudentSkills,
  recruiterProfiles: inMemoryRecruiterProfiles,
  companies: inMemoryCompanies,
  passwordResets: inMemoryPasswordResets,
  emailOtps: inMemoryEmailOtps,
  resumes: inMemoryResumes,
  resumeAnalysis: inMemoryResumeAnalysis,
  careerRecommendations: inMemoryCareerRecommendations,
  skillGaps: inMemorySkillGaps,
  learningRoadmaps: inMemoryLearningRoadmaps,
  roadmapItems: inMemoryRoadmapItems,
  skillAssessments: inMemorySkillAssessments,
  assessmentQuestions: inMemoryAssessmentQuestions,
  assessmentAnswers: inMemoryAssessmentAnswers,
  projects: inMemoryProjects,
  jobs: inMemoryJobs,
  jobSkills: inMemoryJobSkills,
  jobApplications: inMemoryJobApplications,
  mockInterviews: inMemoryMockInterviews,
  interviewQARecords: inMemoryInterviewQARecords,
  aiConversations: inMemoryAIConversations,
  aiMessages: inMemoryAIMessages,
  skills: inMemorySkills,
  careerRoles: inMemoryCareerRoles,
  contentModeration: inMemoryContentModeration,
  notifications: inMemoryNotifications,
  notificationPreferences: inMemoryNotificationPreferences,
  careerReadinessHistory: inMemoryCareerReadinessHistory,
  skillProgressHistory: inMemorySkillProgressHistory,
};

const SEEDED_MERGE_COLLECTIONS = new Set(['jobs', 'jobSkills', 'skills', 'careerRoles', 'companies', 'users']);

let persistTimer = null;
let persistQueue = Promise.resolve();

function mergeCollection(targetArray, savedItems, mergeById = false) {
  if (!Array.isArray(savedItems)) return;
  if (!mergeById) {
    targetArray.splice(0, targetArray.length, ...savedItems);
    return;
  }
  const existingIds = new Set(targetArray.map((item) => item.id).filter(Boolean));
  savedItems.forEach((item) => {
    if (item && item.id && existingIds.has(item.id)) {
      const idx = targetArray.findIndex((t) => t.id === item.id);
      if (idx !== -1) targetArray[idx] = { ...targetArray[idx], ...item };
    } else if (item) {
      targetArray.push(item);
    }
  });
}

function ensureFallbackStoreLoaded() {
  if (hasLoadedSnapshot || !isDiskPersistenceEnabled() || isPostgresConnected) return;
  hasLoadedSnapshot = true;
  try {
    if (!fs.existsSync(STORE_FILE)) return;
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    if (!raw.trim()) return;
    const parsed = JSON.parse(raw);
    for (const [key, arr] of Object.entries(FALLBACK_COLLECTIONS)) {
      if (parsed[key]) {
        mergeCollection(arr, parsed[key], SEEDED_MERGE_COLLECTIONS.has(key));
      }
    }
    logger.info('Loaded persistent local store snapshot', { file: STORE_FILE });
  } catch (err) {
    logger.warn('Could not load local store snapshot; starting with seed defaults', { error: err.message });
  }
}

export async function persistFallbackStoreNow() {
  if (!isDiskPersistenceEnabled() || isPostgresConnected) return;
  const snapshot = {};
  for (const [key, arr] of Object.entries(FALLBACK_COLLECTIONS)) {
    snapshot[key] = arr;
  }
  const serialized = JSON.stringify(snapshot);
  const tmpFile = `${STORE_FILE}.${process.pid}.tmp`;

  persistQueue = persistQueue
    .then(async () => {
      await fs.promises.mkdir(STORE_DIR, { recursive: true });
      await fs.promises.writeFile(tmpFile, serialized, 'utf8');
      await fs.promises.rename(tmpFile, STORE_FILE);
    })
    .catch((err) => {
      logger.warn('Failed to persist local store snapshot', { error: err.message });
    });

  return persistQueue;
}

function scheduleDiskPersist() {
  if (!isDiskPersistenceEnabled() || isPostgresConnected) return;
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    persistTimer = null;
    void persistFallbackStoreNow();
  }, 100);
  if (typeof persistTimer.unref === 'function') {
    persistTimer.unref();
  }
}

function sanitizePgValue(val) {
  if (typeof val === 'string') {
    return val.replace(/\u0000/g, '').replace(/\\u0000/gi, '');
  }
  if (Array.isArray(val)) {
    return val.map(sanitizePgValue);
  }
  return val;
}

function sanitizePgParams(params) {
  if (!Array.isArray(params)) return params;
  return params.map(sanitizePgValue);
}

let pgSchemaCompatChecked = false;
async function ensurePgCompatibilitySchema(client) {
  if (pgSchemaCompatChecked) return;
  pgSchemaCompatChecked = true;
  try {
    await client.query(`
      ALTER TABLE companies
        ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '',
        ADD COLUMN IF NOT EXISTS company_size VARCHAR(100) DEFAULT '100-500 employees',
        ADD COLUMN IF NOT EXISTS location VARCHAR(255) DEFAULT 'Remote';
      ALTER TABLE skills
        ADD COLUMN IF NOT EXISTS demand_index INTEGER DEFAULT 80;
    `);
  } catch (compatErr) {
    logger.warn('PostgreSQL compatibility column sync warning', { error: compatErr.message });
  }
}

/**
 * Checks connection to PostgreSQL
 */
export async function testConnection() {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW() AS current_time, current_database() as db_name');
    await ensurePgCompatibilitySchema(client);
    client.release();
    isPostgresConnected = true;
    logger.info('Connected to PostgreSQL successfully', {
      database: result.rows[0].db_name,
      serverTime: result.rows[0].current_time,
    });
    return { connected: true, details: result.rows[0] };
  } catch (error) {
    isPostgresConnected = false;
    ensureFallbackStoreLoaded();
    if (!hasLoggedFallback) {
      logger.warn(
        isDiskPersistenceEnabled()
          ? 'PostgreSQL connection unavailable. Operating in persistent local store mode (backend/data/store.json).'
          : 'PostgreSQL connection unavailable. Operating in resilient seed-store fallback mode.',
        { reason: error.message }
      );
      hasLoggedFallback = true;
    }
    return { connected: false, error: error.message };
  }
}

/**
 * Resilient query executor that performs SQL query on PostgreSQL
 * or falls back to persistent local / in-memory store when offline.
 */
export async function query(text, params = []) {
  const safeParams = sanitizePgParams(params);
  if (isPostgresConnected) {
    try {
      return await pool.query(text, safeParams);
    } catch (err) {
      logger.error('PostgreSQL query execution error', { query: text, error: err.message });
      throw err;
    }
  }

  ensureFallbackStoreLoaded();
  const prevProfileCount = inMemoryStudentProfiles.length;
  const result = executeFallbackQuery(text, safeParams);
  const norm = text.toLowerCase().trimStart();
  if (
    norm.startsWith('insert') ||
    norm.startsWith('update') ||
    norm.startsWith('delete') ||
    inMemoryStudentProfiles.length !== prevProfileCount
  ) {
    scheduleDiskPersist();
  }
  return result;
}

/**
 * Memory fallback query executor matching SQL semantics for Phase 2, 3 & 4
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

  // 2b. General SELECT ... FROM users
  if (normalized.includes('from users') && !normalized.startsWith('insert') && !normalized.startsWith('update') && !normalized.startsWith('delete')) {
    let users = inMemoryUsers.map(u => ({ ...u }));
    if (normalized.includes('role = $1')) {
      users = users.filter(u => u.role === params[0]);
    }
    return { rows: users };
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

  // 4b. UPDATE users SET ...
  if (normalized.startsWith('update users') && !normalized.startsWith('update users set password_hash')) {
    const id = params[params.length - 1];
    const user = inMemoryUsers.find(u => u.id === id || u.email.toLowerCase() === String(id || '').toLowerCase());
    if (user) {
      if (normalized.includes('is_verified = true')) {
        user.is_verified = true;
      } else if (normalized.includes('is_verified = $1') && params[0] !== undefined) {
        user.is_verified = Boolean(params[0]);
      }
      if (normalized.includes('is_active') && params[0] !== undefined) user.is_active = params[0];
      if (normalized.includes('role') && params[1] !== undefined) user.role = params[1];
      user.updated_at = new Date().toISOString();
      return { rows: [{ ...user }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 4c. DELETE FROM users WHERE id = $1
  if (normalized.startsWith('delete from users')) {
    const id = params[0];
    const idx = inMemoryUsers.findIndex(u => u.id === id);
    if (idx !== -1) {
      const removed = inMemoryUsers.splice(idx, 1)[0];
      return { rows: [removed], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 5. INSERT INTO student_profiles
  if (normalized.startsWith('insert into student_profiles')) {
    const newProfile = {
      id: crypto.randomUUID(),
      user_id: params[0],
      full_name: params[1] || 'Student Candidate',
      headline: null,
      bio: null,
      avatar_url: null,
      education_level: params[2] || null,
      location: null,
      college: null,
      degree: null,
      branch: null,
      graduation_year: null,
      current_year: null,
      experience_level: null,
      interested_domains: [],
      preferred_roles: [],
      preferred_locations: [],
      work_preference: 'Flexible',
      onboarding_completed: false,
      career_readiness_score: 0.00,
      target_career_id: null,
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

  // 7. SELECT ... FROM student_profiles
  if (normalized.includes('from student_profiles') && !normalized.startsWith('delete') && !normalized.startsWith('update')) {
    if (normalized.includes('where id = $1') || normalized.includes('where sp.id = $1')) {
      const found = inMemoryStudentProfiles.find(p => p.id === params[0]);
      if (found) {
        const u = inMemoryUsers.find(user => user.id === found.user_id);
        return { rows: [{ ...found, email: u?.email || '', full_name: u?.full_name || found.full_name }] };
      }
      return { rows: [] };
    }
    if (!normalized.includes('where') || (!normalized.includes('user_id') && !normalized.includes('id ='))) {
      const rows = inMemoryStudentProfiles.map(p => {
        const u = inMemoryUsers.find(user => user.id === p.user_id);
        return {
          ...p,
          email: u?.email || '',
          full_name: u?.full_name || p.full_name,
        };
      });
      return { rows };
    }
    // Continue with user_id = $1 below
  }
  if (normalized.includes('from student_profiles') && normalized.includes('where') && normalized.includes('user_id = $1')) {
    const userId = params[0];
    let profile = inMemoryStudentProfiles.find(p => p.user_id === userId || p.id === userId);
    if (!profile) {
      // Check if user exists as student, create default profile if missing
      const user = inMemoryUsers.find(u => u.id === userId && u.role === 'STUDENT');
      if (user) {
        profile = {
          id: crypto.randomUUID(),
          user_id: user.id,
          full_name: 'Student Candidate',
          education_level: null,
          location: null,
          college: null,
          degree: null,
          branch: null,
          graduation_year: null,
          current_year: null,
          experience_level: null,
          interested_domains: [],
          preferred_roles: [],
          preferred_locations: [],
          work_preference: 'Flexible',
          onboarding_completed: false,
          career_readiness_score: 0.00,
          target_career_id: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        inMemoryStudentProfiles.push(profile);
      }
    }
    if (!profile) return { rows: [] };

    const user = inMemoryUsers.find(u => u.id === profile.user_id);
    const linkedCareer = profile.target_career_id
      ? inMemoryCareerRoles.find(r => r.id === profile.target_career_id)
      : null;
    return {
      rows: [
        {
          ...profile,
          target_career: profile.target_career || linkedCareer?.title || null,
          role_title: profile.role_title || linkedCareer?.title || null,
          email: user?.email || '',
          role: user?.role || 'STUDENT',
        },
      ],
    };
  }

  // 8. UPDATE student_profiles SET ... WHERE user_id = $N
  if (normalized.startsWith('update student_profiles set')) {
    const userId = params[params.length - 1];
    let profile = inMemoryStudentProfiles.find(p => p.user_id === userId || p.id === userId);
    if (!profile) {
      return { rows: [], rowCount: 0 };
    }

    // Parse set clauses
    const setPart = text.substring(text.toLowerCase().indexOf('set') + 3, text.toLowerCase().indexOf('where')).trim();
    const clauses = setPart.split(',').map(c => c.trim());

    clauses.forEach((clause) => {
      const match = clause.match(/^([a-zA-Z0-9_]+)\s*=\s*\$([0-9]+)$/);
      if (match) {
        const col = match[1];
        const pIndex = parseInt(match[2], 10) - 1;
        let val = params[pIndex];
        if (['interested_domains', 'preferred_roles', 'preferred_locations'].includes(col)) {
          if (typeof val === 'string') {
            try { val = JSON.parse(val); } catch { val = []; }
          }
        }
        profile[col] = val;
      }
    });

    profile.updated_at = new Date().toISOString();
    const user = inMemoryUsers.find(u => u.id === profile.user_id);
    return {
      rows: [
        {
          ...profile,
          email: user?.email || '',
          role: user?.role || 'STUDENT',
        },
      ],
      rowCount: 1,
    };
  }

  // 9. SELECT ... FROM recruiter_profiles
  if (normalized.includes('from recruiter_profiles')) {
    if (normalized.includes('where id = $1')) {
      const profile = inMemoryRecruiterProfiles.find(p => p.id === params[0]);
      return { rows: profile ? [{ ...profile }] : [] };
    }
    const userId = params[0];
    let profile = inMemoryRecruiterProfiles.find(p => p.user_id === userId);
    if (!profile) {
      profile = {
        id: crypto.randomUUID(),
        user_id: userId,
        company_id: inMemoryCompanies[0]?.id || 'c1111111-1111-1111-1111-111111111111',
        designation: 'Technical Talent Partner',
        department: 'Engineering Hiring',
        verification_status: 'verified',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      inMemoryRecruiterProfiles.push(profile);
    }
    return { rows: [{ ...profile }] };
  }

  // UPDATE recruiter_profiles
  if (normalized.startsWith('update recruiter_profiles')) {
    const id = params[params.length - 1];
    let profile = inMemoryRecruiterProfiles.find(p => p.id === id || p.user_id === id);
    if (!profile) return { rows: [], rowCount: 0 };
    const setPart = text.substring(text.toLowerCase().indexOf('set') + 3, text.toLowerCase().indexOf('where')).trim();
    const clauses = setPart.split(',').map(c => c.trim());
    clauses.forEach((clause) => {
      const match = clause.match(/^([a-zA-Z0-9_]+)\s*=\s*\$([0-9]+)$/);
      if (match) {
        const col = match[1];
        const pIndex = parseInt(match[2], 10) - 1;
        profile[col] = params[pIndex];
      }
    });
    profile.updated_at = new Date().toISOString();
    return { rows: [{ ...profile }], rowCount: 1 };
  }

  // Companies Handlers
  if (normalized.startsWith('insert into companies')) {
    const company = {
      id: crypto.randomUUID(),
      name: params[0],
      industry: params[1] || 'Technology',
      website: params[2] || '',
      logo_url: params[3] || '',
      description: params[4] || '',
      company_size: params[5] || '100-500 employees',
      location: params[6] || 'San Francisco, CA',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryCompanies.push(company);
    return { rows: [{ ...company }] };
  }

  if (normalized.includes('from companies') && !normalized.startsWith('delete') && !normalized.startsWith('update')) {
    if (normalized.includes('where id = $1')) {
      const found = inMemoryCompanies.find(c => c.id === params[0]);
      return { rows: found ? [{ ...found }] : [] };
    }
    if (normalized.includes('where name = $1')) {
      const found = inMemoryCompanies.find(c => c.name.toLowerCase() === (params[0] || '').toLowerCase());
      return { rows: found ? [{ ...found }] : [] };
    }
    return { rows: inMemoryCompanies.map(c => ({ ...c })) };
  }

  if (normalized.startsWith('update companies')) {
    const id = params[params.length - 1];
    let company = inMemoryCompanies.find(c => c.id === id);
    if (!company) {
      if (inMemoryCompanies.length > 0) company = inMemoryCompanies[0];
      else return { rows: [], rowCount: 0 };
    }
    const setPart = text.substring(text.toLowerCase().indexOf('set') + 3, text.toLowerCase().indexOf('where')).trim();
    const clauses = setPart.split(',').map(c => c.trim());
    clauses.forEach((clause) => {
      const match = clause.match(/^([a-zA-Z0-9_]+)\s*=\s*(?:COALESCE\(\s*\$([0-9]+)\s*,\s*[a-zA-Z0-9_]+\s*\)|\$([0-9]+))$/i);
      if (match) {
        const col = match[1];
        const pIndex = parseInt(match[2] || match[3], 10) - 1;
        if (params[pIndex] !== undefined && params[pIndex] !== null) {
          company[col] = params[pIndex];
        }
      }
    });
    company.updated_at = new Date().toISOString();
    return { rows: [{ ...company }], rowCount: 1 };
  }

  if (normalized.startsWith('delete from companies')) {
    const id = params[0];
    const idx = inMemoryCompanies.findIndex(c => c.id === id);
    if (idx !== -1) {
      const removed = inMemoryCompanies.splice(idx, 1)[0];
      return { rows: [removed], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  if (normalized.startsWith('update recruiter_profiles')) {
    const id = params[params.length - 1];
    const prof = inMemoryRecruiterProfiles.find(p => p.id === id || p.user_id === id);
    if (prof) {
      if (normalized.includes('verification_status') || normalized.includes('is_verified')) {
        prof.verification_status = params[0];
        prof.is_verified = params[0] === 'verified' || params[0] === true;
      }
      prof.updated_at = new Date().toISOString();
      return { rows: [{ ...prof }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 10. INSERT INTO password_resets (email, token, expires_at)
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

  // 11. SELECT ... FROM password_resets WHERE token = $1
  if (normalized.includes('from password_resets') && normalized.includes('token = $1')) {
    const token = params[0];
    const reset = inMemoryPasswordResets.find(r => r.token === token);
    return { rows: reset ? [{ ...reset }] : [] };
  }

  // 12. DELETE FROM password_resets WHERE token = $1 OR email = $1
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

  // 12b. EMAIL OTPS (CREATE / INSERT / SELECT / UPDATE / DELETE)
  if (normalized.startsWith('create table if not exists email_otps')) {
    return { rows: [] };
  }

  if (normalized.startsWith('insert into email_otps')) {
    const otpRecord = {
      id: crypto.randomUUID(),
      email: (params[0] || '').toLowerCase().trim(),
      otp_hash: params[1],
      purpose: params[2] || 'LOGIN',
      expires_at: params[3],
      attempts: parseInt(params[4] ?? 0, 10),
      max_attempts: parseInt(params[5] ?? 5, 10),
      created_at: new Date().toISOString(),
    };
    inMemoryEmailOtps.push(otpRecord);
    return { rows: [{ ...otpRecord }] };
  }

  if (normalized.includes('from email_otps') && !normalized.startsWith('delete')) {
    const email = (params[0] || '').toLowerCase().trim();
    const purpose = params[1];
    const matched = inMemoryEmailOtps
      .filter(r => r.email === email && (!purpose || r.purpose === purpose))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return { rows: matched.map(r => ({ ...r })) };
  }

  if (normalized.startsWith('update email_otps set attempts')) {
    const attempts = parseInt(params[0], 10);
    const id = params[1];
    const rec = inMemoryEmailOtps.find(r => r.id === id);
    if (rec) {
      rec.attempts = attempts;
      return { rows: [{ ...rec }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  if (normalized.startsWith('delete from email_otps')) {
    const initialLen = inMemoryEmailOtps.length;
    if (normalized.includes('where id = $1')) {
      const id = params[0];
      for (let i = inMemoryEmailOtps.length - 1; i >= 0; i--) {
        if (inMemoryEmailOtps[i].id === id) inMemoryEmailOtps.splice(i, 1);
      }
    } else if (normalized.includes('email = $1') && normalized.includes('purpose = $2')) {
      const email = (params[0] || '').toLowerCase().trim();
      const purpose = params[1];
      for (let i = inMemoryEmailOtps.length - 1; i >= 0; i--) {
        if (inMemoryEmailOtps[i].email === email && inMemoryEmailOtps[i].purpose === purpose) {
          inMemoryEmailOtps.splice(i, 1);
        }
      }
    } else if (normalized.includes('email = $1')) {
      const email = (params[0] || '').toLowerCase().trim();
      for (let i = inMemoryEmailOtps.length - 1; i >= 0; i--) {
        if (inMemoryEmailOtps[i].email === email) inMemoryEmailOtps.splice(i, 1);
      }
    }
    return { rowCount: initialLen - inMemoryEmailOtps.length };
  }

  // --- STUDENT SKILLS (Phase 4) ---

  // 13. SELECT ... FROM student_skills ss JOIN skills s ON ss.skill_id = s.id WHERE ss.student_profile_id = $1
  if (normalized.includes('from student_skills') && normalized.includes('join skills') && normalized.includes('student_profile_id = $1')) {
    const profileId = params[0];
    const list = inMemoryStudentSkills.filter(ss => ss.student_profile_id === profileId);
    const rows = list.map(ss => {
      const skill =
        inMemorySkills.find(s => s.id === ss.skill_id) ||
        SEED_SKILLS.find(s => s.id === ss.skill_id) ||
        {};
      return {
        id: ss.id,
        skillId: ss.skill_id,
        skill_id: ss.skill_id,
        name: skill.name || 'Unknown',
        skill_name: skill.name || 'Unknown',
        category: skill.category || 'General',
        proficiencyLevel: ss.proficiency_level,
        proficiency_level: ss.proficiency_level,
        verified: ss.verified || false,
        createdAt: ss.created_at,
        created_at: ss.created_at,
      };
    });
    return { rows };
  }

  // 14. SELECT id FROM student_skills WHERE student_profile_id = $1 AND skill_id = $2
  if (normalized.startsWith('select id from student_skills') && normalized.includes('student_profile_id = $1 and skill_id = $2')) {
    const found = inMemoryStudentSkills.find(
      ss => ss.student_profile_id === params[0] && ss.skill_id === params[1]
    );
    return { rows: found ? [{ id: found.id }] : [] };
  }

  // 15. INSERT INTO student_skills
  if (normalized.startsWith('insert into student_skills')) {
    const profileId = params[0];
    const skillId = params[1];
    const proficiencyLevel = params[2];
    const verified = params[3] !== undefined ? Boolean(params[3]) : true;

    if (normalized.includes('on conflict')) {
      let existing = inMemoryStudentSkills.find(ss => ss.student_profile_id === profileId && ss.skill_id === skillId);
      if (existing) {
        existing.proficiency_level = proficiencyLevel;
        existing.verified = verified;
        existing.updated_at = new Date().toISOString();
        return { rows: [{ ...existing }], rowCount: 1 };
      }
      const newSkill = {
        id: crypto.randomUUID(),
        student_profile_id: profileId,
        skill_id: skillId,
        proficiency_level: proficiencyLevel,
        verified,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      inMemoryStudentSkills.push(newSkill);
      return { rows: [{ ...newSkill }], rowCount: 1 };
    }

    // Check duplicate
    if (inMemoryStudentSkills.some(ss => ss.student_profile_id === profileId && ss.skill_id === skillId)) {
      const err = new Error('duplicate key value violates unique constraint "unique_student_skill"');
      err.code = '23505';
      throw err;
    }

    const newSkill = {
      id: crypto.randomUUID(),
      student_profile_id: profileId,
      skill_id: skillId,
      proficiency_level: proficiencyLevel,
      verified: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryStudentSkills.push(newSkill);
    return { rows: [{ ...newSkill }] };
  }

  // 16. UPDATE student_skills SET proficiency_level = $1 ... WHERE id = $2 AND student_profile_id = $3
  if (normalized.startsWith('update student_skills set proficiency_level = $1')) {
    const proficiency = params[0];
    const id = params[1];
    const profileId = params[2];
    const item = inMemoryStudentSkills.find(ss => ss.id === id && ss.student_profile_id === profileId);
    if (item) {
      item.proficiency_level = proficiency;
      item.updated_at = new Date().toISOString();
      return { rows: [{ ...item }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 17. DELETE FROM student_skills WHERE id = $1 AND student_profile_id = $2
  if (normalized.startsWith('delete from student_skills')) {
    const id = params[0];
    const profileId = params[1];
    const idx = inMemoryStudentSkills.findIndex(ss => ss.id === id && ss.student_profile_id === profileId);
    if (idx !== -1) {
      const removed = inMemoryStudentSkills.splice(idx, 1)[0];
      return { rows: [{ id: removed.id, skill_id: removed.skill_id }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 18. SELECT ... FROM skills WHERE id = $1
  if (normalized.includes('from skills') && normalized.includes('where id = $1')) {
    const skillId = params[0];
    const skill = inMemorySkills.find(s => s.id === skillId);
    return { rows: skill ? [{ ...skill }] : [] };
  }

  // --- SKILLS & CAREERS TAXONOMY (Phase 2 & Phase 18) ---

  // Insert Skill
  if (normalized.startsWith('insert into skills')) {
    const newSkill = {
      id: crypto.randomUUID(),
      name: params[0],
      category: params[1] || 'General',
      demand_index: params[2] !== undefined ? params[2] : 75,
      description: params[3] || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemorySkills.push(newSkill);
    return { rows: [{ ...newSkill }] };
  }

  // Update Skill
  if (normalized.startsWith('update skills')) {
    const id = params[params.length - 1];
    const skill = inMemorySkills.find(s => s.id === id);
    if (skill) {
      if (params[0] !== undefined) skill.name = params[0];
      if (params[1] !== undefined) skill.category = params[1];
      if (params[2] !== undefined) skill.demand_index = params[2];
      if (params[3] !== undefined) skill.description = params[3];
      skill.updated_at = new Date().toISOString();
      return { rows: [{ ...skill }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // Delete Skill
  if (normalized.startsWith('delete from skills')) {
    const id = params[0];
    const idx = inMemorySkills.findIndex(s => s.id === id);
    if (idx !== -1) {
      const removed = inMemorySkills.splice(idx, 1)[0];
      return { rows: [removed], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 19. Skills count
  if (normalized.includes('count(*)') && normalized.includes('from skills')) {
    let filtered = [...inMemorySkills];
    if (params.length > 0 && typeof params[0] === 'string' && params[0].startsWith('%')) {
      const term = params[0].replace(/%/g, '').toLowerCase();
      filtered = filtered.filter(s => s.name.toLowerCase().includes(term) || s.category.toLowerCase().includes(term));
    }
    return { rows: [{ count: filtered.length }] };
  }

  // 20. Skills list
  if (normalized.includes('from skills') && !normalized.includes('career_role_skills') && !normalized.includes('student_skills')) {
    let filtered = [...inMemorySkills];
    if (params.length > 2 && typeof params[0] === 'string' && params[0].startsWith('%')) {
      const term = params[0].replace(/%/g, '').toLowerCase();
      filtered = filtered.filter(s => s.name.toLowerCase().includes(term) || s.category.toLowerCase().includes(term));
    }
    filtered.sort((a, b) => a.name.localeCompare(b.name));
    const limit = params[params.length - 2] || 100;
    const offset = params[params.length - 1] || 0;
    return { rows: filtered.slice(offset, offset + limit) };
  }

  // Insert Career Role
  if (normalized.startsWith('insert into career_roles')) {
    const hasExplicitSlug = normalized.includes('slug');
    const title = params[0];
    const slug = hasExplicitSlug ? params[1] : params[0].toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const offset = hasExplicitSlug ? 1 : 0;
    const newRole = {
      id: crypto.randomUUID(),
      title,
      slug,
      domain: params[1 + offset] || 'Engineering',
      description: params[2 + offset] || '',
      salary_min: params[3 + offset] ?? 90000,
      salary_max: params[4 + offset] ?? 160000,
      min_salary: params[3 + offset] ?? 90000,
      max_salary: params[4 + offset] ?? 160000,
      market_demand_index: params[5 + offset] ?? 0.85,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryCareerRoles.push(newRole);
    return { rows: [{ ...newRole }] };
  }

  // Update Career Role
  if (normalized.startsWith('update career_roles')) {
    const id = params[params.length - 1];
    const role = inMemoryCareerRoles.find(r => r.id === id || r.slug === id);
    if (role) {
      if (params[0] !== undefined && params[0] !== null) role.title = params[0];
      if (params[1] !== undefined && params[1] !== null) role.domain = params[1];
      if (params[2] !== undefined && params[2] !== null) role.description = params[2];
      if (params[3] !== undefined && params[3] !== null) {
        role.salary_min = params[3];
        role.min_salary = params[3];
      }
      if (params[4] !== undefined && params[4] !== null) {
        role.salary_max = params[4];
        role.max_salary = params[4];
      }
      if (params[5] !== undefined && params[5] !== null) role.market_demand_index = params[5];
      role.updated_at = new Date().toISOString();
      return { rows: [{ ...role }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // Delete Career Role
  if (normalized.startsWith('delete from career_roles')) {
    const id = params[0];
    const idx = inMemoryCareerRoles.findIndex(r => r.id === id || r.slug === id);
    if (idx !== -1) {
      const removed = inMemoryCareerRoles.splice(idx, 1)[0];
      return { rows: [removed], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 21. Career roles count
  if (normalized.includes('count(*)') && normalized.includes('from career_roles')) {
    let filtered = [...inMemoryCareerRoles];
    if (params.length > 0 && typeof params[0] === 'string' && params[0].startsWith('%')) {
      const term = params[0].replace(/%/g, '').toLowerCase();
      filtered = filtered.filter(c => c.title.toLowerCase().includes(term) || c.domain.toLowerCase().includes(term));
    }
    return { rows: [{ count: filtered.length }] };
  }

  // 22. Career roles list
  if (normalized.includes('from career_roles') && !normalized.includes('where')) {
    let filtered = [...inMemoryCareerRoles];
    filtered.sort((a, b) => a.title.localeCompare(b.title));
    const limit = params[params.length - 2] || 20;
    const offset = params[params.length - 1] || 0;
    return { rows: filtered.slice(offset, offset + limit) };
  }

  // 23. Single career role
  if (normalized.includes('from career_roles') && normalized.includes('where')) {
    const identifier = params[0];
    const norm = String(identifier || '').toLowerCase();
    const role = inMemoryCareerRoles.find(
      r => r.id === identifier || r.slug === identifier || (r.title && r.title.toLowerCase() === norm)
    );
    return { rows: role ? [role] : [] };
  }

  // Moderation Handlers
  if (normalized.includes('from content_moderation') && !normalized.startsWith('delete') && !normalized.startsWith('update')) {
    let list = inMemoryContentModeration.map(m => ({ ...m }));
    if (normalized.includes('where id = $1')) {
      list = list.filter(m => m.id === params[0]);
    } else if (normalized.includes('where status = $1')) {
      list = list.filter(m => m.status.toUpperCase() === params[0].toUpperCase());
    }
    return { rows: list };
  }

  if (normalized.startsWith('insert into content_moderation')) {
    const newMod = {
      id: crypto.randomUUID(),
      entity_type: params[0],
      entity_id: params[1],
      reported_by: params[2] || null,
      reason: params[3] || 'Content Flagged',
      description: params[4] || '',
      status: 'PENDING',
      moderation_notes: null,
      moderated_by: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryContentModeration.unshift(newMod);
    return { rows: [{ ...newMod }] };
  }

  if (normalized.startsWith('update content_moderation')) {
    const id = params[params.length - 1];
    const mod = inMemoryContentModeration.find(m => m.id === id);
    if (mod) {
      if (params[0] !== undefined) mod.status = params[0];
      if (params[1] !== undefined) mod.moderation_notes = params[1];
      if (params[2] !== undefined) mod.moderated_by = params[2];
      mod.updated_at = new Date().toISOString();
      return { rows: [{ ...mod }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // --- NOTIFICATIONS & PREFERENCES (Phase 19) ---

  // Select Notifications Count
  if (normalized.includes('from notifications') && normalized.includes('count(*)')) {
    const userId = params[0];
    let list = inMemoryNotifications.filter(n => n.user_id === userId);
    if (normalized.includes('is_read = false') || normalized.includes('is_read = $2')) {
      const isReadVal = normalized.includes('is_read = false') ? false : params[1];
      list = list.filter(n => n.is_read === isReadVal);
    }
    return { rows: [{ count: list.length }] };
  }

  // Select Notifications
  if (normalized.includes('from notifications') && !normalized.startsWith('delete') && !normalized.startsWith('update')) {
    const userId = params[0];
    let list = inMemoryNotifications.filter(n => n.user_id === userId);
    if (normalized.includes('where id = $1')) {
      const found = inMemoryNotifications.find(n => n.id === params[0]);
      return { rows: found ? [{ ...found }] : [] };
    }
    if (normalized.includes('is_read = $2')) {
      list = list.filter(n => n.is_read === params[1]);
    }
    if (normalized.includes('type = $2') || normalized.includes('type = $3')) {
      const typeParam = params.find(p => typeof p === 'string' && ['APPLICATION_DEADLINE', 'INTERVIEW_REMINDER', 'JOB_MATCH', 'ROADMAP_TASK', 'ASSESSMENT_RESULT', 'SKILL_MILESTONE'].includes(p));
      if (typeParam) list = list.filter(n => n.type === typeParam);
    }
    list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return { rows: list.map(n => ({ ...n })) };
  }

  // Insert Notification
  if (normalized.startsWith('insert into notifications')) {
    const newNotif = {
      id: crypto.randomUUID(),
      user_id: params[0],
      title: params[1],
      message: params[2],
      type: params[3] || 'SYSTEM',
      delivery_channel: params[4] || 'IN_APP',
      action_url: params[5] || null,
      metadata: typeof params[6] === 'string' ? JSON.parse(params[6] || '{}') : (params[6] || {}),
      is_read: false,
      read_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryNotifications.unshift(newNotif);
    return { rows: [{ ...newNotif }] };
  }

  // Update Notification (Mark Single or Mark All As Read)
  if (normalized.startsWith('update notifications')) {
    if (normalized.includes('where id = $1')) {
      const notifId = params[0];
      const userId = params[1];
      const notif = inMemoryNotifications.find(n => n.id === notifId && (!userId || n.user_id === userId));
      if (notif) {
        notif.is_read = true;
        notif.read_at = new Date().toISOString();
        notif.updated_at = new Date().toISOString();
        return { rows: [{ ...notif }], rowCount: 1 };
      }
      return { rows: [], rowCount: 0 };
    } else {
      const userId = params[0];
      let count = 0;
      inMemoryNotifications.forEach(n => {
        if (n.user_id === userId && !n.is_read) {
          n.is_read = true;
          n.read_at = new Date().toISOString();
          n.updated_at = new Date().toISOString();
          count++;
        }
      });
      return { rows: [], rowCount: count };
    }
  }

  // Delete Notification
  if (normalized.startsWith('delete from notifications')) {
    const notifId = params[0];
    const userId = params[1];
    const idx = inMemoryNotifications.findIndex(n => n.id === notifId && (!userId || n.user_id === userId));
    if (idx !== -1) {
      const removed = inMemoryNotifications.splice(idx, 1)[0];
      return { rows: [removed], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // Notification Preferences
  if (normalized.includes('from notification_preferences')) {
    const userId = params[0];
    let pref = inMemoryNotificationPreferences.find(p => p.user_id === userId);
    if (!pref) {
      pref = {
        id: crypto.randomUUID(),
        user_id: userId,
        email_enabled: true,
        in_app_enabled: true,
        application_deadlines: true,
        interview_reminders: true,
        job_matches: true,
        roadmap_tasks: true,
        assessment_results: true,
        skill_milestones: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      inMemoryNotificationPreferences.push(pref);
    }
    return { rows: [{ ...pref }] };
  }

  if (normalized.startsWith('insert into notification_preferences')) {
    const pref = {
      id: crypto.randomUUID(),
      user_id: params[0],
      email_enabled: params[1] !== undefined ? params[1] : true,
      in_app_enabled: params[2] !== undefined ? params[2] : true,
      application_deadlines: params[3] !== undefined ? params[3] : true,
      interview_reminders: params[4] !== undefined ? params[4] : true,
      job_matches: params[5] !== undefined ? params[5] : true,
      roadmap_tasks: params[6] !== undefined ? params[6] : true,
      assessment_results: params[7] !== undefined ? params[7] : true,
      skill_milestones: params[8] !== undefined ? params[8] : true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryNotificationPreferences.push(pref);
    return { rows: [{ ...pref }] };
  }

  if (normalized.startsWith('update notification_preferences')) {
    const userId = params[params.length - 1];
    let pref = inMemoryNotificationPreferences.find(p => p.user_id === userId);
    if (!pref) {
      pref = {
        id: crypto.randomUUID(),
        user_id: userId,
        email_enabled: true,
        in_app_enabled: true,
        application_deadlines: true,
        interview_reminders: true,
        job_matches: true,
        roadmap_tasks: true,
        assessment_results: true,
        skill_milestones: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      inMemoryNotificationPreferences.push(pref);
    }
    if (params[0] !== undefined) pref.email_enabled = params[0];
    if (params[1] !== undefined) pref.in_app_enabled = params[1];
    if (params[2] !== undefined) pref.application_deadlines = params[2];
    if (params[3] !== undefined) pref.interview_reminders = params[3];
    if (params[4] !== undefined) pref.job_matches = params[4];
    if (params[5] !== undefined) pref.roadmap_tasks = params[5];
    if (params[6] !== undefined) pref.assessment_results = params[6];
    if (params[7] !== undefined) pref.skill_milestones = params[7];
    pref.updated_at = new Date().toISOString();
    return { rows: [{ ...pref }], rowCount: 1 };
  }

  // Phase 20: Career Analytics & Historical Snapshots
  if (normalized.includes('from career_readiness_history')) {
    const profileId = params[0];
    const list = inMemoryCareerReadinessHistory
      .filter(h => h.student_profile_id === profileId)
      .sort((a, b) => new Date(a.recorded_at) - new Date(b.recorded_at));
    return { rows: list.map(r => ({ ...r })) };
  }

  if (normalized.startsWith('insert into career_readiness_history')) {
    const item = {
      id: crypto.randomUUID(),
      student_profile_id: params[0],
      score: parseFloat(params[1]) || 0,
      milestone: params[2] || 'Milestone Recorded',
      breakdown: typeof params[3] === 'string' ? JSON.parse(params[3]) : (params[3] || {}),
      recorded_at: params[4] || new Date().toISOString(),
    };
    inMemoryCareerReadinessHistory.push(item);
    return { rows: [{ ...item }] };
  }

  if (normalized.includes('from skill_progress_history')) {
    const profileId = params[0];
    const list = inMemorySkillProgressHistory
      .filter(h => h.student_profile_id === profileId)
      .sort((a, b) => new Date(a.recorded_at) - new Date(b.recorded_at));
    return { rows: list.map(r => ({ ...r })) };
  }

  if (normalized.startsWith('insert into skill_progress_history')) {
    const item = {
      id: crypto.randomUUID(),
      student_profile_id: params[0],
      skill_name: params[1],
      old_proficiency: params[2],
      new_proficiency: params[3],
      trigger_event: params[4],
      recorded_at: params[5] || new Date().toISOString(),
    };
    inMemorySkillProgressHistory.push(item);
    return { rows: [{ ...item }] };
  }

  // 24. Career role skills junction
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

  
  // --- RESUME & RESUME ANALYSIS (Phase 6) ---

  // 25. INSERT INTO resumes
  if (normalized.includes('insert into resumes')) {
    const resume = {
      id: crypto.randomUUID(),
      student_profile_id: params[0],
      file_name: params[1],
      original_name: params[2],
      file_url: params[3],
      file_type: params[4],
      file_size: params[5],
      raw_text: params[6],
      status: params[7] || 'PARSED',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryResumes.push(resume);
    return { rows: [{ ...resume }] };
  }

  // 26. INSERT INTO resume_analysis
  if (normalized.includes('insert into resume_analysis')) {
    const analysis = {
      id: crypto.randomUUID(),
      resume_id: params[0],
      student_profile_id: params[1],
      name: params[2] || '',
      email: params[3] || '',
      phone: params[4] || '',
      education: typeof params[5] === 'string' ? JSON.parse(params[5]) : (params[5] || []),
      skills: typeof params[6] === 'string' ? JSON.parse(params[6]) : (params[6] || []),
      experience: typeof params[7] === 'string' ? JSON.parse(params[7]) : (params[7] || []),
      projects: typeof params[8] === 'string' ? JSON.parse(params[8]) : (params[8] || []),
      certifications: typeof params[9] === 'string' ? JSON.parse(params[9]) : (params[9] || []),
      achievements: typeof params[10] === 'string' ? JSON.parse(params[10]) : (params[10] || []),
      links: typeof params[11] === 'string' ? JSON.parse(params[11]) : (params[11] || []),
      raw_parsed_data: typeof params[12] === 'string' ? JSON.parse(params[12]) : (params[12] || {}),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const existingIdx = inMemoryResumeAnalysis.findIndex(a => a.resume_id === analysis.resume_id);
    if (existingIdx !== -1) {
      inMemoryResumeAnalysis[existingIdx] = { ...inMemoryResumeAnalysis[existingIdx], ...analysis };
      return { rows: [inMemoryResumeAnalysis[existingIdx]] };
    }
    inMemoryResumeAnalysis.push(analysis);
    return { rows: [{ ...analysis }] };
  }

  // 27. UPDATE resume_analysis
  if (normalized.includes('update resume_analysis')) {
    const resumeId = params[params.length - 1];
    const existing = inMemoryResumeAnalysis.find(a => a.resume_id === resumeId);
    if (existing) {
      if (normalized.includes('overall_score')) {
        // AI Analysis Score Update
        existing.overall_score = params[0] ?? existing.overall_score;
        existing.breakdown = typeof params[1] === 'string' ? JSON.parse(params[1]) : (params[1] ?? existing.breakdown);
        existing.strengths = typeof params[2] === 'string' ? JSON.parse(params[2]) : (params[2] ?? existing.strengths);
        existing.weaknesses = typeof params[3] === 'string' ? JSON.parse(params[3]) : (params[3] ?? existing.weaknesses);
        existing.missing_skills = typeof params[4] === 'string' ? JSON.parse(params[4]) : (params[4] ?? existing.missing_skills);
        existing.recommendations = typeof params[5] === 'string' ? JSON.parse(params[5]) : (params[5] ?? existing.recommendations);
        existing.quality_assessment = params[6] ?? existing.quality_assessment;
      } else {
        existing.name = params[0] ?? existing.name;
        existing.email = params[1] ?? existing.email;
        existing.phone = params[2] ?? existing.phone;
        existing.education = typeof params[3] === 'string' ? JSON.parse(params[3]) : (params[3] ?? existing.education);
        existing.skills = typeof params[4] === 'string' ? JSON.parse(params[4]) : (params[4] ?? existing.skills);
        existing.experience = typeof params[5] === 'string' ? JSON.parse(params[5]) : (params[5] ?? existing.experience);
        existing.projects = typeof params[6] === 'string' ? JSON.parse(params[6]) : (params[6] ?? existing.projects);
        existing.certifications = typeof params[7] === 'string' ? JSON.parse(params[7]) : (params[7] ?? existing.certifications);
        existing.achievements = typeof params[8] === 'string' ? JSON.parse(params[8]) : (params[8] ?? existing.achievements);
        existing.links = typeof params[9] === 'string' ? JSON.parse(params[9]) : (params[9] ?? existing.links);
        existing.raw_parsed_data = typeof params[10] === 'string' ? JSON.parse(params[10]) : (params[10] ?? existing.raw_parsed_data);
      }
      existing.updated_at = new Date().toISOString();
      return { rows: [{ ...existing }] };
    }
    return { rows: [] };
  }

  // 28. UPDATE resumes SET status = ...
  if (normalized.startsWith('update resumes')) {
    const resumeId = params[params.length - 1];
    let status = 'PARSED';
    if (params.length > 1) {
      status = params[0];
    } else if (normalized.includes("'processing'")) {
      status = 'PROCESSING';
    } else if (normalized.includes("'failed'")) {
      status = 'FAILED';
    }
    const existing = inMemoryResumes.find(r => r.id === resumeId);
    if (existing) {
      existing.status = status;
      existing.updated_at = new Date().toISOString();
      return { rows: [{ ...existing }] };
    }
    return { rows: [] };
  }

  // 29. SELECT ... FROM resumes JOIN / WHERE id = $1
  if (normalized.startsWith('select') && normalized.includes('from resumes') && (normalized.includes('where r.id = $1') || normalized.includes('where id = $1'))) {
    const resumeId = params[0];
    const studentProfileId = params[1];
    const resume = inMemoryResumes.find(r => r.id === resumeId && (!studentProfileId || r.student_profile_id === studentProfileId));
    if (!resume) return { rows: [] };

    const analysis = inMemoryResumeAnalysis.find(a => a.resume_id === resume.id) || null;
    return {
      rows: [
        {
          ...resume,
          analysis,
        },
      ],
    };
  }

  // 30. SELECT ... FROM resumes WHERE student_profile_id = $1
  if (normalized.startsWith('select') && normalized.includes('from resumes') && normalized.includes('student_profile_id')) {
    const profileId = params[0];
    const matched = inMemoryResumes.filter(r => r.student_profile_id === profileId);
    matched.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const enriched = matched.map(r => {
      const analysis = inMemoryResumeAnalysis.find(a => a.resume_id === r.id) || null;
      return {
        ...r,
        analysis,
      };
    });
    return { rows: enriched };
  }

  // 31. SELECT ... FROM resume_analysis WHERE resume_id = $1
  if (normalized.startsWith('select') && normalized.includes('from resume_analysis') && normalized.includes('where resume_id = $1')) {
    const resumeId = params[0];
    const analysis = inMemoryResumeAnalysis.find(a => a.resume_id === resumeId);
    return { rows: analysis ? [{ ...analysis }] : [] };
  }

  // 32. DELETE FROM resumes WHERE id = $1
  if (normalized.startsWith('delete from resumes')) {
    const resumeId = params[0];
    const profileId = params[1];
    const idx = inMemoryResumes.findIndex(r => r.id === resumeId && (!profileId || r.student_profile_id === profileId));
    if (idx !== -1) {
      const removed = inMemoryResumes.splice(idx, 1)[0];
      const aIdx = inMemoryResumeAnalysis.findIndex(a => a.resume_id === resumeId);
      if (aIdx !== -1) inMemoryResumeAnalysis.splice(aIdx, 1);
      return { rows: [removed], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 33. DELETE FROM resume_analysis WHERE resume_id = $1
  if (normalized.startsWith('delete from resume_analysis')) {
    const resumeId = params[0];
    const idx = inMemoryResumeAnalysis.findIndex(a => a.resume_id === resumeId);
    if (idx !== -1) {
      const removed = inMemoryResumeAnalysis.splice(idx, 1)[0];
      return { rows: [removed], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }


  // 34. INSERT INTO career_recommendations
  if (normalized.startsWith('insert into career_recommendations')) {
    const rec = {
      id: crypto.randomUUID(),
      student_profile_id: params[0],
      career_role_id: params[1],
      match_score: parseFloat(params[2]),
      matching_skills: typeof params[3] === 'string' ? JSON.parse(params[3]) : (params[3] || []),
      missing_skills: typeof params[4] === 'string' ? JSON.parse(params[4]) : (params[4] || []),
      why_fits: params[5] || '',
      recommended_next_step: params[6] || '',
      score_breakdown: typeof params[7] === 'string' ? JSON.parse(params[7]) : (params[7] || {}),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const existIdx = inMemoryCareerRecommendations.findIndex(
      r => r.student_profile_id === rec.student_profile_id && r.career_role_id === rec.career_role_id
    );
    if (existIdx !== -1) {
      inMemoryCareerRecommendations[existIdx] = { ...inMemoryCareerRecommendations[existIdx], ...rec, id: inMemoryCareerRecommendations[existIdx].id };
      return { rows: [inMemoryCareerRecommendations[existIdx]] };
    }
    inMemoryCareerRecommendations.push(rec);
    return { rows: [{ ...rec }] };
  }

  // 35. SELECT ... FROM career_recommendations
  if (normalized.includes('from career_recommendations') && normalized.includes('student_profile_id = $1')) {
    const profileId = params[0];
    const roleId = params[1];
    let recs = inMemoryCareerRecommendations.filter(r => r.student_profile_id === profileId && (!roleId || r.career_role_id === roleId));
    recs.sort((a, b) => b.match_score - a.match_score);
    const enriched = recs.map(r => {
      const role = SEED_CAREER_ROLES.find(cr => cr.id === r.career_role_id) || {};
      return {
        ...r,
        title: role.title || '',
        slug: role.slug || '',
        domain: role.domain || '',
        description: role.description || '',
        salary_min: role.salary_min || 0,
        salary_max: role.salary_max || 0,
        market_demand_index: role.market_demand_index || 0.85,
      };
    });
    return { rows: enriched };
  }

  // 36. DELETE FROM career_recommendations
  if (normalized.startsWith('delete from career_recommendations')) {
    const profileId = params[0];
    const initialLen = inMemoryCareerRecommendations.length;
    for (let i = inMemoryCareerRecommendations.length - 1; i >= 0; i--) {
      if (inMemoryCareerRecommendations[i].student_profile_id === profileId) {
        inMemoryCareerRecommendations.splice(i, 1);
      }
    }
    return { rowCount: initialLen - inMemoryCareerRecommendations.length };
  }

  // 37. INSERT INTO skill_gaps
  if (normalized.startsWith('insert into skill_gaps')) {
    const gap = {
      id: crypto.randomUUID(),
      student_profile_id: params[0],
      career_role_id: params[1],
      skill_id: params[2],
      current_proficiency: params[3] || 'None',
      required_proficiency: params[4] || 'Intermediate',
      importance: params[5] || 'Critical',
      gap_severity: params[6] || 'Critical',
      is_missing: params[7] !== undefined ? Boolean(params[7]) : true,
      recommended_priority: parseInt(params[8], 10) || 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const existIdx = inMemorySkillGaps.findIndex(
      g => g.student_profile_id === gap.student_profile_id &&
           g.career_role_id === gap.career_role_id &&
           g.skill_id === gap.skill_id
    );
    if (existIdx !== -1) {
      inMemorySkillGaps[existIdx] = { ...inMemorySkillGaps[existIdx], ...gap, id: inMemorySkillGaps[existIdx].id };
      return { rows: [inMemorySkillGaps[existIdx]] };
    }
    inMemorySkillGaps.push(gap);
    return { rows: [{ ...gap }] };
  }

  // 38. SELECT ... FROM skill_gaps
  if (normalized.includes('from skill_gaps') && normalized.includes('student_profile_id = $1')) {
    const profileId = params[0];
    const roleId = params[1];
    let gaps = inMemorySkillGaps.filter(g => g.student_profile_id === profileId && (!roleId || g.career_role_id === roleId));
    gaps.sort((a, b) => a.recommended_priority - b.recommended_priority);
    const enriched = gaps.map(g => {
      const skill = SEED_SKILLS.find(s => s.id === g.skill_id) || {};
      return {
        ...g,
        skill_name: skill.name || '',
        skill_category: skill.category || '',
      };
    });
    return { rows: enriched };
  }

  // 39. DELETE FROM skill_gaps
  if (normalized.startsWith('delete from skill_gaps')) {
    const profileId = params[0];
    const roleId = params[1];
    const initialLen = inMemorySkillGaps.length;
    for (let i = inMemorySkillGaps.length - 1; i >= 0; i--) {
      if (inMemorySkillGaps[i].student_profile_id === profileId && (!roleId || inMemorySkillGaps[i].career_role_id === roleId)) {
        inMemorySkillGaps.splice(i, 1);
      }
    }
    return { rowCount: initialLen - inMemorySkillGaps.length };
  }

  // 40. SELECT ... FROM skill_prerequisites
  if (normalized.includes('from skill_prerequisites')) {
    const list = (SEED_SKILL_PREREQUISITES || []).map(p => {
      const s1 = SEED_SKILLS.find(s => s.name === p.skill_name) || {};
      const s2 = SEED_SKILLS.find(s => s.name === p.prerequisite_name) || {};
      return {
        id: crypto.randomUUID(),
        skill_id: s1.id || '',
        skill_name: p.skill_name,
        prerequisite_skill_id: s2.id || '',
        prerequisite_name: p.prerequisite_name,
        relationship_type: p.relationship_type,
        description: p.description,
      };
    });
    return { rows: list };
  }


  // 41. INSERT INTO learning_roadmaps
  if (normalized.startsWith('insert into learning_roadmaps')) {
    const roadmap = {
      id: params[0] || crypto.randomUUID(),
      student_profile_id: params[1],
      career_role_id: params[2],
      title: params[3],
      description: params[4] || '',
      target_role_title: params[5] || '',
      target_role_domain: params[6] || '',
      total_items: parseInt(params[7], 10) || 0,
      completed_items: parseInt(params[8], 10) || 0,
      in_progress_items: parseInt(params[9], 10) || 0,
      total_estimated_hours: parseInt(params[10], 10) || 0,
      completed_hours: parseInt(params[11], 10) || 0,
      progress_percentage: parseFloat(params[12]) || 0.0,
      career_readiness_score: parseFloat(params[13]) || 0.0,
      status: params[14] || 'ACTIVE',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryLearningRoadmaps.push(roadmap);
    return { rows: [{ ...roadmap }] };
  }

  // 42. SELECT ... FROM learning_roadmaps
  if (normalized.includes('from learning_roadmaps')) {
    // If querying by id:
    if (normalized.includes('where id = $1')) {
      const found = inMemoryLearningRoadmaps.find(r => r.id === params[0]);
      return { rows: found ? [{ ...found }] : [] };
    }
    // If querying active roadmap by student_profile_id:
    if (normalized.includes('student_profile_id = $1')) {
      const profileId = params[0];
      const active = inMemoryLearningRoadmaps
        .filter(r => r.student_profile_id === profileId && r.status === 'ACTIVE')
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
      return { rows: active ? [{ ...active }] : [] };
    }
    return { rows: [...inMemoryLearningRoadmaps] };
  }

  // 43. UPDATE learning_roadmaps
  if (normalized.startsWith('update learning_roadmaps')) {
    // Check if archiving by student_profile_id:
    if (normalized.includes('set status = $1') && normalized.includes('where student_profile_id = $2')) {
      const status = params[0];
      const profileId = params[1];
      let count = 0;
      for (const r of inMemoryLearningRoadmaps) {
        if (r.student_profile_id === profileId) {
          r.status = status;
          r.updated_at = new Date().toISOString();
          count++;
        }
      }
      return { rowCount: count, rows: [] };
    }
    // Update roadmap progress metrics by id:
    // SET completed_items = $1, in_progress_items = $2, completed_hours = $3, progress_percentage = $4, career_readiness_score = $5, status = $6 ... WHERE id = $7
    const id = params[params.length - 1];
    const r = inMemoryLearningRoadmaps.find(item => item.id === id);
    if (r) {
      if (params.length >= 7) {
        r.completed_items = parseInt(params[0], 10);
        r.in_progress_items = parseInt(params[1], 10);
        r.completed_hours = parseInt(params[2], 10);
        r.progress_percentage = parseFloat(params[3]);
        r.career_readiness_score = parseFloat(params[4]);
        r.status = params[5] || r.status;
      }
      r.updated_at = new Date().toISOString();
      return { rows: [{ ...r }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 44. INSERT INTO roadmap_items
  if (normalized.startsWith('insert into roadmap_items')) {
    const safeParse = (val, def) => {
      if (!val) return def;
      if (typeof val === 'string') {
        try { return JSON.parse(val); } catch { return def; }
      }
      return val;
    };
    const item = {
      id: params[0] || crypto.randomUUID(),
      roadmap_id: params[1],
      skill_id: params[2],
      phase_number: parseInt(params[3], 10) || 1,
      title: params[4],
      skill_name: params[5],
      category: params[6] || 'Core',
      description: params[7] || '',
      prerequisites: safeParse(params[8], []),
      difficulty: params[9] || 'Intermediate',
      estimated_hours: parseInt(params[10], 10) || 20,
      learning_objectives: safeParse(params[11], []),
      practice_task: params[12] || '',
      assessment: safeParse(params[13], {}),
      project: safeParse(params[14], {}),
      status: params[15] || 'NOT_STARTED',
      started_at: params[16] || null,
      completed_at: params[17] || null,
      notes: params[18] || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryRoadmapItems.push(item);
    return { rows: [{ ...item }] };
  }

  // 45. SELECT ... FROM roadmap_items
  if (normalized.includes('from roadmap_items')) {
    if (normalized.includes('where id = $1')) {
      const found = inMemoryRoadmapItems.find(i => i.id === params[0]);
      return { rows: found ? [{ ...found }] : [] };
    }
    if (normalized.includes('roadmap_id = $1')) {
      const rId = params[0];
      const items = inMemoryRoadmapItems
        .filter(i => i.roadmap_id === rId)
        .sort((a, b) => a.phase_number - b.phase_number);
      return { rows: items.map(i => ({ ...i })) };
    }
    return { rows: inMemoryRoadmapItems.map(i => ({ ...i })) };
  }

  // 46. UPDATE roadmap_items
  if (normalized.startsWith('update roadmap_items')) {
    // SET status = $1, started_at = $2, completed_at = $3, notes = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5
    const status = params[0];
    const startedAt = params[1];
    const completedAt = params[2];
    const notes = params[3];
    const id = params[4] || params[params.length - 1];

    const item = inMemoryRoadmapItems.find(i => i.id === id);
    if (item) {
      item.status = status || item.status;
      if (startedAt !== undefined) item.started_at = startedAt;
      if (completedAt !== undefined) item.completed_at = completedAt;
      if (notes !== undefined) item.notes = notes;
      item.updated_at = new Date().toISOString();
      return { rows: [{ ...item }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 47. DELETE FROM roadmap_items
  if (normalized.startsWith('delete from roadmap_items')) {
    const roadmapId = params[0];
    const initialLen = inMemoryRoadmapItems.length;
    for (let i = inMemoryRoadmapItems.length - 1; i >= 0; i--) {
      if (inMemoryRoadmapItems[i].roadmap_id === roadmapId) {
        inMemoryRoadmapItems.splice(i, 1);
      }
    }
    return { rowCount: initialLen - inMemoryRoadmapItems.length };
  }
  // --- SKILL ASSESSMENTS (Phase 11) ---

  // 48. INSERT INTO skill_assessments
  if (normalized.startsWith('insert into skill_assessments')) {
    const safeParse = (val, def) => {
      if (!val) return def;
      if (typeof val === 'string') {
        try { return JSON.parse(val); } catch { return def; }
      }
      return val;
    };
    const assessment = {
      id: params[0] || crypto.randomUUID(),
      student_profile_id: params[1],
      skill_id: params[2],
      skill_name: params[3],
      status: params[4] || 'IN_PROGRESS',
      current_difficulty: params[5] || 'Medium',
      score_percentage: parseFloat(params[6] || 0),
      total_questions: parseInt(params[7] || 0, 10),
      correct_answers: parseInt(params[8] || 0, 10),
      passed: Boolean(params[9]),
      proficiency_awarded: params[10] || null,
      time_taken_seconds: parseInt(params[11] || 0, 10),
      difficulty_progression: safeParse(params[12], []),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemorySkillAssessments.push(assessment);
    return { rows: [{ ...assessment }] };
  }

  // 49. SELECT ... FROM skill_assessments
  if (normalized.includes('from skill_assessments')) {
    if (normalized.includes('where id = $1')) {
      const found = inMemorySkillAssessments.find(a => a.id === params[0]);
      return { rows: found ? [{ ...found }] : [] };
    }
    if (normalized.includes('student_profile_id = $1')) {
      const list = inMemorySkillAssessments
        .filter(a => a.student_profile_id === params[0])
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { rows: list.map(a => ({ ...a })) };
    }
    return { rows: inMemorySkillAssessments.map(a => ({ ...a })) };
  }

  // 50. UPDATE skill_assessments
  if (normalized.startsWith('update skill_assessments')) {
    const id = params[params.length - 1];
    const assessment = inMemorySkillAssessments.find(a => a.id === id);
    if (assessment) {
      if (normalized.includes('current_difficulty = $1') && normalized.includes('difficulty_progression = $2')) {
        assessment.current_difficulty = params[0];
        assessment.difficulty_progression = typeof params[1] === 'string' ? JSON.parse(params[1]) : params[1];
        if (params[2] !== undefined) assessment.total_questions = parseInt(params[2], 10);
        if (params[3] !== undefined) assessment.correct_answers = parseInt(params[3], 10);
        if (params[4] !== undefined) assessment.time_taken_seconds = parseInt(params[4], 10);
      } else if (normalized.includes('status = $1') && normalized.includes('score_percentage = $2')) {
        // Complete assessment update
        assessment.status = params[0];
        assessment.score_percentage = parseFloat(params[1]);
        assessment.passed = Boolean(params[2]);
        assessment.proficiency_awarded = params[3];
        assessment.time_taken_seconds = parseInt(params[4] || 0, 10);
        if (params.length >= 8) {
          assessment.total_questions = parseInt(params[5] || assessment.total_questions || 0, 10);
          assessment.correct_answers = parseInt(params[6] || 0, 10);
        }
      }
      assessment.updated_at = new Date().toISOString();
      return { rows: [{ ...assessment }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 51. INSERT INTO assessment_answers
  if (normalized.startsWith('insert into assessment_answers')) {
    const safeParse = (val, def) => {
      if (!val) return def;
      if (typeof val === 'string') {
        try { return JSON.parse(val); } catch { return def; }
      }
      return val;
    };
    const answer = {
      id: crypto.randomUUID(),
      assessment_id: params[0],
      question_id: params[1],
      question_text: params[2],
      question_type: params[3],
      difficulty: params[4],
      user_answer: safeParse(params[5], params[5]),
      correct_answer: safeParse(params[6], params[6]),
      is_correct: Boolean(params[7]),
      points_earned: parseInt(params[8] || 0, 10),
      time_spent_seconds: parseInt(params[9] || 0, 10),
      explanation: params[10] || '',
      created_at: new Date().toISOString(),
    };
    inMemoryAssessmentAnswers.push(answer);
    return { rows: [{ ...answer }] };
  }

  // 52. SELECT ... FROM assessment_answers
  if (normalized.includes('from assessment_answers')) {
    if (normalized.includes('assessment_id = $1')) {
      const list = inMemoryAssessmentAnswers.filter(a => a.assessment_id === params[0]);
      return { rows: list.map(a => ({ ...a })) };
    }
    return { rows: inMemoryAssessmentAnswers.map(a => ({ ...a })) };
  }

  // --- PROJECTS (Phase 12) ---

  // 53. INSERT INTO projects
  if (normalized.startsWith('insert into projects')) {
    const safeParse = (val, def) => {
      if (!val) return def;
      if (typeof val === 'string') {
        try { return JSON.parse(val); } catch { return def; }
      }
      return val;
    };
    const proj = {
      id: params[0] || crypto.randomUUID(),
      student_profile_id: params[1],
      title: params[2],
      problem_statement: params[3],
      difficulty: params[4] || 'Intermediate',
      skills_learned: safeParse(params[5], []),
      technology_stack: safeParse(params[6], []),
      milestones: safeParse(params[7], []),
      expected_outcome: params[8] || '',
      career_relevance: safeParse(params[9], {}),
      career_role_title: params[10] || '',
      match_score: parseFloat(params[11] || 85.0),
      bridges_gaps: safeParse(params[12], []),
      status: params[13] || 'RECOMMENDED',
      github_url: params[14] || null,
      live_demo_url: params[15] || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryProjects.push(proj);
    return { rows: [{ ...proj }] };
  }

  // 54. SELECT ... FROM projects
  if (normalized.includes('from projects')) {
    if (normalized.includes('where id = $1 and student_profile_id = $2')) {
      const found = inMemoryProjects.find(p => p.id === params[0] && p.student_profile_id === params[1]);
      return { rows: found ? [{ ...found }] : [] };
    }
    if (normalized.includes('where id = $1')) {
      const found = inMemoryProjects.find(p => p.id === params[0]);
      return { rows: found ? [{ ...found }] : [] };
    }
    if (normalized.includes('student_profile_id = $1')) {
      const list = inMemoryProjects
        .filter(p => p.student_profile_id === params[0])
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { rows: list.map(p => ({ ...p })) };
    }
    return { rows: inMemoryProjects.map(p => ({ ...p })) };
  }

  // 55. UPDATE projects
  if (normalized.startsWith('update projects')) {
    const id = params[params.length - 1];
    const proj = inMemoryProjects.find(p => p.id === id);
    if (proj) {
      if (normalized.includes('status = $1')) {
        proj.status = params[0] || proj.status;
        if (params[1] !== undefined) proj.github_url = params[1];
        if (params[2] !== undefined) proj.live_demo_url = params[2];
      }
      proj.updated_at = new Date().toISOString();
      return { rows: [{ ...proj }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 56. DELETE FROM projects WHERE student_profile_id = $1
  if (normalized.startsWith('delete from projects')) {
    const profileId = params[0];
    const initialLen = inMemoryProjects.length;
    for (let i = inMemoryProjects.length - 1; i >= 0; i--) {
      if (inMemoryProjects[i].student_profile_id === profileId) {
        inMemoryProjects.splice(i, 1);
      }
    }
    return { rowCount: initialLen - inMemoryProjects.length };
  }

  
  // --- JOBS & JOB SKILLS (Phase 13) ---

  // 57. INSERT INTO jobs
  if (normalized.startsWith('insert into jobs')) {
    const safeParse = (val, def) => {
      if (!val) return def;
      if (typeof val === 'string') {
        try { return JSON.parse(val); } catch { return def; }
      }
      return val;
    };
    const newJob = {
      id: crypto.randomUUID(),
      recruiter_profile_id: params[0] || null,
      company_id: params[1] || null,
      career_role_id: params[2] || null,
      title: params[3],
      career_role_title: params[4] || '',
      company_name: params[5] || 'Tech Company',
      company_logo_url: params[6] || null,
      description: params[7] || '',
      responsibilities: safeParse(params[8], []),
      requirements: safeParse(params[9], []),
      location: params[10] || 'San Francisco, CA',
      work_mode: params[11] || 'Hybrid',
      experience_level: params[12] || 'Mid-level',
      min_experience_years: parseInt(params[13] || 0, 10),
      salary_min: parseFloat(params[14] || 0),
      salary_max: parseFloat(params[15] || 0),
      salary_currency: params[16] || 'USD',
      benefits: safeParse(params[17], []),
      status: params[18] || 'OPEN',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryJobs.unshift(newJob);
    return { rows: [{ ...newJob }] };
  }

  // 58. INSERT INTO job_skills
  if (normalized.startsWith('insert into job_skills')) {
    const newSkill = {
      id: crypto.randomUUID(),
      job_id: params[0],
      skill_id: params[1] || null,
      skill_name: params[2],
      importance: params[3] || 'High',
      required_proficiency: params[4] || 'Intermediate',
      created_at: new Date().toISOString(),
    };
    inMemoryJobSkills.push(newSkill);
    return { rows: [{ ...newSkill }] };
  }

  // 59. SELECT ... FROM jobs
  if (normalized.includes('from jobs') && !normalized.startsWith('delete')) {
    if (normalized.includes('where id = $1') || normalized.includes('where j.id = $1')) {
      const found = inMemoryJobs.find(j => j.id === params[0]);
      return { rows: found ? [{ ...found }] : [] };
    }
    if (normalized.includes('recruiter_profile_id = $1') || normalized.includes('company_name = $2')) {
      const recId = params[0];
      const compName = params[1] || '';
      const matched = inMemoryJobs.filter(j => j.recruiter_profile_id === recId || (compName && j.company_name?.toLowerCase() === compName.toLowerCase()));
      return { rows: matched.map(j => ({ ...j })) };
    }
    if (normalized.includes('where status = $1')) {
      const matched = inMemoryJobs.filter(j => j.status === params[0]);
      return { rows: matched.map(j => ({ ...j })) };
    }
    return { rows: inMemoryJobs.map(j => ({ ...j })) };
  }

  // 60. SELECT ... FROM job_skills
  if (normalized.includes('from job_skills') && !normalized.startsWith('delete')) {
    if (normalized.includes('where job_id = $1') || normalized.includes('where js.job_id = $1')) {
      const matched = inMemoryJobSkills.filter(js => js.job_id === params[0]);
      return { rows: matched.map(js => ({ ...js })) };
    }
    if (normalized.includes('job_id = any($1)') || normalized.includes('job_id in')) {
      const ids = Array.isArray(params[0]) ? params[0] : [params[0]];
      const matched = inMemoryJobSkills.filter(js => ids.includes(js.job_id));
      return { rows: matched.map(js => ({ ...js })) };
    }
    return { rows: inMemoryJobSkills.map(js => ({ ...js })) };
  }

  // 61. UPDATE jobs
  if (normalized.startsWith('update jobs')) {
    const id = params[params.length - 1];
    const job = inMemoryJobs.find(j => j.id === id);
    if (!job) return { rows: [], rowCount: 0 };

    const setPart = text.substring(text.toLowerCase().indexOf('set') + 3, text.toLowerCase().indexOf('where')).trim();
    const clauses = setPart.split(',').map(c => c.trim());

    clauses.forEach((clause) => {
      const match = clause.match(/^([a-zA-Z0-9_]+)\s*=\s*\$([0-9]+)$/);
      if (match) {
        const col = match[1];
        const pIndex = parseInt(match[2], 10) - 1;
        let val = params[pIndex];
        if (col === 'salary_min' || col === 'salary_max') val = parseFloat(val);
        if (col === 'min_experience_years') val = parseInt(val, 10);
        if (['responsibilities', 'requirements', 'benefits'].includes(col) && typeof val === 'string') {
          try { val = JSON.parse(val); } catch { val = []; }
        }
        job[col] = val;
      }
    });

    job.updated_at = new Date().toISOString();
    return { rows: [{ ...job }], rowCount: 1 };
  }

  // 62. DELETE FROM jobs
  if (normalized.startsWith('delete from jobs')) {
    const id = params[0];
    const idx = inMemoryJobs.findIndex(j => j.id === id);
    if (idx !== -1) {
      inMemoryJobs.splice(idx, 1);
      for (let i = inMemoryJobSkills.length - 1; i >= 0; i--) {
        if (inMemoryJobSkills[i].job_id === id) {
          inMemoryJobSkills.splice(i, 1);
        }
      }
      return { rowCount: 1 };
    }
    return { rowCount: 0 };
  }

  
  // --- JOB APPLICATIONS (Phase 14) ---

  // 63. INSERT INTO job_applications
  if (normalized.startsWith('insert into job_applications')) {
    const newApp = {
      id: crypto.randomUUID(),
      student_profile_id: params[0],
      job_id: params[1] || null,
      company_name: params[2],
      role_title: params[3],
      location: params[4] || null,
      salary_range: params[5] || null,
      status: params[6] || 'APPLIED',
      applied_date: params[7] || (params[6] === 'SAVED' ? null : new Date().toISOString().split('T')[0]),
      deadline: params[8] || null,
      interview_date: params[9] || null,
      notes: params[10] || '',
      job_url: params[11] || null,
      contact_person: params[12] || null,
      contact_email: params[13] || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryJobApplications.unshift(newApp);
    return { rows: [{ ...newApp }] };
  }

  // 64. SELECT ... FROM job_applications
  if (normalized.includes('from job_applications') && !normalized.startsWith('delete')) {
    if (normalized.includes('where id = $1 and student_profile_id = $2')) {
      const found = inMemoryJobApplications.find(a => a.id === params[0] && a.student_profile_id === params[1]);
      return { rows: found ? [{ ...found }] : [] };
    }
    if (normalized.includes('where id = $1')) {
      const found = inMemoryJobApplications.find(a => a.id === params[0]);
      return { rows: found ? [{ ...found }] : [] };
    }
    if (normalized.includes('job_id = $1')) {
      const matched = inMemoryJobApplications.filter(a => a.job_id === params[0]);
      return { rows: matched.map(a => ({ ...a })) };
    }
    if (normalized.includes('student_profile_id = $1')) {
      const matched = inMemoryJobApplications
        .filter(a => a.student_profile_id === params[0])
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
      return { rows: matched.map(a => ({ ...a })) };
    }
    return { rows: inMemoryJobApplications.map(a => ({ ...a })) };
  }

  // 65. UPDATE job_applications
  if (normalized.startsWith('update job_applications')) {
    const id = normalized.includes('student_profile_id')
      ? params[params.length - 2]
      : params[params.length - 1];
    const app = inMemoryJobApplications.find(a => a.id === id);
    if (!app) {
      return { rows: [], rowCount: 0 };
    }

    const setPart = text.substring(text.toLowerCase().indexOf('set') + 3, text.toLowerCase().indexOf('where')).trim();
    const clauses = setPart.split(',').map(c => c.trim());

    clauses.forEach((clause) => {
      const match = clause.match(/^([a-zA-Z0-9_]+)\s*=\s*\$([0-9]+)$/);
      if (match) {
        const col = match[1];
        const pIndex = parseInt(match[2], 10) - 1;
        app[col] = params[pIndex];
      }
    });

    app.updated_at = new Date().toISOString();
    return { rows: [{ ...app }], rowCount: 1 };
  }

  // 66. DELETE FROM job_applications
  if (normalized.startsWith('delete from job_applications')) {
    const id = params[0];
    const profileId = params[1];
    const idx = inMemoryJobApplications.findIndex(a => a.id === id && (!profileId || a.student_profile_id === profileId));
    if (idx !== -1) {
      inMemoryJobApplications.splice(idx, 1);
      return { rowCount: 1 };
    }
    return { rowCount: 0 };
  }

  
  // --- AI MOCK INTERVIEWS (Phase 15) ---

  // 67. INSERT INTO mock_interviews
  if (normalized.startsWith('insert into mock_interviews')) {
    const safeParse = (val, def = {}) => {
      if (!val) return def;
      if (typeof val === 'string') {
        try { return JSON.parse(val); } catch { return def; }
      }
      return val;
    };
    const newInterview = {
      id: crypto.randomUUID(),
      student_profile_id: params[0],
      role_title: params[1],
      experience_level: params[2] || 'Intermediate',
      interview_type: params[3] || 'Technical',
      total_questions: parseInt(params[4] || 5, 10),
      current_question_index: parseInt(params[5] || 0, 10),
      status: params[6] || 'IN_PROGRESS',
      overall_score: params[7] ? parseFloat(params[7]) : null,
      evaluation_summary: safeParse(params[8], {}),
      started_at: new Date().toISOString(),
      completed_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryMockInterviews.unshift(newInterview);
    return { rows: [{ ...newInterview }] };
  }

  // 68. INSERT INTO interview_qa_records
  if (normalized.startsWith('insert into interview_qa_records')) {
    const safeParse = (val, def = []) => {
      if (!val) return def;
      if (typeof val === 'string') {
        try { return JSON.parse(val); } catch { return def; }
      }
      return val;
    };
    const newQA = {
      id: crypto.randomUUID(),
      mock_interview_id: params[0],
      question_index: parseInt(params[1] || 0, 10),
      question: params[2],
      question_type: params[3] || 'Technical',
      expected_concepts: safeParse(params[4], []),
      student_answer: params[5] || null,
      student_answered_at: params[6] || null,
      duration_seconds: parseInt(params[7] || 0, 10),
      evaluation: safeParse(params[8], {}),
      created_at: new Date().toISOString(),
    };
    inMemoryInterviewQARecords.push(newQA);
    return { rows: [{ ...newQA }] };
  }

  // 69. SELECT ... FROM mock_interviews
  if (normalized.includes('from mock_interviews') && !normalized.startsWith('delete')) {
    if (normalized.includes('where id = $1 and student_profile_id = $2')) {
      const found = inMemoryMockInterviews.find(m => m.id === params[0] && m.student_profile_id === params[1]);
      return { rows: found ? [{ ...found }] : [] };
    }
    if (normalized.includes('where id = $1')) {
      const found = inMemoryMockInterviews.find(m => m.id === params[0]);
      return { rows: found ? [{ ...found }] : [] };
    }
    if (normalized.includes('student_profile_id = $1 and status = $2')) {
      const matched = inMemoryMockInterviews.filter(m => m.student_profile_id === params[0] && m.status === params[1]);
      return { rows: matched.map(m => ({ ...m })) };
    }
    if (normalized.includes('student_profile_id = $1')) {
      const matched = inMemoryMockInterviews
        .filter(m => m.student_profile_id === params[0])
        .sort((a, b) => new Date(b.started_at) - new Date(a.started_at));
      return { rows: matched.map(m => ({ ...m })) };
    }
    return { rows: inMemoryMockInterviews.map(m => ({ ...m })) };
  }

  // 70. SELECT ... FROM interview_qa_records
  if (normalized.includes('from interview_qa_records') && !normalized.startsWith('delete')) {
    if (normalized.includes('mock_interview_id = $1 and question_index = $2')) {
      const found = inMemoryInterviewQARecords.find(
        qa => qa.mock_interview_id === params[0] && qa.question_index === parseInt(params[1], 10)
      );
      return { rows: found ? [{ ...found }] : [] };
    }
    if (normalized.includes('mock_interview_id = $1')) {
      const matched = inMemoryInterviewQARecords
        .filter(qa => qa.mock_interview_id === params[0])
        .sort((a, b) => a.question_index - b.question_index);
      return { rows: matched.map(qa => ({ ...qa })) };
    }
    return { rows: inMemoryInterviewQARecords.map(qa => ({ ...qa })) };
  }

  // 71. UPDATE mock_interviews
  if (normalized.startsWith('update mock_interviews')) {
    const id = normalized.includes('student_profile_id')
      ? params[params.length - 2]
      : params[params.length - 1];
    const interview = inMemoryMockInterviews.find(m => m.id === id);
    if (!interview) {
      return { rows: [], rowCount: 0 };
    }

    const setPart = text.substring(text.toLowerCase().indexOf('set') + 3, text.toLowerCase().indexOf('where')).trim();
    const clauses = setPart.split(',').map(c => c.trim());

    clauses.forEach((clause) => {
      const match = clause.match(/^([a-zA-Z0-9_]+)\s*=\s*\$([0-9]+)$/);
      if (match) {
        const col = match[1];
        const pIndex = parseInt(match[2], 10) - 1;
        let val = params[pIndex];
        if (col === 'evaluation_summary' && typeof val === 'string') {
          try { val = JSON.parse(val); } catch { val = {}; }
        }
        if (col === 'overall_score') val = val ? parseFloat(val) : null;
        if (col === 'current_question_index') val = parseInt(val, 10);
        interview[col] = val;
      }
    });

    interview.updated_at = new Date().toISOString();
    return { rows: [{ ...interview }], rowCount: 1 };
  }

  // 72. UPDATE interview_qa_records
  if (normalized.startsWith('update interview_qa_records')) {
    const qa = inMemoryInterviewQARecords.find(
      q => q.mock_interview_id === params[params.length - 2] && q.question_index === parseInt(params[params.length - 1], 10)
    ) || inMemoryInterviewQARecords.find(q => q.id === params[params.length - 1]);

    if (!qa) {
      return { rows: [], rowCount: 0 };
    }

    const setPart = text.substring(text.toLowerCase().indexOf('set') + 3, text.toLowerCase().indexOf('where')).trim();
    const clauses = setPart.split(',').map(c => c.trim());

    clauses.forEach((clause) => {
      const match = clause.match(/^([a-zA-Z0-9_]+)\s*=\s*\$([0-9]+)$/);
      if (match) {
        const col = match[1];
        const pIndex = parseInt(match[2], 10) - 1;
        let val = params[pIndex];
        if (col === 'evaluation' && typeof val === 'string') {
          try { val = JSON.parse(val); } catch { val = {}; }
        }
        if (col === 'duration_seconds') val = parseInt(val || 0, 10);
        qa[col] = val;
      }
    });

    return { rows: [{ ...qa }], rowCount: 1 };
  }

  // 73. DELETE FROM mock_interviews
  if (normalized.startsWith('delete from mock_interviews')) {
    const id = params[0];
    const profileId = params[1];
    const idx = inMemoryMockInterviews.findIndex(m => m.id === id && (!profileId || m.student_profile_id === profileId));
    if (idx !== -1) {
      inMemoryMockInterviews.splice(idx, 1);
      for (let i = inMemoryInterviewQARecords.length - 1; i >= 0; i--) {
        if (inMemoryInterviewQARecords[i].mock_interview_id === id) {
          inMemoryInterviewQARecords.splice(i, 1);
        }
      }
      return { rowCount: 1 };
    }
    return { rowCount: 0 };
  }

    // 74. INSERT INTO ai_conversations
  if (normalized.startsWith('insert into ai_conversations')) {
    const newConv = {
      id: crypto.randomUUID(),
      student_profile_id: params[0],
      title: params[1] || 'Career Advisory Chat',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryAIConversations.unshift(newConv);
    return { rows: [{ ...newConv }] };
  }

  // 75. SELECT ... FROM ai_conversations
  if (normalized.includes('from ai_conversations') && !normalized.startsWith('delete')) {
    if (normalized.includes('where id = $1 and student_profile_id = $2')) {
      const found = inMemoryAIConversations.find(c => c.id === params[0] && c.student_profile_id === params[1]);
      return { rows: found ? [{ ...found }] : [] };
    }
    if (normalized.includes('where id = $1')) {
      const found = inMemoryAIConversations.find(c => c.id === params[0]);
      return { rows: found ? [{ ...found }] : [] };
    }
    if (normalized.includes('student_profile_id = $1')) {
      const matched = inMemoryAIConversations
        .filter(c => c.student_profile_id === params[0])
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
      return { rows: matched.map(c => ({ ...c })) };
    }
    return { rows: inMemoryAIConversations.map(c => ({ ...c })) };
  }

  // 76. UPDATE ai_conversations
  if (normalized.startsWith('update ai_conversations')) {
    const id = normalized.includes('student_profile_id')
      ? params[params.length - 2]
      : params[params.length - 1];
    const conv = inMemoryAIConversations.find(c => c.id === id);
    if (!conv) return { rows: [], rowCount: 0 };

    if (normalized.includes('title = $1')) {
      conv.title = params[0] || conv.title;
    }
    conv.updated_at = new Date().toISOString();
    return { rows: [{ ...conv }], rowCount: 1 };
  }

  // 77. DELETE FROM ai_conversations
  if (normalized.startsWith('delete from ai_conversations')) {
    const id = params[0];
    const profileId = params[1];
    const idx = inMemoryAIConversations.findIndex(c => c.id === id && (!profileId || c.student_profile_id === profileId));
    if (idx !== -1) {
      inMemoryAIConversations.splice(idx, 1);
      for (let i = inMemoryAIMessages.length - 1; i >= 0; i--) {
        if (inMemoryAIMessages[i].conversation_id === id) {
          inMemoryAIMessages.splice(i, 1);
        }
      }
      return { rowCount: 1 };
    }
    return { rowCount: 0 };
  }

  // 78. INSERT INTO ai_messages
  if (normalized.startsWith('insert into ai_messages')) {
    const safeParse = (val, def = {}) => {
      if (!val) return def;
      if (typeof val === 'string') {
        try { return JSON.parse(val); } catch { return def; }
      }
      return val;
    };
    const newMsg = {
      id: crypto.randomUUID(),
      conversation_id: params[0],
      sender: params[1],
      message: params[2],
      metadata: safeParse(params[3], {}),
      created_at: new Date().toISOString(),
    };
    inMemoryAIMessages.push(newMsg);

    const conv = inMemoryAIConversations.find(c => c.id === newMsg.conversation_id);
    if (conv) conv.updated_at = new Date().toISOString();

    return { rows: [{ ...newMsg }] };
  }

  // 79. SELECT ... FROM ai_messages
  if (normalized.includes('from ai_messages') && !normalized.startsWith('delete')) {
    if (normalized.includes('conversation_id = $1')) {
      const msgs = inMemoryAIMessages
        .filter(m => m.conversation_id === params[0])
        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      return { rows: msgs.map(m => ({ ...m })) };
    }
    return { rows: inMemoryAIMessages.map(m => ({ ...m })) };
  }

  // 80. DELETE FROM ai_messages
  if (normalized.startsWith('delete from ai_messages')) {
    const convId = params[0];
    const initial = inMemoryAIMessages.length;
    for (let i = inMemoryAIMessages.length - 1; i >= 0; i--) {
      if (inMemoryAIMessages[i].conversation_id === convId) {
        inMemoryAIMessages.splice(i, 1);
      }
    }
    return { rowCount: initial - inMemoryAIMessages.length };
  }

  return { rows: [] };
}


export function getDatabaseStatus() {
  const diskEnabled = isDiskPersistenceEnabled();
  return {
    connected: isPostgresConnected,
    mode: isPostgresConnected
      ? 'PostgreSQL 16'
      : diskEnabled
      ? 'Persistent Local Store Mode'
      : 'Resilient In-Memory Schema Mode',
    host: config.db.host,
    database: config.db.database,
    persistedFile: !isPostgresConnected && diskEnabled ? STORE_FILE : null,
  };
}
