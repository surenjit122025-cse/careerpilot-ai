import crypto from 'crypto';
import { query } from '../config/db.js';
import { config } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { formatJobRow } from './jobService.js';
import { sendEmail } from './emailService.js';
import { applicationStatusUpdateEmail, buildInterviewCalendarIcs } from './emailTemplates.js';
import { notificationService } from './notificationService.js';
import { broadcastToUser } from './websocketService.js';

function normalizeToken(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

const PROFICIENCY_RANKS = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
  expert: 4,
};

const IMPORTANCE_WEIGHTS = {
  critical: 3.0,
  high: 2.0,
  medium: 1.0,
  preferred: 0.5,
};

/**
 * 1. Helper to retrieve or initialize Recruiter & Company Context
 */
export async function getRecruiterContext(userId) {
  // Query recruiter profile
  const recRes = await query('SELECT * FROM recruiter_profiles WHERE user_id = $1', [userId]);
  let recruiter = recRes.rows[0];

  if (!recruiter) {
    const userRes = await query('SELECT * FROM users WHERE id = $1', [userId]);
    const user = userRes.rows[0];
    if (!user || user.role !== 'RECRUITER') {
      const error = new Error('Access denied. Recruiter profile required.');
      error.statusCode = 403;
      throw error;
    }

    const insRec = await query(
      `INSERT INTO recruiter_profiles (user_id, company_id, designation, department, verification_status)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [userId, null, 'Technical Talent Partner', 'Engineering Talent', 'verified']
    );
    recruiter = insRec.rows[0];
  }

  // Query or link company
  let company = null;
  if (recruiter.company_id) {
    const compRes = await query('SELECT * FROM companies WHERE id = $1', [recruiter.company_id]);
    company = compRes.rows[0] || null;
  }

  if (!company) {
    // Check if any company exists
    const anyComp = await query('SELECT * FROM companies LIMIT 1');
    if (anyComp.rows.length > 0) {
      company = anyComp.rows[0];
    } else {
      const newComp = await query(
        `INSERT INTO companies (name, industry, website, logo_url, description, company_size, location)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [
          'Tech Innovators Inc.',
          'Enterprise Software & AI',
          'https://techinnovators.example.com',
          'https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=128&auto=format&fit=crop&q=80',
          'Pioneering intelligent workflow infrastructure for modern engineering organizations.',
          '250-500 employees',
          'San Francisco, CA & Remote',
        ]
      );
      company = newComp.rows[0];
    }

    // Link company to recruiter
    await query('UPDATE recruiter_profiles SET company_id = $1 WHERE id = $2', [company.id, recruiter.id]);
    recruiter.company_id = company.id;
  }

  return { recruiter, company };
}

/**
 * 2. Recruiter Dashboard Metrics & Activity Stream
 */
export async function getDashboardMetrics(userId) {
  const { recruiter, company } = await getRecruiterContext(userId);

  // 1. Fetch Recruiter Jobs
  const jobsRes = await query(
    `SELECT * FROM jobs WHERE recruiter_profile_id = $1 OR company_name = $2 ORDER BY created_at DESC`,
    [recruiter.id, company.name]
  );
  const jobs = jobsRes.rows.map(formatJobRow);
  const jobIds = jobs.map(j => j.id);

  const activeJobs = jobs.filter(j => j.status === 'OPEN').length;

  // 2. Fetch Applications for Recruiter's Jobs
  const allAppsRes = await query(`SELECT * FROM job_applications ORDER BY created_at DESC`);
  const relevantApps = allAppsRes.rows.filter(a => {
    return (a.job_id && jobIds.includes(a.job_id)) || (a.company_name && a.company_name.toLowerCase() === company.name.toLowerCase());
  });

  const totalApplications = relevantApps.length;
  const shortlisted = relevantApps.filter(a => a.status === 'SHORTLISTED' || a.status === 'ASSESSMENT').length;
  const interviews = relevantApps.filter(a => a.status === 'INTERVIEW').length;
  const offers = relevantApps.filter(a => a.status === 'OFFER').length;

  // 3. Format Recent Applications with Candidate details
  const recentApplications = [];
  for (const app of relevantApps.slice(0, 8)) {
    let candidateName = 'Candidate';
    let candidateHeadline = 'Software Engineer';
    const candRes = await query('SELECT full_name, headline FROM student_profiles WHERE id = $1', [app.student_profile_id]);
    if (candRes.rows.length > 0) {
      candidateName = candRes.rows[0].full_name;
      candidateHeadline = candRes.rows[0].headline;
    }

    recentApplications.push({
      id: app.id,
      job_id: app.job_id,
      candidate_id: app.student_profile_id,
      candidate_name: candidateName,
      candidate_headline: candidateHeadline,
      role_title: app.role_title,
      company_name: app.company_name,
      status: app.status,
      applied_date: app.applied_date,
      interview_date: app.interview_date,
      notes: app.notes,
    });
  }

  // 4. Get Top Candidate Matches across recruiter's primary active job
  let topCandidates = [];
  const primaryJob = jobs.find(j => j.status === 'OPEN') || jobs[0];
  if (primaryJob) {
    const candidatePool = await getRankedCandidates(userId, { job_id: primaryJob.id, limit: 5 });
    topCandidates = candidatePool.candidates;
  }

  return {
    metrics: {
      active_jobs: activeJobs,
      total_applications: totalApplications,
      shortlisted: shortlisted,
      interviews: interviews,
      offers: offers,
    },
    company: {
      id: company.id,
      name: company.name,
      industry: company.industry,
      location: company.location,
      logo_url: company.logo_url,
    },
    recruiter: {
      id: recruiter.id,
      designation: recruiter.designation,
      department: recruiter.department,
    },
    recent_applications: recentApplications,
    top_candidates: topCandidates,
    active_jobs_list: jobs.slice(0, 5).map(j => ({
      id: j.id,
      title: j.title,
      location: j.location,
      work_mode: j.work_mode,
      experience_level: j.experience_level,
      status: j.status,
      created_at: j.created_at,
    })),
  };
}

/**
 * 3. List Jobs Posted by Recruiter
 */
export async function getRecruiterJobs(userId, { status, search } = {}) {
  const { recruiter, company } = await getRecruiterContext(userId);

  const jobsRes = await query(
    `SELECT * FROM jobs WHERE recruiter_profile_id = $1 OR company_name = $2 ORDER BY created_at DESC`,
    [recruiter.id, company.name]
  );

  let jobs = jobsRes.rows.map(formatJobRow);

  // Filter by status if provided
  if (status && status !== 'all') {
    jobs = jobs.filter(j => j.status.toUpperCase() === status.toUpperCase());
  }

  // Filter by search keyword
  if (search && search.trim()) {
    const s = search.toLowerCase().trim();
    jobs = jobs.filter(j =>
      j.title.toLowerCase().includes(s) ||
      j.career_role_title.toLowerCase().includes(s) ||
      j.location.toLowerCase().includes(s)
    );
  }

  // Attach skills and applicant counts for each job
  const appsRes = await query(`SELECT job_id, status FROM job_applications`);
  const allApps = appsRes.rows;

  const enrichedJobs = [];
  for (const job of jobs) {
    const skillsRes = await query(`SELECT skill_name, importance, required_proficiency FROM job_skills WHERE job_id = $1`, [job.id]);
    const jobApps = allApps.filter(a => a.job_id === job.id);

    enrichedJobs.push({
      ...job,
      skills: skillsRes.rows,
      applicant_count: jobApps.length,
      shortlisted_count: jobApps.filter(a => a.status === 'SHORTLISTED' || a.status === 'ASSESSMENT').length,
      interview_count: jobApps.filter(a => a.status === 'INTERVIEW').length,
    });
  }

  return enrichedJobs;
}

/**
 * 4. Retrieve Single Job by ID (Recruiter view)
 */
export async function getRecruiterJobById(userId, jobId) {
  const { recruiter, company } = await getRecruiterContext(userId);

  const jobRes = await query(`SELECT * FROM jobs WHERE id = $1`, [jobId]);
  if (jobRes.rows.length === 0) {
    const error = new Error('Job requisition not found');
    error.statusCode = 404;
    throw error;
  }

  const job = formatJobRow(jobRes.rows[0]);
  const skillsRes = await query(`SELECT * FROM job_skills WHERE job_id = $1`, [jobId]);
  job.skills = skillsRes.rows;

  const appsRes = await query(`SELECT * FROM job_applications WHERE job_id = $1`, [jobId]);
  job.applications = appsRes.rows;
  job.applicant_count = appsRes.rows.length;

  return job;
}

/**
 * 5. Create Job Requisition (Recruiter)
 */
export async function createRecruiterJob(userId, jobData) {
  const { recruiter, company } = await getRecruiterContext(userId);

  const {
    title,
    career_role_title,
    location,
    work_mode = 'Hybrid',
    experience_level = 'Mid-level',
    min_experience_years = 0,
    salary_min = 0,
    salary_max = 0,
    salary_currency = 'USD',
    description,
    responsibilities = [],
    requirements = [],
    benefits = [],
    skills = [],
  } = jobData;

  if (!title || !description || !location) {
    const error = new Error('Missing required job fields: title, description, and location are required.');
    error.statusCode = 400;
    throw error;
  }

  const insertJobRes = await query(
    `INSERT INTO jobs (
      recruiter_profile_id, company_id, career_role_id,
      title, career_role_title, company_name, company_logo_url,
      description, responsibilities, requirements,
      location, work_mode, experience_level, min_experience_years,
      salary_min, salary_max, salary_currency, benefits, status
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
    RETURNING *`,
    [
      recruiter.id,
      company.id,
      null,
      title,
      career_role_title || title,
      company.name,
      company.logo_url || null,
      description,
      JSON.stringify(responsibilities),
      JSON.stringify(requirements),
      location,
      work_mode,
      experience_level,
      parseInt(min_experience_years || 0, 10),
      parseFloat(salary_min || 0),
      parseFloat(salary_max || 0),
      salary_currency,
      JSON.stringify(benefits),
      'OPEN',
    ]
  );

  const createdJob = formatJobRow(insertJobRes.rows[0]);
  createdJob.skills = [];

  for (const s of skills) {
    const skillName = typeof s === 'string' ? s : s.skill_name;
    const importance = (typeof s === 'object' && s.importance) || 'High';
    const prof = (typeof s === 'object' && s.required_proficiency) || 'Intermediate';

    const sRes = await query(
      `INSERT INTO job_skills (job_id, skill_id, skill_name, importance, required_proficiency)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [createdJob.id, null, skillName, importance, prof]
    );
    createdJob.skills.push(sRes.rows[0]);
  }

  return createdJob;
}

/**
 * 6. Update Job Requisition (Recruiter)
 */
export async function updateRecruiterJob(userId, jobId, jobData) {
  const { recruiter, company } = await getRecruiterContext(userId);

  const existingRes = await query(`SELECT * FROM jobs WHERE id = $1`, [jobId]);
  if (existingRes.rows.length === 0) {
    const error = new Error('Job not found');
    error.statusCode = 404;
    throw error;
  }

  const existing = existingRes.rows[0];

  const title = jobData.title || existing.title;
  const career_role_title = jobData.career_role_title || existing.career_role_title;
  const location = jobData.location || existing.location;
  const work_mode = jobData.work_mode || existing.work_mode;
  const experience_level = jobData.experience_level || existing.experience_level;
  const min_experience_years = jobData.min_experience_years !== undefined ? parseInt(jobData.min_experience_years, 10) : existing.min_experience_years;
  const salary_min = jobData.salary_min !== undefined ? parseFloat(jobData.salary_min) : existing.salary_min;
  const salary_max = jobData.salary_max !== undefined ? parseFloat(jobData.salary_max) : existing.salary_max;
  const description = jobData.description || existing.description;
  const status = jobData.status || existing.status;
  const responsibilities = jobData.responsibilities || existing.responsibilities;
  const requirements = jobData.requirements || existing.requirements;
  const benefits = jobData.benefits || existing.benefits;

  await query(
    `UPDATE jobs SET
      title = $1, career_role_title = $2, location = $3, work_mode = $4,
      experience_level = $5, min_experience_years = $6, salary_min = $7,
      salary_max = $8, description = $9, status = $10, responsibilities = $11,
      requirements = $12, benefits = $13, updated_at = CURRENT_TIMESTAMP
     WHERE id = $14`,
    [
      title, career_role_title, location, work_mode, experience_level,
      min_experience_years, salary_min, salary_max, description, status,
      JSON.stringify(responsibilities), JSON.stringify(requirements),
      JSON.stringify(benefits), jobId,
    ]
  );

  // If skills provided, re-sync job_skills
  if (Array.isArray(jobData.skills)) {
    await query(`DELETE FROM job_skills WHERE job_id = $1`, [jobId]);
    for (const s of jobData.skills) {
      const skillName = typeof s === 'string' ? s : s.skill_name;
      const importance = (typeof s === 'object' && s.importance) || 'High';
      const prof = (typeof s === 'object' && s.required_proficiency) || 'Intermediate';
      await query(
        `INSERT INTO job_skills (job_id, skill_id, skill_name, importance, required_proficiency)
         VALUES ($1, $2, $3, $4, $5)`,
        [jobId, null, skillName, importance, prof]
      );
    }
  }

  return getRecruiterJobById(userId, jobId);
}

/**
 * 7. Delete Job Requisition (Recruiter)
 */
export async function deleteRecruiterJob(userId, jobId) {
  await getRecruiterContext(userId);

  const res = await query(`DELETE FROM jobs WHERE id = $1 RETURNING id`, [jobId]);
  if (res.rowCount === 0 && (!res.rows || res.rows.length === 0)) {
    const error = new Error('Job not found');
    error.statusCode = 404;
    throw error;
  }

  await query(`DELETE FROM job_skills WHERE job_id = $1`, [jobId]);
  return { success: true, message: 'Job requisition deleted successfully' };
}

/**
 * 8. List Applications for Recruiter's Jobs
 */
export async function getRecruiterApplications(userId, { job_id, status, search } = {}) {
  const { recruiter, company } = await getRecruiterContext(userId);

  // Get jobs
  const jobsRes = await query(
    `SELECT id FROM jobs WHERE recruiter_profile_id = $1 OR company_name = $2`,
    [recruiter.id, company.name]
  );
  const jobIds = jobsRes.rows.map(j => j.id);

  let appsRes = await query(`SELECT * FROM job_applications ORDER BY created_at DESC`);
  let apps = appsRes.rows.filter(a => {
    return (a.job_id && jobIds.includes(a.job_id)) || (a.company_name && a.company_name.toLowerCase() === company.name.toLowerCase());
  });

  if (job_id && job_id !== 'all') {
    apps = apps.filter(a => a.job_id === job_id);
  }

  if (status && status !== 'all') {
    apps = apps.filter(a => a.status.toUpperCase() === status.toUpperCase());
  }

  const enriched = [];
  for (const app of apps) {
    let candidate = {
      full_name: 'Candidate',
      headline: 'Software Engineer',
      email: '',
      education: 'B.S. Computer Science',
      experience_level: 'Intermediate',
    };

    const cRes = await query(`SELECT * FROM student_profiles WHERE id = $1`, [app.student_profile_id]);
    if (cRes.rows.length > 0) {
      const c = cRes.rows[0];
      candidate = {
        id: c.id,
        full_name: c.full_name,
        headline: c.headline || `${c.experience_level || 'Mid-level'} • ${c.degree || 'Computer Science'}`,
        email: c.email || '',
        education: c.degree ? `${c.degree} (${c.college || 'University'})` : 'B.S. Computer Science',
        experience_level: c.experience_level || 'Intermediate',
        location: c.location || 'Remote',
      };
    }

    if (search && search.trim()) {
      const s = search.toLowerCase().trim();
      const match = candidate.full_name.toLowerCase().includes(s) ||
        app.role_title.toLowerCase().includes(s) ||
        app.company_name.toLowerCase().includes(s);
      if (!match) continue;
    }

    enriched.push({
      ...app,
      candidate,
    });
  }

  return enriched;
}

/**
 * 9. Update Application Status (Recruiter shortlists, moves to interview, offers, or rejects)
 */
export async function updateApplicationStatus(userId, applicationId, { status, notes, interview_date, interview_time, meeting_link }) {
  await getRecruiterContext(userId);

  const validStatuses = ['SAVED', 'APPLIED', 'SHORTLISTED', 'ASSESSMENT', 'INTERVIEW', 'REJECTED', 'OFFER'];
  if (!status || !validStatuses.includes(status.toUpperCase())) {
    const error = new Error(`Invalid status '${status}'. Must be one of: ${validStatuses.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }

  const normStatus = status.toUpperCase();

  const appRes = await query(`SELECT * FROM job_applications WHERE id = $1`, [applicationId]);
  if (appRes.rows.length === 0) {
    const error = new Error('Application not found');
    error.statusCode = 404;
    throw error;
  }

  const current = appRes.rows[0];
  const cleanLink = typeof meeting_link === 'string' ? meeting_link.trim() : '';
  const cleanTime = typeof interview_time === 'string' ? interview_time.trim() : '';
  const scheduleMetaParts = [];
  if (cleanTime) scheduleMetaParts.push(`Time: ${cleanTime}`);
  if (cleanLink) scheduleMetaParts.push(`Meeting Link: ${cleanLink}`);
  const scheduleMetaLine = scheduleMetaParts.length > 0 ? scheduleMetaParts.join(' • ') : '';

  const baseNotes = notes !== undefined ? notes : current.notes;
  const newNotes = scheduleMetaLine && !(baseNotes || '').includes(cleanLink || cleanTime)
    ? [baseNotes, scheduleMetaLine].filter(Boolean).join('\n')
    : baseNotes;
  const newInterviewDate = interview_date !== undefined ? interview_date : current.interview_date;

  await query(
    `UPDATE job_applications
     SET status = $1, notes = $2, interview_date = $3, updated_at = CURRENT_TIMESTAMP
     WHERE id = $4`,
    [normStatus, newNotes, newInterviewDate, applicationId]
  );

  const updatedApplication = {
    ...current,
    status: normStatus,
    notes: newNotes,
    interview_date: newInterviewDate,
    updated_at: new Date().toISOString(),
  };

  let studentNotified = { in_app: false, email_sent: false, recipient: null };

  const inviteLocation = cleanLink || current.location;
  if (current.status !== normStatus || (normStatus === 'INTERVIEW' && (cleanLink || interview_date))) {
    try {
      const spRes = await query('SELECT user_id, full_name FROM student_profiles WHERE id = $1', [
        current.student_profile_id,
      ]);
      const studentProfile = spRes.rows[0];
      if (studentProfile?.user_id) {
        const studentUserId = studentProfile.user_id;
        const userRes = await query('SELECT email FROM users WHERE id = $1', [studentUserId]);
        const accountEmail = userRes.rows[0]?.email?.trim().toLowerCase() || '';
        const candidateContact = typeof current.contact_email === 'string' ? current.contact_email.trim().toLowerCase() : '';
        const recipientEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidateContact)
          ? candidateContact
          : accountEmail;

        const mappedNotificationType =
          normStatus === 'INTERVIEW' ? 'INTERVIEW_REMINDER' : 'APPLICATION_DEADLINE';
        const actionPath = normStatus === 'INTERVIEW' ? '/interviews' : '/applications';

        await notificationService
          .createNotification(studentUserId, {
            title: `${current.company_name}: Status updated to ${normStatus}`,
            message: `Your application for ${current.role_title} at ${current.company_name} was updated by the recruiter to ${normStatus}.`,
            type: mappedNotificationType,
            delivery_channel: 'IN_APP',
            action_url: actionPath,
            metadata: {
              application_id: applicationId,
              company_name: current.company_name,
              role_title: current.role_title,
              previous_status: current.status,
              new_status: normStatus,
              interview_date: newInterviewDate || null,
            },
          })
          .then(() => {
            studentNotified.in_app = true;
          })
          .catch(() => {});

        try {
          broadcastToUser(studentUserId, 'application:status_update', updatedApplication);
        } catch {}

        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)) {
          const frontendBaseUrl = (process.env.FRONTEND_URL || config.corsOrigin || 'http://localhost:5173')
            .split(',')[0]
            .trim()
            .replace(/\/+$/, '');
          const attachments = [];
          if (normStatus === 'INTERVIEW' && newInterviewDate) {
            const icsContent = buildInterviewCalendarIcs({
              companyName: current.company_name,
              roleTitle: current.role_title,
              interviewDate: newInterviewDate,
              location: inviteLocation,
              notes: newNotes,
            });
            if (icsContent) {
              attachments.push({
                filename: 'interview-invite.ics',
                content: icsContent,
                contentType: 'text/calendar; charset=utf-8; method=PUBLISH',
              });
            }
          }

          const emailRes = await sendEmail({
            to: recipientEmail,
            subject: `${current.company_name} Application Update (${normStatus}): ${current.role_title} — CareerPilot AI`,
            html: applicationStatusUpdateEmail({
              studentName: studentProfile.full_name || recipientEmail.split('@')[0],
              companyName: current.company_name,
              roleTitle: current.role_title,
              previousStatus: current.status,
              newStatus: normStatus,
              interviewDate: newInterviewDate,
              location: current.location,
              notes: newNotes,
              actionUrl: `${frontendBaseUrl}/applications`,
              prepUrl: `${frontendBaseUrl}/interviews`,
            }),
            text: `Hi ${studentProfile.full_name || 'Candidate'},\n\nYour application for ${current.role_title} at ${current.company_name} was updated from ${current.status} to ${normStatus}.\n\nView details: ${frontendBaseUrl}${actionPath}`,
            attachments: attachments.length > 0 ? attachments : undefined,
          }).catch(() => ({ sent: false }));

          studentNotified.email_sent = Boolean(emailRes?.sent);
          studentNotified.recipient = recipientEmail;
        }
      }
    } catch (err) {
      logger.warn('Failed to propagate recruiter status update to student', {
        applicationId,
        error: err.message,
      });
    }
  }

  return {
    ...updatedApplication,
    student_notified: studentNotified,
  };
}

/**
 * 10. FAIR, JOB-RELEVANT CANDIDATE RANKING ENGINE
 * 
 * Strict Compliance:
 * - DO NOT use protected characteristics (Age, Gender, Race, Religion, Disability, Marital Status).
 * - Strictly evaluates job-relevant qualifications:
 *   1. Required Skill Coverage & Weight (Critical 3.0, High 2.0, Medium 1.0)
 *   2. Proficiency Alignment (Beginner, Intermediate, Advanced, Expert)
 *   3. Relevant Experience Level & Years
 *   4. Relevant Technical Degree / Education
 *   5. Skill Assessment Verification
 */
export async function getRankedCandidates(userId, {
  job_id,
  search,
  min_score = 0,
  experience_level,
  limit = 20,
  page = 1,
} = {}) {
  const { recruiter, company } = await getRecruiterContext(userId);

  // 1. Resolve Target Job for Ranking
  let targetJob = null;
  if (job_id) {
    const jRes = await query(`SELECT * FROM jobs WHERE id = $1`, [job_id]);
    if (jRes.rows.length > 0) targetJob = formatJobRow(jRes.rows[0]);
  }

  if (!targetJob) {
    // Fallback to first active recruiter job or primary company job
    const myJobs = await query(
      `SELECT * FROM jobs WHERE recruiter_profile_id = $1 OR company_name = $2 ORDER BY created_at DESC LIMIT 1`,
      [recruiter.id, company.name]
    );
    if (myJobs.rows.length > 0) {
      targetJob = formatJobRow(myJobs.rows[0]);
    } else {
      const anyJob = await query(`SELECT * FROM jobs LIMIT 1`);
      if (anyJob.rows.length > 0) targetJob = formatJobRow(anyJob.rows[0]);
    }
  }

  if (!targetJob) {
    return { candidates: [], target_job: null, total: 0 };
  }

  // Load Job Skills
  const jobSkillsRes = await query(`SELECT * FROM job_skills WHERE job_id = $1`, [targetJob.id]);
  const requiredJobSkills = jobSkillsRes.rows;

  // 2. Fetch Candidates Pool from student_profiles
  const studentsRes = await query(`SELECT * FROM student_profiles`);
  const candidates = studentsRes.rows;

  // Fetch applications for status display
  const appsRes = await query(`SELECT student_profile_id, status FROM job_applications WHERE job_id = $1`, [targetJob.id]);
  const applicationMap = {};
  appsRes.rows.forEach(a => {
    applicationMap[a.student_profile_id] = a.status;
  });

  const rankedList = [];

  for (const candidate of candidates) {
    // Exclude protected characteristics: name/id only for identification
    const candidateId = candidate.id;

    // Fetch Candidate Skills (from student_skills)
    const candSkillsRes = await query(
      `SELECT s.name, ss.proficiency_level, ss.verified
       FROM student_skills ss
       JOIN skills s ON ss.skill_id = s.id
       WHERE ss.student_profile_id = $1`,
      [candidateId]
    );

    const candSkillMap = {};
    candSkillsRes.rows.forEach(s => {
      candSkillMap[normalizeToken(s.name)] = {
        name: s.name,
        proficiency: s.proficiency_level || 'Intermediate',
        verified: Boolean(s.verified),
      };
    });

    // Check resume skills as well
    const resumeRes = await query(
      `SELECT skills FROM resume_analysis WHERE student_profile_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [candidateId]
    );
    if (resumeRes.rows.length > 0 && Array.isArray(resumeRes.rows[0].skills)) {
      resumeRes.rows[0].skills.forEach(rs => {
        const norm = normalizeToken(rs);
        if (!candSkillMap[norm]) {
          candSkillMap[norm] = {
            name: rs,
            proficiency: 'Intermediate',
            verified: false,
          };
        }
      });
    }

    // --- FAIR JOB-RELEVANT QUALIFICATION EVALUATION ---

    // A. Skill Match & Coverage (Weight: 50%)
    let totalJobWeight = 0;
    let earnedSkillWeight = 0;
    const matchingSkills = [];
    const missingSkills = [];

    requiredJobSkills.forEach(js => {
      const importance = (js.importance || 'High').toLowerCase();
      const weight = IMPORTANCE_WEIGHTS[importance] || 1.5;
      totalJobWeight += weight;

      const normName = normalizeToken(js.skill_name);
      const candidateSkill = candSkillMap[normName];

      if (candidateSkill) {
        matchingSkills.push({
          name: js.skill_name,
          candidate_proficiency: candidateSkill.proficiency,
          required_proficiency: js.required_proficiency || 'Intermediate',
          verified: candidateSkill.verified,
        });

        // Proficiency calibration: award full weight if candidate meets or exceeds required proficiency
        const candProfRank = PROFICIENCY_RANKS[(candidateSkill.proficiency || '').toLowerCase()] || 2;
        const reqProfRank = PROFICIENCY_RANKS[(js.required_proficiency || '').toLowerCase()] || 2;

        if (candProfRank >= reqProfRank) {
          earnedSkillWeight += weight;
        } else {
          earnedSkillWeight += weight * 0.75;
        }

        if (candidateSkill.verified) {
          earnedSkillWeight += weight * 0.1; // verification bonus
        }
      } else {
        missingSkills.push({
          name: js.skill_name,
          importance: js.importance || 'High',
        });
      }
    });

    const skillScore = totalJobWeight > 0 ? Math.min(100, Math.round((earnedSkillWeight / totalJobWeight) * 100)) : 70;

    // B. Relevant Experience Level Calibration (Weight: 25%)
    let expScore = 75;
    const candExp = (candidate.experience_level || 'Intermediate').toLowerCase();
    const jobExp = (targetJob.experience_level || 'Mid-level').toLowerCase();

    if (jobExp.includes('entry') || jobExp.includes('junior')) {
      expScore = 95;
    } else if (jobExp.includes('mid')) {
      if (candExp.includes('mid') || candExp.includes('intermediate') || candExp.includes('senior')) expScore = 100;
      else expScore = 75;
    } else if (jobExp.includes('senior')) {
      if (candExp.includes('senior') || candExp.includes('lead')) expScore = 100;
      else if (candExp.includes('mid') || candExp.includes('intermediate')) expScore = 70;
      else expScore = 50;
    }

    // C. Educational Qualification (Weight: 25%)
    let eduScore = 80;
    const degree = (candidate.degree || '').toLowerCase();
    const branch = (candidate.branch || '').toLowerCase();
    if (
      degree.includes('computer') ||
      degree.includes('b.s.') ||
      degree.includes('b.tech') ||
      degree.includes('m.s.') ||
      branch.includes('computer') ||
      branch.includes('data') ||
      branch.includes('information') ||
      branch.includes('electrical')
    ) {
      eduScore = 95;
    }

    // Composite Qualification Match Score (Strictly job-relevant)
    const matchScore = Math.max(20, Math.min(99, Math.round(
      (skillScore * 0.50) + (expScore * 0.25) + (eduScore * 0.25)
    )));

    // Filters check
    if (min_score && matchScore < parseInt(min_score, 10)) continue;
    if (experience_level && experience_level !== 'all') {
      if (candExp !== experience_level.toLowerCase()) continue;
    }
    if (search && search.trim()) {
      const s = search.toLowerCase().trim();
      const textMatch = (candidate.full_name || '').toLowerCase().includes(s) ||
        matchingSkills.some(ms => ms.name.toLowerCase().includes(s));
      if (!textMatch) continue;
    }

    rankedList.push({
      candidate_id: candidate.id,
      candidate: {
        id: candidate.id,
        full_name: candidate.full_name || 'Candidate',
        headline: candidate.headline || `${candidate.experience_level || 'Mid-level'} • ${candidate.degree || 'Computer Science'}`,
        location: candidate.location || 'Remote',
        work_preference: candidate.work_preference || 'Flexible',
      },
      match_score: matchScore,
      matching_skills: matchingSkills.map(ms => ms.name),
      missing_skills: missingSkills.map(ms => ms.name),
      experience: {
        level: candidate.experience_level || 'Intermediate',
        years: targetJob.min_experience_years > 0 ? `${targetJob.min_experience_years}+ years relevant` : 'Relevant experience',
      },
      education: {
        degree: candidate.degree || 'B.S. in Computer Science',
        college: candidate.college || 'Accredited University',
        graduation_year: candidate.graduation_year || 2026,
      },
      qualification_breakdown: {
        skills_match_pct: skillScore,
        experience_fit_pct: expScore,
        education_relevance_pct: eduScore,
      },
      application_status: applicationMap[candidate.id] || 'NOT_APPLIED',
    });
  }

  // Sort descending by match score
  rankedList.sort((a, b) => b.match_score - a.match_score);

  const paginated = rankedList.slice((page - 1) * limit, page * limit);

  return {
    candidates: paginated,
    total: rankedList.length,
    target_job: {
      id: targetJob.id,
      title: targetJob.title,
      company_name: targetJob.company_name,
      location: targetJob.location,
      experience_level: targetJob.experience_level,
      required_skills_count: requiredJobSkills.length,
    },
    page: parseInt(page, 10),
    limit: parseInt(limit, 10),
  };
}

/**
 * 11. Single Candidate Comprehensive Profile View (Recruiter)
 */
export async function getCandidateDetails(userId, candidateId, { job_id } = {}) {
  await getRecruiterContext(userId);

  const candRes = await query(`SELECT * FROM student_profiles WHERE id = $1`, [candidateId]);
  if (candRes.rows.length === 0) {
    const error = new Error('Candidate profile not found');
    error.statusCode = 404;
    throw error;
  }
  const candidate = candRes.rows[0];

  // User details
  const userRes = await query(`SELECT email, full_name FROM users WHERE id = $1`, [candidate.user_id]);
  const user = userRes.rows[0] || {};

  // Skills
  const skillsRes = await query(
    `SELECT s.name, s.category, ss.proficiency_level, ss.verified
     FROM student_skills ss
     JOIN skills s ON ss.skill_id = s.id
     WHERE ss.student_profile_id = $1`,
    [candidateId]
  );

  // Projects
  const projRes = await query(`SELECT * FROM projects WHERE student_profile_id = $1 ORDER BY created_at DESC`, [candidateId]);
  const projects = projRes.rows.map(p => ({
    ...p,
    skills_learned: Array.isArray(p.skills_learned) ? p.skills_learned : (typeof p.skills_learned === 'string' ? JSON.parse(p.skills_learned) : []),
    technology_stack: Array.isArray(p.technology_stack) ? p.technology_stack : (typeof p.technology_stack === 'string' ? JSON.parse(p.technology_stack) : []),
  }));

  // Assessments
  const assessRes = await query(
    `SELECT skill_name, current_difficulty, score_percentage, passed, proficiency_awarded, time_taken_seconds
     FROM skill_assessments
     WHERE student_profile_id = $1 AND status = 'COMPLETED'`,
    [candidateId]
  );

  // Applications
  const appsRes = await query(
    `SELECT id, job_id, company_name, role_title, status, applied_date, interview_date, notes
     FROM job_applications
     WHERE student_profile_id = $1`,
    [candidateId]
  );

  // Resume summary if available
  const resumeRes = await query(
    `SELECT overall_score, skills, projects, experience, education FROM resume_analysis WHERE student_profile_id = $1 ORDER BY created_at DESC LIMIT 1`,
    [candidateId]
  );
  const resumeAnalysis = resumeRes.rows[0] || null;

  // Rank against specified job if provided
  let matchAnalysis = null;
  if (job_id) {
    const ranked = await getRankedCandidates(userId, { job_id, limit: 100 });
    const match = ranked.candidates.find(c => c.candidate_id === candidateId);
    if (match) {
      matchAnalysis = {
        job_id,
        job_title: ranked.target_job?.title,
        match_score: match.match_score,
        matching_skills: match.matching_skills,
        missing_skills: match.missing_skills,
        qualification_breakdown: match.qualification_breakdown,
        application_status: match.application_status,
      };
    }
  }

  return {
    candidate: {
      id: candidate.id,
      full_name: candidate.full_name || user.full_name,
      email: user.email,
      headline: candidate.headline || 'Software Engineering Candidate',
      bio: candidate.bio || '',
      location: candidate.location || 'Remote',
      work_preference: candidate.work_preference || 'Flexible',
      education: {
        degree: candidate.degree || 'Bachelor of Science in Computer Science',
        college: candidate.college || 'Accredited University',
        branch: candidate.branch || 'Computer Science',
        graduation_year: candidate.graduation_year || 2026,
      },
      experience: {
        level: candidate.experience_level || 'Intermediate',
        preferred_roles: candidate.preferred_roles || [],
      },
      career_readiness_score: candidate.career_readiness_score || 85.00,
    },
    skills: skillsRes.rows,
    projects,
    assessments: assessRes.rows,
    applications: appsRes.rows,
    resume_analysis: resumeAnalysis,
    match_analysis: matchAnalysis,
  };
}

/**
 * 12. Company Profile Management
 */
export async function getCompanyProfile(userId) {
  const { recruiter, company } = await getRecruiterContext(userId);
  return {
    company,
    recruiter: {
      id: recruiter.id,
      designation: recruiter.designation,
      department: recruiter.department,
      verification_status: recruiter.verification_status,
    },
  };
}

export async function updateCompanyProfile(userId, updateData) {
  const { company } = await getRecruiterContext(userId);

  const name = updateData.name || company.name;
  const industry = updateData.industry || company.industry;
  const website = updateData.website || company.website;
  const logo_url = updateData.logo_url || company.logo_url;
  const description = updateData.description || company.description;
  const company_size = updateData.company_size || company.company_size;
  const location = updateData.location || company.location;

  const res = await query(
    `UPDATE companies SET
      name = $1, industry = $2, website = $3, logo_url = $4,
      description = $5, company_size = $6, location = $7,
      updated_at = CURRENT_TIMESTAMP
     WHERE id = $8 RETURNING *`,
    [name, industry, website, logo_url, description, company_size, location, company.id]
  );

  return res.rows[0];
}

export async function updateRecruiterProfile(userId, { designation, department }) {
  const { recruiter } = await getRecruiterContext(userId);

  const newDesig = designation || recruiter.designation;
  const newDept = department || recruiter.department;

  const res = await query(
    `UPDATE recruiter_profiles SET designation = $1, department = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *`,
    [newDesig, newDept, recruiter.id]
  );

  return res.rows[0];
}
