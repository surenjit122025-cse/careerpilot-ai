import { query } from '../config/db.js';
import { config } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { sendEmail } from './emailService.js';
import {
  jobApplicationSubmittedEmail,
  applicationStatusUpdateEmail,
  buildInterviewCalendarIcs,
} from './emailTemplates.js';
import { notificationService } from './notificationService.js';

export const VALID_STATUSES = [
  'SAVED',
  'APPLIED',
  'ASSESSMENT',
  'INTERVIEW',
  'REJECTED',
  'OFFER',
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Helper to retrieve student_profile_id and full_name from user_id
 */
async function getStudentProfile(userId) {
  const res = await query('SELECT id, full_name FROM student_profiles WHERE user_id = $1', [userId]);
  if (res.rows.length === 0) {
    const error = new Error('Student profile not found. Please complete onboarding.');
    error.statusCode = 404;
    throw error;
  }
  return res.rows[0];
}

async function getProfileId(userId) {
  const profile = await getStudentProfile(userId);
  return profile.id;
}

/**
 * Sends a confirmation email with job & submission details to the applicant.
 * Never throws so application persistence is never blocked by transient email errors.
 */
async function dispatchApplicationConfirmationEmail({ userId, profileName, application, metadata = {} }) {
  try {
    let recipientEmail = typeof metadata.applicant_email === 'string'
      ? metadata.applicant_email.trim().toLowerCase()
      : '';

    if (!EMAIL_PATTERN.test(recipientEmail)) {
      const userRes = await query('SELECT email FROM users WHERE id = $1', [userId]);
      recipientEmail = userRes.rows?.[0]?.email?.trim().toLowerCase() || '';
    }

    if (!EMAIL_PATTERN.test(recipientEmail)) {
      return { attempted: false, sent: false, recipient: null };
    }

    const studentName =
      (typeof metadata.applicant_name === 'string' && metadata.applicant_name.trim()) ||
      profileName ||
      recipientEmail.split('@')[0];

    const frontendBaseUrl = (process.env.FRONTEND_URL || config.corsOrigin || 'http://localhost:5173')
      .split(',')[0]
      .trim()
      .replace(/\/+$/, '');
    const actionUrl = `${frontendBaseUrl}/applications`;

    const appliedDateDisplay = application.applied_date
      ? String(application.applied_date).split('T')[0]
      : new Date().toISOString().split('T')[0];

    const subject = `Application Submitted: ${application.role_title} at ${application.company_name} — CareerPilot AI`;

    const html = jobApplicationSubmittedEmail({
      studentName,
      companyName: application.company_name,
      roleTitle: application.role_title,
      location: application.location,
      workMode: metadata.work_mode || null,
      salaryRange: application.salary_range,
      status: application.status || 'APPLIED',
      appliedDate: appliedDateDisplay,
      matchScore: metadata.match_score ?? null,
      resumeLabel: metadata.resume_label || null,
      availability: metadata.availability || null,
      relocation: metadata.relocation || null,
      expectedSalary: metadata.expected_salary || null,
      coverLetter: metadata.cover_letter || null,
      actionUrl,
    });

    const textLines = [
      `Hi ${studentName},`,
      '',
      `Your application for ${application.role_title} at ${application.company_name} has been submitted on CareerPilot AI.`,
      '',
      `Company: ${application.company_name}`,
      `Role: ${application.role_title}`,
      `Location: ${application.location || 'India'}${metadata.work_mode ? ` (${metadata.work_mode})` : ''}`,
      application.salary_range ? `Compensation: ${application.salary_range}` : null,
      `Status: ${application.status || 'APPLIED'}`,
      `Submitted On: ${appliedDateDisplay}`,
      metadata.resume_label ? `Attached Resume: ${metadata.resume_label}` : null,
      metadata.availability ? `Availability: ${metadata.availability}` : null,
      metadata.relocation ? `Work Setup: ${metadata.relocation}` : null,
      metadata.expected_salary ? `Expected CTC: ${metadata.expected_salary}` : null,
      metadata.cover_letter ? `\nCover Note:\n${String(metadata.cover_letter).trim()}` : null,
      '',
      `Track your application status: ${actionUrl}`,
    ].filter((line) => line !== null);

    const emailResult = await sendEmail({
      to: recipientEmail,
      subject,
      html,
      text: textLines.join('\n'),
    });

    return {
      attempted: true,
      sent: Boolean(emailResult?.sent),
      recipient: recipientEmail,
      message_id: emailResult?.id || null,
      error: emailResult?.sent ? null : emailResult?.error || null,
    };
  } catch (err) {
    logger.warn('Failed to dispatch job application confirmation email', {
      userId,
      applicationId: application?.id,
      error: err.message,
    });
    return { attempted: true, sent: false, recipient: null, error: err.message };
  }
}

const STATUS_UPDATE_EMAIL_STAGES = new Set(['ASSESSMENT', 'INTERVIEW', 'OFFER', 'REJECTED']);

/**
 * Sends a status-change notification email (plus .ics invite for INTERVIEW stage).
 */
async function dispatchApplicationStatusEmail({ userId, profileName, previousStatus, application, metadata = {} }) {
  try {
    let recipientEmail = typeof metadata.applicant_email === 'string'
      ? metadata.applicant_email.trim().toLowerCase()
      : '';

    if (!EMAIL_PATTERN.test(recipientEmail)) {
      const userRes = await query('SELECT email FROM users WHERE id = $1', [userId]);
      recipientEmail = userRes.rows?.[0]?.email?.trim().toLowerCase() || '';
    }

    if (!EMAIL_PATTERN.test(recipientEmail)) {
      return { attempted: false, sent: false, recipient: null };
    }

    const studentName =
      (typeof metadata.applicant_name === 'string' && metadata.applicant_name.trim()) ||
      profileName ||
      recipientEmail.split('@')[0];

    const frontendBaseUrl = (process.env.FRONTEND_URL || config.corsOrigin || 'http://localhost:5173')
      .split(',')[0]
      .trim()
      .replace(/\/+$/, '');
    const actionUrl = `${frontendBaseUrl}/applications`;
    const prepUrl = `${frontendBaseUrl}/interviews`;

    const subjectMap = {
      ASSESSMENT: `Assessment Stage: ${application.role_title} at ${application.company_name}`,
      INTERVIEW: `Interview Stage: ${application.role_title} at ${application.company_name}`,
      OFFER: `Offer Update: ${application.role_title} at ${application.company_name}`,
      REJECTED: `Application Update: ${application.role_title} at ${application.company_name}`,
    };

    const subject = `${subjectMap[application.status] || `Status Update (${application.status})`} — CareerPilot AI`;

    const html = applicationStatusUpdateEmail({
      studentName,
      companyName: application.company_name,
      roleTitle: application.role_title,
      previousStatus,
      newStatus: application.status,
      interviewDate: application.interview_date,
      location: application.location,
      notes: application.notes,
      actionUrl,
      prepUrl,
    });

    const attachments = [];
    if (application.status === 'INTERVIEW' && application.interview_date) {
      const icsContent = buildInterviewCalendarIcs({
        companyName: application.company_name,
        roleTitle: application.role_title,
        interviewDate: application.interview_date,
        location: application.location,
        notes: application.notes,
      });
      if (icsContent) {
        attachments.push({
          filename: 'interview-invite.ics',
          content: icsContent,
          contentType: 'text/calendar; charset=utf-8; method=PUBLISH',
        });
      }
    }

    const text = [
      `Hi ${studentName},`,
      '',
      `Your application for ${application.role_title} at ${application.company_name} moved from ${previousStatus} to ${application.status}.`,
      application.interview_date ? `Interview Date: ${application.interview_date}` : null,
      '',
      `View your pipeline: ${application.status === 'INTERVIEW' ? prepUrl : actionUrl}`,
    ]
      .filter((line) => line !== null)
      .join('\n');

    const emailResult = await sendEmail({
      to: recipientEmail,
      subject,
      html,
      text,
      attachments: attachments.length > 0 ? attachments : undefined,
    });

    return {
      attempted: true,
      sent: Boolean(emailResult?.sent),
      recipient: recipientEmail,
      message_id: emailResult?.id || null,
      has_calendar_invite: attachments.length > 0,
      error: emailResult?.sent ? null : emailResult?.error || null,
    };
  } catch (err) {
    logger.warn('Failed to dispatch application status email', {
      userId,
      applicationId: application?.id,
      error: err.message,
    });
    return { attempted: true, sent: false, recipient: null, error: err.message };
  }
}

/**
 * Records an in-app notification (and pushes via WebSocket) for application activity.
 */
async function recordApplicationInAppNotification(userId, { title, message, type = 'APPLICATION_DEADLINE', action_url = '/applications', metadata = {} }) {
  try {
    await notificationService.createNotification(userId, {
      title,
      message,
      type,
      delivery_channel: 'IN_APP',
      action_url,
      metadata,
    });
  } catch (err) {
    logger.warn('Failed to record in-app application notification', { userId, error: err.message });
  }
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
  const profile = await getStudentProfile(userId);
  const profileId = profile.id;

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
    applicant_email = null,
    applicant_name = null,
    work_mode = null,
    resume_label = null,
    match_score = null,
    availability = null,
    relocation = null,
    expected_salary = null,
    cover_letter = null,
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

  const createdApplication = res.rows[0];

  if (normalizedStatus === 'APPLIED') {
    const emailNotification = await dispatchApplicationConfirmationEmail({
      userId,
      profileName: profile.full_name,
      application: createdApplication,
      metadata: {
        applicant_email,
        applicant_name,
        work_mode,
        resume_label,
        match_score,
        availability,
        relocation,
        expected_salary,
        cover_letter,
      },
    });
    await recordApplicationInAppNotification(userId, {
      title: `Application Submitted: ${createdApplication.role_title}`,
      message: `Your application to ${createdApplication.company_name} has been recorded${emailNotification.sent ? ` and confirmation sent to ${emailNotification.recipient}` : ''}.`,
      type: 'APPLICATION_DEADLINE',
      action_url: '/applications',
      metadata: {
        application_id: createdApplication.id,
        company_name: createdApplication.company_name,
        role_title: createdApplication.role_title,
        status: createdApplication.status,
      },
    });
    return {
      ...createdApplication,
      email_notification: emailNotification,
    };
  }

  return createdApplication;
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
  const profile = await getStudentProfile(userId);
  const profileId = profile.id;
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
  const updatedApplication = res.rows[0];

  if (existing.status === 'SAVED' && updatedApplication?.status === 'APPLIED') {
    const emailNotification = await dispatchApplicationConfirmationEmail({
      userId,
      profileName: profile.full_name,
      application: updatedApplication,
      metadata: {
        applicant_email: updateData.applicant_email || null,
        applicant_name: updateData.applicant_name || null,
      },
    });
    await recordApplicationInAppNotification(userId, {
      title: `Application Submitted: ${updatedApplication.role_title}`,
      message: `Moved ${updatedApplication.company_name} from Saved to Applied.`,
      type: 'APPLICATION_DEADLINE',
      action_url: '/applications',
      metadata: {
        application_id: updatedApplication.id,
        company_name: updatedApplication.company_name,
        status: updatedApplication.status,
      },
    });
    return {
      ...updatedApplication,
      email_notification: emailNotification,
    };
  }

  if (
    updatedApplication &&
    existing.status !== updatedApplication.status &&
    STATUS_UPDATE_EMAIL_STAGES.has(updatedApplication.status)
  ) {
    const emailNotification = await dispatchApplicationStatusEmail({
      userId,
      profileName: profile.full_name,
      previousStatus: existing.status,
      application: updatedApplication,
      metadata: {
        applicant_email: updateData.applicant_email || null,
        applicant_name: updateData.applicant_name || null,
      },
    });
    await recordApplicationInAppNotification(userId, {
      title: `${updatedApplication.company_name}: Moved to ${updatedApplication.status}`,
      message: `Your application for ${updatedApplication.role_title} at ${updatedApplication.company_name} is now in the ${updatedApplication.status} stage.`,
      type: updatedApplication.status === 'INTERVIEW' ? 'INTERVIEW_REMINDER' : 'APPLICATION_DEADLINE',
      action_url: updatedApplication.status === 'INTERVIEW' ? '/interviews' : '/applications',
      metadata: {
        application_id: updatedApplication.id,
        company_name: updatedApplication.company_name,
        previous_status: existing.status,
        new_status: updatedApplication.status,
      },
    });
    return {
      ...updatedApplication,
      email_notification: emailNotification,
    };
  }

  return updatedApplication;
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
