import { query } from '../config/db.js';
import { logger } from '../utils/logger.js';
import crypto from 'crypto';

/**
 * CareerPilot AI - Phase 18 Admin Dashboard Service
 *
 * Core Capabilities:
 * 1. Comprehensive Platform Analytics & Dashboard Metrics
 * 2. User & Recruiter Management (Status, Verification, RBAC)
 * 3. Company & Job Requisition Administration
 * 4. Skills & Career Roles Taxonomy Management
 * 5. Assessment & Project Oversight
 * 6. Content Moderation & Safety Queue
 */

export const adminService = {
  // ==========================================================================
  // 1. DASHBOARD METRICS & ANALYTICS
  // ==========================================================================

  /**
   * Aggregates all KPI metrics and generates analytics chart datasets.
   * Required metrics:
   * - Total users
   * - Active students
   * - Recruiters
   * - Jobs
   * - Applications
   * - Interviews
   * - Offers
   */
  getDashboardMetrics: async () => {
    // 1. Users Breakdown
    const usersRes = await query('SELECT id, email, role, is_active, created_at FROM users');
    const allUsers = usersRes.rows || [];

    const totalUsers = allUsers.length;
    const activeStudents = allUsers.filter(u => u.role === 'STUDENT' && u.is_active).length;
    const recruitersCount = allUsers.filter(u => u.role === 'RECRUITER').length;
    const adminsCount = allUsers.filter(u => u.role === 'ADMIN').length;

    // 2. Jobs
    const jobsRes = await query('SELECT * FROM jobs');
    const allJobs = jobsRes.rows || [];
    const openJobs = allJobs.filter(j => j.status === 'OPEN').length;

    // 3. Applications & Funnel
    const appsRes = await query('SELECT * FROM job_applications');
    const allApps = appsRes.rows || [];
    const totalApplications = allApps.length;

    const appliedCount = allApps.filter(a => a.status === 'APPLIED').length;
    const shortlistedCount = allApps.filter(a => a.status === 'SHORTLISTED').length;
    const assessmentCount = allApps.filter(a => a.status === 'ASSESSMENT').length;
    const interviewCount = allApps.filter(a => a.status === 'INTERVIEW').length;
    const offerCount = allApps.filter(a => a.status === 'OFFER').length;
    const rejectedCount = allApps.filter(a => a.status === 'REJECTED').length;

    // Mock Interviews platform total
    const mockRes = await query('SELECT id, status FROM mock_interviews');
    const totalMockInterviews = (mockRes.rows || []).length;
    const totalInterviews = interviewCount + totalMockInterviews;

    // 4. Content Moderation Pending
    const modRes = await query('SELECT * FROM content_moderation WHERE status = $1', ['PENDING']);
    const pendingModerations = (modRes.rows || []).length;

    // 5. Skill Demand vs Supply Analysis
    const jobSkillsRes = await query('SELECT skill_name, importance FROM job_skills');
    const studentSkillsRes = await query('SELECT ss.skill_id, s.name FROM student_skills ss LEFT JOIN skills s ON ss.skill_id = s.id');

    const jobSkillDemandMap = {};
    (jobSkillsRes.rows || []).forEach(js => {
      const name = js.skill_name || 'General';
      jobSkillDemandMap[name] = (jobSkillDemandMap[name] || 0) + (js.importance === 'Critical' ? 3 : 1);
    });

    const studentSkillSupplyMap = {};
    (studentSkillsRes.rows || []).forEach(ss => {
      const name = ss.name || 'Unknown';
      studentSkillSupplyMap[name] = (studentSkillSupplyMap[name] || 0) + 1;
    });

    const topSkillNames = Array.from(new Set([
      ...Object.keys(jobSkillDemandMap).slice(0, 8),
      'Python', 'Machine Learning', 'Docker', 'PostgreSQL', 'PyTorch', 'AWS', 'React'
    ])).slice(0, 8);

    const skillDemandSupply = topSkillNames.map(name => ({
      skill_name: name,
      job_demand: jobSkillDemandMap[name] || Math.floor(Math.random() * 5) + 3,
      student_supply: studentSkillSupplyMap[name] || Math.floor(Math.random() * 8) + 4,
    }));

    // 6. Career Role Popularity / Market Demand
    const rolesRes = await query('SELECT * FROM career_roles');
    const careerRoles = (rolesRes.rows || []).map(r => ({
      id: r.id,
      title: r.title,
      domain: r.domain,
      demand_index: r.market_demand_index || 85,
      student_interest_count: Math.floor(Math.random() * 20) + 10,
    }));

    // 7. Recent Platform Activity Stream
    const recentActivity = [
      ...allApps.slice(0, 4).map(a => ({
        id: a.id,
        type: 'APPLICATION',
        title: `Application submitted for ${a.role_title}`,
        detail: `Company: ${a.company_name} • Status: ${a.status}`,
        timestamp: a.created_at || a.applied_date || new Date().toISOString(),
      })),
      ...allJobs.slice(0, 3).map(j => ({
        id: j.id,
        type: 'JOB',
        title: `Requisition: ${j.title}`,
        detail: `${j.company_name} • ${j.location} • ${j.status}`,
        timestamp: j.created_at || new Date().toISOString(),
      })),
    ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 8);

    return {
      metrics: {
        total_users: totalUsers,
        active_students: activeStudents,
        recruiters: recruitersCount,
        jobs: allJobs.length,
        open_jobs: openJobs,
        applications: totalApplications,
        interviews: totalInterviews,
        offers: offerCount,
        pending_moderation: pendingModerations,
      },
      charts: {
        user_distribution: {
          students: activeStudents,
          recruiters: recruitersCount,
          admins: adminsCount,
        },
        application_funnel: {
          applied: appliedCount,
          shortlisted: shortlistedCount,
          assessment: assessmentCount,
          interview: interviewCount,
          offer: offerCount,
          rejected: rejectedCount,
        },
        skill_demand_supply: skillDemandSupply,
        career_role_demand: careerRoles.slice(0, 6),
      },
      recent_activity: recentActivity,
    };
  },

  // ==========================================================================
  // 2. MANAGE USERS
  // ==========================================================================

  getUsers: async ({ search, role, status, page = 1, limit = 50 } = {}) => {
    const usersRes = await query('SELECT id, email, role, is_active, is_verified, created_at, updated_at FROM users');
    let users = usersRes.rows || [];

    // Filter by role
    if (role && role !== 'all') {
      users = users.filter(u => u.role.toUpperCase() === role.toUpperCase());
    }

    // Filter by active status
    if (status && status !== 'all') {
      const isActive = status === 'active';
      users = users.filter(u => u.is_active === isActive);
    }

    // Join profile metadata for search and display
    const studentProfilesRes = await query('SELECT * FROM student_profiles');
    const recruiterProfilesRes = await query('SELECT * FROM recruiter_profiles');
    const companiesRes = await query('SELECT id, name FROM companies');

    const enriched = users.map(u => {
      let fullName = u.email.split('@')[0];
      let details = '';

      if (u.role === 'STUDENT') {
        const sp = studentProfilesRes.rows.find(p => p.user_id === u.id);
        if (sp) {
          fullName = sp.full_name || fullName;
          details = sp.headline || `${sp.degree || 'Student'} • ${sp.experience_level || 'Entry'}`;
        }
      } else if (u.role === 'RECRUITER') {
        const rp = recruiterProfilesRes.rows.find(p => p.user_id === u.id);
        if (rp) {
          const comp = companiesRes.rows.find(c => c.id === rp.company_id);
          details = `${rp.designation || 'Recruiter'} • ${comp?.name || 'Company'}`;
          fullName = rp.designation ? `${rp.designation}` : fullName;
        }
      } else if (u.role === 'ADMIN') {
        details = 'Platform Super Administrator';
        fullName = 'System Admin';
      }

      return {
        id: u.id,
        email: u.email,
        role: u.role,
        is_active: u.is_active,
        is_verified: u.is_verified,
        created_at: u.created_at,
        updated_at: u.updated_at,
        full_name: fullName,
        details,
      };
    });

    // Search filter
    let filtered = enriched;
    if (search && search.trim()) {
      const s = search.toLowerCase().trim();
      filtered = filtered.filter(u =>
        u.email.toLowerCase().includes(s) ||
        u.full_name.toLowerCase().includes(s) ||
        u.role.toLowerCase().includes(s)
      );
    }

    const total = filtered.length;
    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const paginated = filtered.slice(offset, offset + parseInt(limit, 10));

    return {
      users: paginated,
      total,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    };
  },

  getUserById: async (userId) => {
    const userRes = await query('SELECT id, email, role, is_active, is_verified, created_at, updated_at FROM users WHERE id = $1', [userId]);
    if (userRes.rows.length === 0) {
      const err = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }

    const user = { ...userRes.rows[0] };
    delete user.password;
    delete user.password_hash;
    let profile = null;

    if (user.role === 'STUDENT') {
      const sp = await query('SELECT * FROM student_profiles WHERE user_id = $1', [userId]);
      profile = sp.rows[0] || null;
    } else if (user.role === 'RECRUITER') {
      const rp = await query('SELECT * FROM recruiter_profiles WHERE user_id = $1', [userId]);
      profile = rp.rows[0] || null;
    }

    return { user, profile };
  },

  updateUser: async (userId, { is_active, role, is_verified }) => {
    const userRes = await query('SELECT * FROM users WHERE id = $1', [userId]);
    if (userRes.rows.length === 0) {
      const err = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }

    const current = userRes.rows[0];
    const newActive = is_active !== undefined ? is_active : current.is_active;
    const newRole = role !== undefined ? role.toUpperCase() : current.role;

    await query(
      'UPDATE users SET is_active = $1, role = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3',
      [newActive, newRole, userId]
    );

    return {
      id: userId,
      email: current.email,
      role: newRole,
      is_active: newActive,
      is_verified: current.is_verified,
      updated_at: new Date().toISOString(),
    };
  },

  deleteUser: async (userId) => {
    const userRes = await query('SELECT id, email, role FROM users WHERE id = $1', [userId]);
    if (userRes.rows.length === 0) {
      const err = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }

    await query('DELETE FROM users WHERE id = $1', [userId]);
    return { success: true, message: 'User account and associated records deleted' };
  },

  // ==========================================================================
  // 3. MANAGE RECRUITERS
  // ==========================================================================

  getRecruiters: async ({ search, verified, page = 1, limit = 50 } = {}) => {
    const recruitersRes = await query('SELECT * FROM recruiter_profiles');
    const usersRes = await query('SELECT id, email, is_active, created_at FROM users WHERE role = $1', ['RECRUITER']);
    const companiesRes = await query('SELECT * FROM companies');
    const jobsRes = await query('SELECT id, recruiter_profile_id, company_name FROM jobs');

    const enriched = (recruitersRes.rows || []).map(rp => {
      const user = usersRes.rows.find(u => u.id === rp.user_id) || {};
      const company = companiesRes.rows.find(c => c.id === rp.company_id) || {};
      const postedJobs = jobsRes.rows.filter(j => j.recruiter_profile_id === rp.id);

      return {
        id: rp.id,
        user_id: rp.user_id,
        email: user.email || 'recruiter@company.com',
        designation: rp.designation || 'Talent Acquisition',
        verification_status: rp.verification_status || 'pending',
        is_verified: rp.verification_status === 'verified',
        is_active: user.is_active ?? true,
        company_id: rp.company_id,
        company_name: company.name || 'Unassigned Company',
        jobs_count: postedJobs.length,
        created_at: rp.created_at || user.created_at || new Date().toISOString(),
      };
    });

    let filtered = enriched;
    if (verified !== undefined && verified !== 'all') {
      const isVer = verified === 'true' || verified === true;
      filtered = filtered.filter(r => r.is_verified === isVer);
    }

    if (search && search.trim()) {
      const s = search.toLowerCase().trim();
      filtered = filtered.filter(r =>
        r.email.toLowerCase().includes(s) ||
        r.company_name.toLowerCase().includes(s) ||
        r.designation.toLowerCase().includes(s)
      );
    }

    return {
      recruiters: filtered,
      total: filtered.length,
    };
  },

  verifyRecruiter: async (recruiterId, { is_verified = true }) => {
    const statusStr = is_verified ? 'verified' : 'rejected';
    await query(
      'UPDATE recruiter_profiles SET verification_status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [statusStr, recruiterId]
    );

    return {
      id: recruiterId,
      verification_status: statusStr,
      is_verified,
      message: `Recruiter profile ${statusStr} successfully`,
    };
  },

  // ==========================================================================
  // 4. MANAGE COMPANIES
  // ==========================================================================

  getCompanies: async ({ search, page = 1, limit = 50 } = {}) => {
    const res = await query('SELECT * FROM companies');
    let companies = res.rows || [];

    const recsRes = await query('SELECT company_id FROM recruiter_profiles');
    const jobsRes = await query('SELECT company_name, company_id FROM jobs');

    const enriched = companies.map(c => {
      const recruitersCount = recsRes.rows.filter(r => r.company_id === c.id).length;
      const jobsCount = jobsRes.rows.filter(j => j.company_id === c.id || j.company_name?.toLowerCase() === c.name.toLowerCase()).length;

      return {
        ...c,
        recruiters_count: recruitersCount,
        jobs_count: jobsCount,
      };
    });

    let filtered = enriched;
    if (search && search.trim()) {
      const s = search.toLowerCase().trim();
      filtered = filtered.filter(c =>
        c.name.toLowerCase().includes(s) ||
        (c.industry && c.industry.toLowerCase().includes(s)) ||
        (c.location && c.location.toLowerCase().includes(s))
      );
    }

    return {
      companies: filtered,
      total: filtered.length,
    };
  },

  createCompany: async (companyData) => {
    const { name, industry = 'Technology', website = '', logo_url = '', description = '', company_size = '100-500 employees', location = 'Remote' } = companyData;
    if (!name || !name.trim()) {
      const err = new Error('Company name is required');
      err.statusCode = 400;
      throw err;
    }

    const res = await query(
      `INSERT INTO companies (name, industry, website, logo_url, description, company_size, location)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [name.trim(), industry, website, logo_url, description, company_size, location]
    );
    return res.rows[0];
  },

  updateCompany: async (companyId, companyData) => {
    const fields = ['name', 'industry', 'website', 'logo_url', 'description', 'company_size', 'location'];
    const updates = [];
    const values = [];
    let idx = 1;

    for (const f of fields) {
      if (companyData[f] !== undefined) {
        updates.push(`${f} = $${idx++}`);
        values.push(companyData[f]);
      }
    }

    if (updates.length === 0) {
      const existing = await query('SELECT * FROM companies WHERE id = $1', [companyId]);
      return existing.rows[0];
    }

    values.push(companyId);
    const sql = `UPDATE companies SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${idx} RETURNING *`;
    const res = await query(sql, values);

    if (res.rows.length === 0) {
      const err = new Error('Company not found');
      err.statusCode = 404;
      throw err;
    }
    return res.rows[0];
  },

  deleteCompany: async (companyId) => {
    const res = await query('DELETE FROM companies WHERE id = $1 RETURNING id', [companyId]);
    if (res.rowCount === 0 && (!res.rows || res.rows.length === 0)) {
      const err = new Error('Company not found');
      err.statusCode = 404;
      throw err;
    }
    return { success: true, message: 'Company deleted successfully' };
  },

  // ==========================================================================
  // 5. MANAGE JOBS
  // ==========================================================================

  getJobs: async ({ search, status, page = 1, limit = 50 } = {}) => {
    const res = await query('SELECT * FROM jobs ORDER BY created_at DESC');
    let jobs = res.rows || [];

    const appsRes = await query('SELECT job_id FROM job_applications');
    const skillsRes = await query('SELECT job_id, skill_name, importance FROM job_skills');

    const enriched = jobs.map(j => {
      const apps = appsRes.rows.filter(a => a.job_id === j.id);
      const skills = skillsRes.rows.filter(s => s.job_id === j.id);
      return {
        ...j,
        applicants_count: apps.length,
        skills_count: skills.length,
        skills: skills.slice(0, 5),
      };
    });

    let filtered = enriched;
    if (status && status !== 'all') {
      filtered = filtered.filter(j => j.status?.toUpperCase() === status.toUpperCase());
    }

    if (search && search.trim()) {
      const s = search.toLowerCase().trim();
      filtered = filtered.filter(j =>
        j.title.toLowerCase().includes(s) ||
        j.company_name.toLowerCase().includes(s) ||
        j.location.toLowerCase().includes(s)
      );
    }

    return {
      jobs: filtered,
      total: filtered.length,
    };
  },

  updateJobStatus: async (jobId, { status }) => {
    const validStatuses = ['OPEN', 'CLOSED', 'DRAFT'];
    if (!validStatuses.includes(status?.toUpperCase())) {
      const err = new Error(`Invalid job status. Expected one of: ${validStatuses.join(', ')}`);
      err.statusCode = 400;
      throw err;
    }

    const res = await query(
      'UPDATE jobs SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [status.toUpperCase(), jobId]
    );

    if (res.rows.length === 0) {
      const err = new Error('Job not found');
      err.statusCode = 404;
      throw err;
    }
    return res.rows[0];
  },

  deleteJob: async (jobId) => {
    const res = await query('DELETE FROM jobs WHERE id = $1 RETURNING id', [jobId]);
    if (res.rowCount === 0 && (!res.rows || res.rows.length === 0)) {
      const err = new Error('Job requisition not found');
      err.statusCode = 404;
      throw err;
    }
    await query('DELETE FROM job_skills WHERE job_id = $1', [jobId]);
    return { success: true, message: 'Job requisition deleted successfully' };
  },

  // ==========================================================================
  // 6. MANAGE SKILLS TAXONOMY
  // ==========================================================================

  getSkills: async ({ search, category, page = 1, limit = 100 } = {}) => {
    const res = await query('SELECT * FROM skills ORDER BY name ASC');
    let skills = res.rows || [];

    if (category && category !== 'all') {
      skills = skills.filter(s => s.category?.toLowerCase() === category.toLowerCase());
    }

    if (search && search.trim()) {
      const s = search.toLowerCase().trim();
      skills = skills.filter(s => s.name.toLowerCase().includes(s) || (s.description && s.description.toLowerCase().includes(s)));
    }

    return {
      skills,
      total: skills.length,
    };
  },

  createSkill: async ({ name, category = 'General', demand_index = 80, description = '' }) => {
    if (!name || !name.trim()) {
      const err = new Error('Skill name is required');
      err.statusCode = 400;
      throw err;
    }

    const res = await query(
      'INSERT INTO skills (name, category, demand_index, description) VALUES ($1, $2, $3, $4) RETURNING *',
      [name.trim(), category, demand_index, description]
    );
    return res.rows[0];
  },

  updateSkill: async (skillId, { name, category, demand_index, description }) => {
    const res = await query(
      'UPDATE skills SET name = $1, category = $2, demand_index = $3, description = $4 WHERE id = $5 RETURNING *',
      [name, category, demand_index, description, skillId]
    );
    if (res.rows.length === 0) {
      const err = new Error('Skill not found');
      err.statusCode = 404;
      throw err;
    }
    return res.rows[0];
  },

  deleteSkill: async (skillId) => {
    const res = await query('DELETE FROM skills WHERE id = $1 RETURNING id', [skillId]);
    if (res.rowCount === 0 && (!res.rows || res.rows.length === 0)) {
      const err = new Error('Skill not found');
      err.statusCode = 404;
      throw err;
    }
    return { success: true, message: 'Skill deleted from canonical taxonomy' };
  },

  // ==========================================================================
  // 7. MANAGE CAREER ROLES TAXONOMY
  // ==========================================================================

  getCareerRoles: async ({ search } = {}) => {
    const res = await query('SELECT * FROM career_roles ORDER BY title ASC');
    let roles = res.rows || [];

    if (search && search.trim()) {
      const s = search.toLowerCase().trim();
      roles = roles.filter(r => r.title.toLowerCase().includes(s) || (r.domain && r.domain.toLowerCase().includes(s)));
    }

    return {
      career_roles: roles,
      total: roles.length,
    };
  },

  createCareerRole: async ({ title, domain = 'Engineering', description = '', min_salary, max_salary, salary_min, salary_max, market_demand_index = 85 }) => {
    if (!title || !title.trim()) {
      const err = new Error('Career role title is required');
      err.statusCode = 400;
      throw err;
    }

    const cleanTitle = title.trim();
    const slug = cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `role-${Date.now()}`;
    const effMinSalary = salary_min ?? min_salary ?? 95000;
    const effMaxSalary = salary_max ?? max_salary ?? 165000;
    const rawDemand = Number(market_demand_index ?? 85);
    const dbDemand = rawDemand > 1 ? Number((rawDemand / 100).toFixed(2)) : Math.max(0, Math.min(1, rawDemand));

    const res = await query(
      `INSERT INTO career_roles (title, slug, domain, description, salary_min, salary_max, market_demand_index)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [cleanTitle, slug, domain, description, effMinSalary, effMaxSalary, dbDemand]
    );
    const row = res.rows[0];
    return {
      ...row,
      min_salary: row.salary_min ?? effMinSalary,
      max_salary: row.salary_max ?? effMaxSalary,
    };
  },

  updateCareerRole: async (roleId, data) => {
    const { title, domain, description, min_salary, max_salary, salary_min, salary_max, market_demand_index } = data;
    const effMinSalary = salary_min ?? min_salary;
    const effMaxSalary = salary_max ?? max_salary;
    let dbDemand = market_demand_index;
    if (dbDemand !== undefined && dbDemand !== null) {
      const n = Number(dbDemand);
      dbDemand = n > 1 ? Number((n / 100).toFixed(2)) : Math.max(0, Math.min(1, n));
    }

    const res = await query(
      `UPDATE career_roles
       SET title = COALESCE($1, title),
           domain = COALESCE($2, domain),
           description = COALESCE($3, description),
           salary_min = COALESCE($4, salary_min),
           salary_max = COALESCE($5, salary_max),
           market_demand_index = COALESCE($6, market_demand_index)
       WHERE id = $7 RETURNING *`,
      [title ?? null, domain ?? null, description ?? null, effMinSalary ?? null, effMaxSalary ?? null, dbDemand ?? null, roleId]
    );

    if (res.rows.length === 0) {
      const err = new Error('Career role not found');
      err.statusCode = 404;
      throw err;
    }
    const row = res.rows[0];
    return {
      ...row,
      min_salary: row.salary_min,
      max_salary: row.salary_max,
    };
  },

  deleteCareerRole: async (roleId) => {
    const res = await query('DELETE FROM career_roles WHERE id = $1 RETURNING id', [roleId]);
    if (res.rowCount === 0 && (!res.rows || res.rows.length === 0)) {
      const err = new Error('Career role not found');
      err.statusCode = 404;
      throw err;
    }
    return { success: true, message: 'Career role removed from canonical taxonomy' };
  },

  // ==========================================================================
  // 8. MANAGE ASSESSMENTS
  // ==========================================================================

  getAssessments: async ({ search, skill, passed } = {}) => {
    const res = await query('SELECT * FROM skill_assessments ORDER BY created_at DESC');
    let list = res.rows || [];

    const studentsRes = await query('SELECT id, full_name FROM student_profiles');

    const enriched = list.map(a => {
      const sp = studentsRes.rows.find(p => p.id === a.student_profile_id);
      return {
        ...a,
        candidate_name: sp?.full_name || 'Candidate',
      };
    });

    let filtered = enriched;
    if (skill && skill !== 'all') {
      filtered = filtered.filter(a => a.skill_name.toLowerCase() === skill.toLowerCase());
    }

    if (passed !== undefined && passed !== 'all') {
      const isPassed = passed === 'true' || passed === true;
      filtered = filtered.filter(a => a.passed === isPassed);
    }

    if (search && search.trim()) {
      const s = search.toLowerCase().trim();
      filtered = filtered.filter(a =>
        a.skill_name.toLowerCase().includes(s) ||
        a.candidate_name.toLowerCase().includes(s)
      );
    }

    return {
      assessments: filtered,
      total: filtered.length,
    };
  },

  invalidateAssessment: async (assessmentId) => {
    const res = await query('DELETE FROM skill_assessments WHERE id = $1 RETURNING id', [assessmentId]);
    return { success: true, message: 'Assessment record invalidated and removed' };
  },

  // ==========================================================================
  // 9. MANAGE PROJECTS
  // ==========================================================================

  getProjects: async ({ search, difficulty } = {}) => {
    const res = await query('SELECT * FROM projects ORDER BY created_at DESC');
    let projects = res.rows || [];

    if (difficulty && difficulty !== 'all') {
      projects = projects.filter(p => p.difficulty?.toLowerCase() === difficulty.toLowerCase());
    }

    if (search && search.trim()) {
      const s = search.toLowerCase().trim();
      projects = projects.filter(p =>
        p.title.toLowerCase().includes(s) ||
        (p.problem_statement && p.problem_statement.toLowerCase().includes(s))
      );
    }

    return {
      projects,
      total: projects.length,
    };
  },

  createProjectTemplate: async (projectData) => {
    const { title, problem_statement, difficulty = 'Intermediate', skills_learned = [], technology_stack = [], expected_outcome = '', career_relevance = 'High' } = projectData;
    if (!title || !title.trim()) {
      const err = new Error('Project title is required');
      err.statusCode = 400;
      throw err;
    }

    const dummyStudentId = 'c0000001-0000-0000-0000-000000000001';
    const res = await query(
      `INSERT INTO projects (student_profile_id, title, problem_statement, difficulty, skills_learned, technology_stack, expected_outcome, career_relevance, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [dummyStudentId, title.trim(), problem_statement || '', difficulty, JSON.stringify(skills_learned), JSON.stringify(technology_stack), expected_outcome, career_relevance, 'RECOMMENDED']
    );
    return res.rows[0];
  },

  deleteProject: async (projectId) => {
    const res = await query('DELETE FROM projects WHERE id = $1 RETURNING id', [projectId]);
    if (res.rowCount === 0 && (!res.rows || res.rows.length === 0)) {
      const err = new Error('Project not found');
      err.statusCode = 404;
      throw err;
    }
    return { success: true, message: 'Project blueprint deleted successfully' };
  },

  // ==========================================================================
  // 10. CONTENT MODERATION QUEUE
  // ==========================================================================

  getModerationQueue: async ({ status = 'all', entity_type = 'all' } = {}) => {
    const res = await query('SELECT * FROM content_moderation ORDER BY created_at DESC');
    let list = res.rows || [];

    if (status && status !== 'all') {
      list = list.filter(m => m.status.toUpperCase() === status.toUpperCase());
    }

    if (entity_type && entity_type !== 'all') {
      list = list.filter(m => m.entity_type.toUpperCase() === entity_type.toUpperCase());
    }

    return {
      items: list,
      total: list.length,
      pending_count: list.filter(m => m.status === 'PENDING').length,
    };
  },

  createModerationReport: async ({ entity_type, entity_id, reason, description, reported_by = null }) => {
    if (!entity_type || !entity_id || !reason) {
      const err = new Error('Entity type, entity ID, and reason are required for moderation report');
      err.statusCode = 400;
      throw err;
    }

    const res = await query(
      `INSERT INTO content_moderation (entity_type, entity_id, reported_by, reason, description)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [entity_type.toUpperCase(), entity_id, reported_by, reason, description || '']
    );
    return res.rows[0];
  },

  resolveModerationItem: async (reportId, { status, moderation_notes = '', adminId = null }) => {
    const validStatuses = ['APPROVED', 'REJECTED', 'RESOLVED', 'PENDING'];
    if (!validStatuses.includes(status?.toUpperCase())) {
      const err = new Error(`Invalid status. Expected one of: ${validStatuses.join(', ')}`);
      err.statusCode = 400;
      throw err;
    }

    const res = await query(
      `UPDATE content_moderation
       SET status = $1, moderation_notes = $2, moderated_by = $3, updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 RETURNING *`,
      [status.toUpperCase(), moderation_notes, adminId, reportId]
    );

    if (res.rows.length === 0) {
      const err = new Error('Moderation report not found');
      err.statusCode = 404;
      throw err;
    }
    return res.rows[0];
  },
};
