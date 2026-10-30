import { query } from '../config/db.js';
import { logger } from '../utils/logger.js';

export const VALID_STATUSES = [
  'SAVED',
  'APPLIED',
  'ASSESSMENT',
  'INTERVIEW',
  'REJECTED',
  'OFFER',
];

/**
 * Helper to retrieve student_profile_id from user_id
 */
async function getProfileId(userId) {
  const res = await query('SELECT id FROM student_profiles WHERE user_id = $1', [userId]);
  if (res.rows.length === 0) {
    const error = new Error('Student profile not found. Please complete onboarding.');
    error.statusCode = 404;
    throw error;
  }
  return res.rows[0].id;
}

/**
 * Calculates comprehensive pipeline metrics and conversion rate
 */
export function calculateStatistics(applications = []) {
  const statusCounts = {
    SAVED: 0,
    APPLIED: 0,
    ASSESSMENT: 0,
    INTERVIEW: 0,
    REJECTED: 0,
    OFFER: 0,
  };

  applications.forEach((app) => {
    const st = app.status ? app.status.toUpperCase() : 'APPLIED';
    if (statusCounts[st] !== undefined) {
      statusCounts[st]++;
    }
  });

  const totalTracked = applications.length;
  // Submissions count is everything that has been submitted beyond SAVED
  const totalSubmissions = totalTracked - statusCounts.SAVED;
  const interviewsCount = statusCounts.INTERVIEW + statusCounts.OFFER;
  const offersCount = statusCounts.OFFER;

  const conversionRate = totalSubmissions > 0
    ? parseFloat(((offersCount / totalSubmissions) * 100).toFixed(1))
    : 0.0;

  const interviewRate = totalSubmissions > 0
    ? parseFloat(((interviewsCount / totalSubmissions) * 100).toFixed(1))
    : 0.0;

  return {
    total_tracked: totalTracked,
    applications: totalSubmissions, // Total submitted applications
    interviews: statusCounts.INTERVIEW,
    offers: offersCount,
    rejected: statusCounts.REJECTED,
    saved: statusCounts.SAVED,
    assessment: statusCounts.ASSESSMENT,
    interview_stage_total: interviewsCount,
    conversion_rate: conversionRate, // % of submitted applications resulting in offers
    interview_rate: interviewRate,   // % of submitted applications reaching interview
    status_counts: statusCounts,
  };
}

/**
 * 1. Create a new job application record
 */
export async function createApplication(userId, data) {
  const profileId = await getProfileId(userId);

  const {
    job_id = null,
    company_name,
    role_title,
    location = null,
    salary_range = null,
    status = 'APPLIED',
    applied_date,
    deadline = null,
    interview_date = null,
    notes = '',
    job_url = null,
    contact_person = null,
    contact_email = null,
  } = data;

  if (!company_name || !company_name.trim()) {
    const error = new Error('Company name is required');
    error.statusCode = 400;
    throw error;
  }

  if (!role_title || !role_title.trim()) {
    const error = new Error('Role title is required');
    error.statusCode = 400;
    throw error;
  }

  const normalizedStatus = status ? status.toUpperCase() : 'APPLIED';
  if (!VALID_STATUSES.includes(normalizedStatus)) {
    const error = new Error(`Invalid status '${status}'. Must be one of: ${VALID_STATUSES.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }

  // Default applied_date for active submissions if omitted
  let finalAppliedDate = applied_date;
  if (!finalAppliedDate && normalizedStatus !== 'SAVED') {
    finalAppliedDate = new Date().toISOString().split('T')[0];
  }

  const insertSql = `
    INSERT INTO job_applications (
      student_profile_id, job_id, company_name, role_title,
      location, salary_range, status, applied_date, deadline,
      interview_date, notes, job_url, contact_person, contact_email
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
    RETURNING *
  `;

  const res = await query(insertSql, [
    profileId,
    job_id,
    company_name.trim(),
    role_title.trim(),
    location,
    salary_range,
    normalizedStatus,
    finalAppliedDate,
    deadline,
    interview_date,
    notes,
    job_url,
    contact_person,
    contact_email,
  ]);

  return res.rows[0];
}

/**
 * 2. Retrieve all job applications for student with search, filtering, sorting, and stats
 */
export async function getApplications(userId, filters = {}, sort = {}) {
  const profileId = await getProfileId(userId);

  // Fetch all applications belonging to candidate
  const res = await query(
    'SELECT * FROM job_applications WHERE student_profile_id = $1 ORDER BY updated_at DESC',
    [profileId]
  );

  const allApps = res.rows || [];

  // Compute overall pipeline statistics before filtering
  const statistics = calculateStatistics(allApps);

  // Apply filters in memory
  let filtered = [...allApps];

  // Search keyword (company, role, notes, location)
  const searchQuery = String(filters.search || filters.q || '').trim().toLowerCase();
  if (searchQuery) {
    filtered = filtered.filter((app) => {
      const comp = (app.company_name || '').toLowerCase();
      const role = (app.role_title || '').toLowerCase();
      const notes = (app.notes || '').toLowerCase();
      const loc = (app.location || '').toLowerCase();
      return comp.includes(searchQuery) || role.includes(searchQuery) || notes.includes(searchQuery) || loc.includes(searchQuery);
    });
  }

  // Filter by status
  if (filters.status && filters.status !== 'all') {
    const statuses = Array.isArray(filters.status)
      ? filters.status.map(s => s.toUpperCase())
      : filters.status.split(',').map(s => s.trim().toUpperCase());

    filtered = filtered.filter(app => statuses.includes(app.status?.toUpperCase()));
  }

  // Filter by company
  if (filters.company && filters.company !== 'all') {
    const compTerm = filters.company.toLowerCase();
    filtered = filtered.filter(app => (app.company_name || '').toLowerCase().includes(compTerm));
  }

  // Sorting
  const sortBy = filters.sort || sort.by || 'recent';
  if (sortBy === 'applied_asc') {
    filtered.sort((a, b) => new Date(a.applied_date || 0) - new Date(b.applied_date || 0));
  } else if (sortBy === 'applied_desc') {
    filtered.sort((a, b) => new Date(b.applied_date || 0) - new Date(a.applied_date || 0));
  } else if (sortBy === 'deadline_asc') {
    filtered.sort((a, b) => {
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline) - new Date(b.deadline);
    });
  } else if (sortBy === 'interview_asc') {
    filtered.sort((a, b) => {
      if (!a.interview_date) return 1;
      if (!b.interview_date) return -1;
      return new Date(a.interview_date) - new Date(b.interview_date);
    });
  } else if (sortBy === 'company_asc') {
    filtered.sort((a, b) => (a.company_name || '').localeCompare(b.company_name || ''));
  } else {
    // Default 'recent' (updated_at desc)
    filtered.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  }

  return {
    applications: filtered,
    statistics,
    count: filtered.length,
  };
}

/**
 * 3. Retrieve single job application by ID
 */
export async function getApplicationById(userId, applicationId) {
  const profileId = await getProfileId(userId);

  const res = await query(
    'SELECT * FROM job_applications WHERE id = $1 AND student_profile_id = $2',
    [applicationId, profileId]
  );

  if (res.rows.length === 0) {
    const error = new Error('Job application not found');
    error.statusCode = 404;
    throw error;
  }

  return res.rows[0];
}

/**
 * 4. Update an existing application (e.g. Kanban status drag, updating notes/interview date)
 */
export async function updateApplication(userId, applicationId, updateData) {
  const profileId = await getProfileId(userId);
  const existing = await getApplicationById(userId, applicationId);

  const allowedColumns = [
    'company_name',
    'role_title',
    'location',
    'salary_range',
    'status',
    'applied_date',
    'deadline',
    'interview_date',
    'notes',
    'job_url',
    'contact_person',
    'contact_email',
  ];

  const updatePairs = [];
  const values = [];
  let paramIndex = 1;

  for (const [key, value] of Object.entries(updateData)) {
    if (allowedColumns.includes(key) && value !== undefined) {
      if (key === 'status') {
        const norm = value.toUpperCase();
        if (!VALID_STATUSES.includes(norm)) {
          const error = new Error(`Invalid status '${value}'. Must be one of: ${VALID_STATUSES.join(', ')}`);
          error.statusCode = 400;
          throw error;
        }
        updatePairs.push(`status = $${paramIndex}`);
        values.push(norm);

        // Auto-set applied_date if moving from SAVED to APPLIED/beyond and none was recorded
        if (norm !== 'SAVED' && !existing.applied_date && !updateData.applied_date) {
          paramIndex++;
          updatePairs.push(`applied_date = $${paramIndex}`);
          values.push(new Date().toISOString().split('T')[0]);
        }
      } else {
        updatePairs.push(`${key} = $${paramIndex}`);
        values.push(value);
      }
      paramIndex++;
    }
  }

  if (updatePairs.length === 0) {
    return existing;
  }

  updatePairs.push(`updated_at = CURRENT_TIMESTAMP`);
  values.push(applicationId);
  values.push(profileId);

  const updateSql = `
    UPDATE job_applications
    SET ${updatePairs.join(', ')}
    WHERE id = $${paramIndex} AND student_profile_id = $${paramIndex + 1}
    RETURNING *
  `;

  const res = await query(updateSql, values);
  return res.rows[0];
}

/**
 * 5. Delete an application
 */
export async function deleteApplication(userId, applicationId) {
  const profileId = await getProfileId(userId);
  await getApplicationById(userId, applicationId); // Asserts existence & ownership

  await query(
    'DELETE FROM job_applications WHERE id = $1 AND student_profile_id = $2',
    [applicationId, profileId]
  );

  return { id: applicationId, deleted: true };
}

/**
 * 6. Retrieve standalone pipeline statistics
 */
export async function getApplicationStats(userId) {
  const profileId = await getProfileId(userId);
  const res = await query(
    'SELECT * FROM job_applications WHERE student_profile_id = $1',
    [profileId]
  );
  return calculateStatistics(res.rows || []);
}
