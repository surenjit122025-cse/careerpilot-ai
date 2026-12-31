import crypto from 'crypto';
import { query } from '../config/db.js';
import { logger } from '../utils/logger.js';
import { SEED_JOBS } from '../config/seedJobs.js';

let jobsSeedPromise = null;
let jobsSeedVerified = false;

export async function ensureJobsSeeded() {
  if (jobsSeedVerified) return;
  if (!jobsSeedPromise) {
    jobsSeedPromise = (async () => {
      try {
        const checkRes = await query('SELECT id FROM jobs LIMIT 1');
        if (checkRes.rows && checkRes.rows.length > 0) {
          jobsSeedVerified = true;
          return;
        }

        for (const job of SEED_JOBS) {
          await query(
            `INSERT INTO jobs (
              id, recruiter_profile_id, company_id, career_role_id,
              title, career_role_title, company_name, company_logo_url,
              description, responsibilities, requirements,
              location, work_mode, experience_level, min_experience_years,
              salary_min, salary_max, salary_currency, benefits, status
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
            ON CONFLICT (id) DO NOTHING`,
            [
              job.id,
              null,
              null,
              null,
              job.title,
              job.career_role_title,
              job.company_name,
              job.company_logo_url || null,
              job.description,
              JSON.stringify(job.responsibilities || []),
              JSON.stringify(job.requirements || []),
              job.location,
              job.work_mode,
              job.experience_level,
              job.min_experience_years || 0,
              job.salary_min || 0,
              job.salary_max || 0,
              job.salary_currency || 'INR',
              JSON.stringify(job.benefits || []),
              job.status || 'OPEN',
            ]
          );

          for (const s of job.skills || []) {
            await query(
              `INSERT INTO job_skills (job_id, skill_id, skill_name, importance, required_proficiency)
               VALUES ($1, $2, $3, $4, $5)`,
              [
                job.id,
                null,
                s.skill_name,
                s.importance || 'High',
                s.required_proficiency || 'Intermediate',
              ]
            );
          }
        }
        jobsSeedVerified = true;
        logger.info('Seeded canonical India tech jobs into database', { count: SEED_JOBS.length });
      } catch (err) {
        logger.warn('Auto-seeding jobs skipped or failed', { error: err?.message });
      } finally {
        jobsSeedPromise = null;
      }
    })();
  }
  return jobsSeedPromise;
}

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

const ROLE_SIMILARITY = {
  'machinelearningengineer': {
    'datascientist': 0.88,
    'dataengineer': 0.78,
    'aiengineer': 0.95,
    'deeplearningengineer': 0.95,
    'computervisionengineer': 0.85,
    'nlpengineer': 0.85,
    'softwareengineer': 0.70,
  },
  'datascientist': {
    'machinelearningengineer': 0.88,
    'dataanalyst': 0.85,
    'dataengineer': 0.75,
    'biengineer': 0.80,
  },
  'fullstackdeveloper': {
    'backenddeveloper': 0.90,
    'frontenddeveloper': 0.90,
    'softwareengineer': 0.92,
    'devopsengineer': 0.65,
  },
  'backenddeveloper': {
    'fullstackdeveloper': 0.90,
    'softwareengineer': 0.88,
    'cloudengineer': 0.75,
    'devopsengineer': 0.70,
  },
  'frontenddeveloper': {
    'fullstackdeveloper': 0.90,
    'softwareengineer': 0.80,
    'uiuxdeveloper': 0.85,
  },
  'devopsengineer': {
    'cloudengineer': 0.92,
    'site-reliabilityengineer': 0.92,
    'backenddeveloper': 0.70,
    'platformengineer': 0.90,
  },
  'cloudengineer': {
    'devopsengineer': 0.92,
    'sre': 0.90,
    'backenddeveloper': 0.75,
  },
};

/**
 * Retrieves student profile, skills, and resume data for job matching
 */
async function getStudentContext(studentUserId) {
  if (!studentUserId) return null;

  // 1. Fetch profile
  const profileRes = await query(
    `SELECT sp.*, cr.title AS target_career
     FROM student_profiles sp
     LEFT JOIN career_roles cr ON sp.target_career_id = cr.id
     WHERE sp.user_id = $1`,
    [studentUserId]
  );
  if (profileRes.rows.length === 0) {
    return null;
  }
  const profile = profileRes.rows[0];

  // 2. Fetch skills
  const skillsRes = await query(
    `SELECT ss.id, ss.skill_id AS "skillId", s.name, s.category, ss.proficiency_level AS "proficiencyLevel", ss.verified, ss.created_at AS "createdAt"
     FROM student_skills ss
     JOIN skills s ON ss.skill_id = s.id
     WHERE ss.student_profile_id = $1`,
    [profile.id]
  );

  // 3. Fetch latest parsed resume skills if available
  let resumeSkills = [];
  try {
    const resumeRes = await query(
      `SELECT ra.skills, ra.raw_parsed_data
       FROM resume_analysis ra 
       JOIN resumes r ON ra.resume_id = r.id 
       WHERE r.student_profile_id = $1 
       ORDER BY ra.created_at DESC LIMIT 1`,
      [profile.id]
    );
    if (resumeRes.rows.length > 0) {
      const analysis = resumeRes.rows[0];
      const rawParsed =
        typeof analysis.raw_parsed_data === 'string'
          ? JSON.parse(analysis.raw_parsed_data)
          : analysis.raw_parsed_data || {};
      const parsedTech = Array.isArray(rawParsed?.technical_skills) ? rawParsed.technical_skills : [];
      const parsedGen = Array.isArray(analysis.skills)
        ? analysis.skills
        : typeof analysis.skills === 'string'
        ? JSON.parse(analysis.skills)
        : [];
      resumeSkills = [...parsedTech, ...parsedGen];
    }
  } catch (err) {
    logger.warn('Could not query resume analysis for matching context', { error: err.message });
  }

  // Unified candidate skills map: normalizedName -> { name, proficiency, rank }
  const candidateSkills = new Map();

  // Add resume skills with default Intermediate
  resumeSkills.forEach((item) => {
    const skillName = typeof item === 'string' ? item : (item.name || item.skill_name || '');
    if (skillName) {
      const norm = normalizeToken(skillName);
      candidateSkills.set(norm, {
        name: skillName,
        proficiency: 'Intermediate',
        rank: PROFICIENCY_RANKS.intermediate,
      });
    }
  });

  // Explicit student_skills override with actual proficiency
  skillsRes.rows.forEach((row) => {
    const skillName = row.name || '';
    if (skillName) {
      const norm = normalizeToken(skillName);
      const prof = (row.proficiencyLevel || row.proficiency || row.proficiency_level || 'Intermediate').toLowerCase();
      const rank = PROFICIENCY_RANKS[prof] || 2;
      candidateSkills.set(norm, {
        name: skillName,
        proficiency: row.proficiencyLevel || row.proficiency || row.proficiency_level || 'Intermediate',
        rank,
      });
    }
  });

  return {
    profile,
    skills: candidateSkills,
  };
}

/**
 * Multi-pillar AI Semantic Job Match Algorithm
 */
export function calculateJobMatch(studentContext, job, jobSkills = []) {
  if (!studentContext || !studentContext.profile) {
    return null;
  }

  const { profile, skills: candidateSkills } = studentContext;

  // 1. SKILL ALIGNMENT (50% weight)
  let skillScore = 75; // Default if no skills defined on job
  const matchingSkills = [];
  const missingSkills = [];

  if (jobSkills.length > 0) {
    let earnedSkillPoints = 0;
    let maxSkillPoints = 0;

    for (const reqSkill of jobSkills) {
      const normJobSkill = normalizeToken(reqSkill.skill_name);
      const reqProf = (reqSkill.required_proficiency || 'Intermediate').toLowerCase();
      const reqRank = PROFICIENCY_RANKS[reqProf] || 2;
      const imp = (reqSkill.importance || 'High').toLowerCase();
      const weight = IMPORTANCE_WEIGHTS[imp] || 2.0;

      maxSkillPoints += weight;

      // Check if student has skill (exact or substring token match)
      let matchedSkill = candidateSkills.get(normJobSkill);
      if (!matchedSkill) {
        for (const [candNorm, candData] of candidateSkills.entries()) {
          if (candNorm.includes(normJobSkill) || normJobSkill.includes(candNorm)) {
            matchedSkill = candData;
            break;
          }
        }
      }

      if (matchedSkill) {
        let ratio = 1.0;
        if (matchedSkill.rank < reqRank) {
          const diff = reqRank - matchedSkill.rank;
          ratio = diff === 1 ? 0.75 : 0.50;
        } else if (matchedSkill.rank > reqRank) {
          ratio = 1.05; // Slight bonus for exceeding proficiency
        }

        earnedSkillPoints += weight * Math.min(ratio, 1.05);

        matchingSkills.push({
          skill_name: reqSkill.skill_name,
          importance: reqSkill.importance || 'High',
          required_proficiency: reqSkill.required_proficiency || 'Intermediate',
          candidate_proficiency: matchedSkill.proficiency,
          match_ratio: Math.round(ratio * 100),
        });
      } else {
        missingSkills.push({
          skill_name: reqSkill.skill_name,
          importance: reqSkill.importance || 'High',
          required_proficiency: reqSkill.required_proficiency || 'Intermediate',
        });
      }
    }

    skillScore = maxSkillPoints > 0
      ? Math.min(100, Math.round((earnedSkillPoints / maxSkillPoints) * 100))
      : 80;
  }

  // 2. TARGET CAREER & ROLE ALIGNMENT (25% weight)
  let roleScore = 65;
  const targetCareerNorm = normalizeToken(profile.target_career || '');
  const jobRoleNorm = normalizeToken(job.career_role_title || '');
  const jobTitleNorm = normalizeToken(job.title || '');

  const prefRoles = Array.isArray(profile.preferred_roles) ? profile.preferred_roles : [];
  const hasPreferredRoleMatch = prefRoles.some(pr => {
    const prn = normalizeToken(pr);
    return prn === jobRoleNorm || jobTitleNorm.includes(prn) || prn.includes(jobRoleNorm);
  });

  if (targetCareerNorm && (targetCareerNorm === jobRoleNorm || jobTitleNorm.includes(targetCareerNorm) || targetCareerNorm.includes(jobRoleNorm))) {
    roleScore = 100;
  } else if (hasPreferredRoleMatch) {
    roleScore = 100;
  } else if (targetCareerNorm && jobRoleNorm) {
    const directSim = ROLE_SIMILARITY[targetCareerNorm]?.[jobRoleNorm] ||
                      ROLE_SIMILARITY[jobRoleNorm]?.[targetCareerNorm];
    if (directSim) {
      roleScore = Math.round(directSim * 100);
    } else {
      const domains = Array.isArray(profile.interested_domains) ? profile.interested_domains : [];
      const hasDomain = domains.some(d => {
        const dn = normalizeToken(d);
        return jobRoleNorm.includes(dn) || jobTitleNorm.includes(dn) || (job.description || '').toLowerCase().includes(d.toLowerCase());
      });
      roleScore = hasDomain ? 75 : 60;
    }
  }

  // 3. EXPERIENCE LEVEL FIT (15% weight)
  let expScore = 75;
  const candExp = String(profile.experience_level || 'Beginner').toLowerCase();
  const jobExp = String(job.experience_level || 'Mid-level').toLowerCase();

  if (candExp.includes('beginner') || candExp.includes('entry')) {
    if (jobExp.includes('entry')) expScore = 100;
    else if (jobExp.includes('mid')) expScore = 70;
    else if (jobExp.includes('senior')) expScore = 35;
    else expScore = 20;
  } else if (candExp.includes('intermediate') || candExp.includes('mid')) {
    if (jobExp.includes('entry')) expScore = 95;
    else if (jobExp.includes('mid')) expScore = 100;
    else if (jobExp.includes('senior')) expScore = 75;
    else expScore = 50;
  } else if (candExp.includes('advanced') || candExp.includes('senior') || candExp.includes('expert')) {
    if (jobExp.includes('senior') || jobExp.includes('lead')) expScore = 100;
    else if (jobExp.includes('mid')) expScore = 95;
    else expScore = 80;
  }

  // 4. WORK MODE & LOCATION FIT (10% weight)
  let workLocScore = 80;
  const prefWork = String(profile.work_preference || 'Flexible').toLowerCase();
  const jobWork = String(job.work_mode || 'Hybrid').toLowerCase();

  if (prefWork === 'flexible' || jobWork === 'remote' || prefWork === jobWork) {
    workLocScore = 100;
  } else {
    workLocScore = 70;
  }

  // Check location overlap
  const candLocs = Array.isArray(profile.preferred_locations) ? profile.preferred_locations : [];
  if (profile.location) candLocs.push(profile.location);
  const candLocNorms = candLocs.map(l => normalizeToken(l));
  const jobLocNorm = normalizeToken(job.location || '');

  const hasLocMatch = candLocNorms.some(cl => jobLocNorm.includes(cl) || cl.includes(jobLocNorm));
  if (!hasLocMatch && jobWork !== 'remote') {
    workLocScore = Math.max(50, workLocScore - 15);
  }

  // Multi-pillar weighted composite score
  const rawScore = 0.50 * skillScore + 0.25 * roleScore + 0.15 * expScore + 0.10 * workLocScore;
  const matchScore = Math.max(20, Math.min(98, Math.round(rawScore)));

  // Recommendation classification
  let recommendation = 'Reach';
  if (matchScore >= 85) recommendation = 'Strong Match';
  else if (matchScore >= 70) recommendation = 'Good Match';
  else if (matchScore >= 55) recommendation = 'Moderate Match';

  // Explainable personalized fit rationale
  let fitRationale = '';
  const criticalMissing = missingSkills.filter(s => s.importance === 'Critical');
  if (recommendation === 'Strong Match') {
    fitRationale = `Outstanding candidate alignment (${matchScore}%). You possess ${matchingSkills.length} of ${jobSkills.length} required skills, matching core proficiencies for ${job.title}.`;
  } else if (recommendation === 'Good Match') {
    const tip = criticalMissing.length > 0
      ? `Acquiring ${criticalMissing[0].skill_name} will significantly enhance your candidacy.`
      : `Strong baseline match with ${matchingSkills.length} matching skills.`;
    fitRationale = `Solid profile match (${matchScore}%) for ${job.career_role_title}. ${tip}`;
  } else if (recommendation === 'Moderate Match') {
    const missingNames = missingSkills.slice(0, 2).map(s => s.skill_name).join(' & ');
    fitRationale = `Moderate alignment (${matchScore}%). Upskilling in ${missingNames || 'core technologies'} will help bridge the gap for this role.`;
  } else {
    fitRationale = `Challenging match (${matchScore}%). This role requires specialized capabilities (${missingSkills.slice(0, 2).map(s => s.skill_name).join(', ')}) beyond your current profile.`;
  }

  return {
    match_score: matchScore,
    recommendation,
    matching_skills: matchingSkills,
    missing_skills: missingSkills,
    matching_skills_count: matchingSkills.length,
    missing_skills_count: missingSkills.length,
    breakdown: {
      skill_alignment: Math.round(skillScore),
      role_alignment: Math.round(roleScore),
      experience_fit: Math.round(expScore),
      preference_fit: Math.round(workLocScore),
    },
    fit_rationale: fitRationale,
  };
}

/**
 * Retrieve jobs with full search, filtering, sorting, pagination, and student matching
 */
export async function getJobs(studentUserId = null, filters = {}, pagination = {}) {
  await ensureJobsSeeded();
  const page = Math.max(1, parseInt(pagination.page || 1, 10));
  const limit = Math.max(1, Math.min(50, parseInt(pagination.limit || 9, 10)));
  const offset = (page - 1) * limit;

  // 1. Fetch all open jobs
  const jobsRes = await query('SELECT * FROM jobs WHERE status = $1', ['OPEN']);
  let allJobs = jobsRes.rows.map(formatJobRow);

  // 2. Fetch all skills for these jobs
  const skillsRes = await query('SELECT * FROM job_skills');
  const skillsByJobId = new Map();
  skillsRes.rows.forEach(skill => {
    if (!skillsByJobId.has(skill.job_id)) {
      skillsByJobId.set(skill.job_id, []);
    }
    skillsByJobId.get(skill.job_id).push(skill);
  });

  // Attach skills to all jobs
  allJobs.forEach(job => {
    job.skills = skillsByJobId.get(job.id) || [];
  });

  // 3. Prepare student context if authenticated
  let studentContext = null;
  if (studentUserId) {
    try {
      studentContext = await getStudentContext(studentUserId);
    } catch (err) {
      logger.warn('Failed to load student context for jobs listing', { error: err.message });
    }
  }

  // Attach match data to each job
  allJobs.forEach(job => {
    if (studentContext) {
      const match = calculateJobMatch(studentContext, job, job.skills);
      job.match = match;
      job.match_score = match.match_score;
      job.recommendation = match.recommendation;
    } else {
      job.match = null;
      job.match_score = null;
      job.recommendation = null;
    }
  });

  // 4. Compute available filter values from the complete job set before filtering
  const availableFilters = {
    roles: Array.from(new Set(allJobs.map(j => j.career_role_title).filter(Boolean))).sort(),
    locations: Array.from(new Set(allJobs.map(j => j.location).filter(Boolean))).sort(),
    companies: Array.from(new Set(allJobs.map(j => j.company_name).filter(Boolean))).sort(),
    experienceLevels: ['Entry-level', 'Mid-level', 'Senior', 'Lead'],
    workModes: ['Remote', 'Hybrid', 'On-site'],
  };

  // 5. Apply filters
  let filtered = allJobs;

  // Search keyword (title, description, company, role, requirements)
  const searchQuery = String(filters.search || filters.q || '').trim().toLowerCase();
  if (searchQuery) {
    filtered = filtered.filter(j => {
      const titleMatch = (j.title || '').toLowerCase().includes(searchQuery);
      const companyMatch = (j.company_name || '').toLowerCase().includes(searchQuery);
      const descMatch = (j.description || '').toLowerCase().includes(searchQuery);
      const roleMatch = (j.career_role_title || '').toLowerCase().includes(searchQuery);
      const skillMatch = (j.skills || []).some(s => s.skill_name.toLowerCase().includes(searchQuery));
      return titleMatch || companyMatch || descMatch || roleMatch || skillMatch;
    });
  }

  // Filter by Role
  if (filters.role && filters.role !== 'all') {
    const roleTerm = filters.role.toLowerCase();
    filtered = filtered.filter(j => (j.career_role_title || '').toLowerCase().includes(roleTerm));
  }

  // Filter by Location
  if (filters.location && filters.location !== 'all') {
    const locTerm = filters.location.toLowerCase();
    filtered = filtered.filter(j => (j.location || '').toLowerCase().includes(locTerm));
  }

  // Filter by Experience Level
  if (filters.experience && filters.experience !== 'all') {
    const expTerm = filters.experience.toLowerCase();
    filtered = filtered.filter(j => (j.experience_level || '').toLowerCase() === expTerm);
  }

  // Filter by Work Mode
  if (filters.workMode && filters.workMode !== 'all') {
    const wmTerm = filters.workMode.toLowerCase();
    filtered = filtered.filter(j => (j.work_mode || '').toLowerCase() === wmTerm);
  }

  // Filter by Company
  if (filters.company && filters.company !== 'all') {
    const compTerm = filters.company.toLowerCase();
    filtered = filtered.filter(j => (j.company_name || '').toLowerCase().includes(compTerm));
  }

  // Filter by Skills (comma-separated or array)
  if (filters.skills) {
    const targetSkills = (Array.isArray(filters.skills) ? filters.skills : filters.skills.split(','))
      .map(s => normalizeToken(s))
      .filter(Boolean);

    if (targetSkills.length > 0) {
      filtered = filtered.filter(j => {
        const jobSkillTokens = (j.skills || []).map(s => normalizeToken(s.skill_name));
        return targetSkills.some(ts => jobSkillTokens.includes(ts));
      });
    }
  }

  // 6. Sorting
  const sortBy = filters.sort || (studentContext ? 'match' : 'recent');
  if (sortBy === 'match' && studentContext) {
    filtered.sort((a, b) => (b.match_score || 0) - (a.match_score || 0));
  } else if (sortBy === 'salary') {
    filtered.sort((a, b) => (b.salary_max || 0) - (a.salary_max || 0));
  } else if (sortBy === 'title') {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    // Default 'recent'
    filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  // 7. Paginate
  const total = filtered.length;
  const totalPages = Math.ceil(total / limit) || 1;
  const paginatedJobs = filtered.slice(offset, offset + limit);

  return {
    jobs: paginatedJobs,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasMore: page < totalPages,
    },
    availableFilters,
  };
}

/**
 * Retrieve single job by ID with full details and match breakdown
 */
export async function getJobById(jobId, studentUserId = null) {
  await ensureJobsSeeded();
  const jobRes = await query('SELECT * FROM jobs WHERE id = $1', [jobId]);
  if (jobRes.rows.length === 0) {
    const error = new Error('Job posting not found');
    error.statusCode = 404;
    throw error;
  }

  const job = formatJobRow(jobRes.rows[0]);

  // Fetch job skills
  const skillsRes = await query('SELECT * FROM job_skills WHERE job_id = $1', [jobId]);
  job.skills = skillsRes.rows.map(s => ({
    id: s.id,
    skill_name: s.skill_name,
    importance: s.importance,
    required_proficiency: s.required_proficiency,
  }));

  // Fetch student match if requested
  if (studentUserId) {
    const studentContext = await getStudentContext(studentUserId);
    job.match = calculateJobMatch(studentContext, job, job.skills);
  } else {
    job.match = null;
  }

  return job;
}

/**
 * On-demand AI Match calculation for a student and job
 */
export async function computeJobMatchForStudent(studentUserId, jobId) {
  const studentContext = await getStudentContext(studentUserId);
  if (!studentContext) {
    const error = new Error('Student profile not found. Please complete onboarding.');
    error.statusCode = 404;
    throw error;
  }

  const job = await getJobById(jobId, null);
  const match = calculateJobMatch(studentContext, job, job.skills);

  return {
    job_id: job.id,
    job_title: job.title,
    company_name: job.company_name,
    ...match,
  };
}

/**
 * Retrieve top recommended jobs for student
 */
export async function getRecommendedJobs(studentUserId, limit = 6) {
  await ensureJobsSeeded();
  const studentContext = await getStudentContext(studentUserId);
  if (!studentContext) {
    const error = new Error('Student profile not found. Please complete onboarding.');
    error.statusCode = 404;
    throw error;
  }

  const jobsRes = await query('SELECT * FROM jobs WHERE status = $1', ['OPEN']);
  const allJobs = jobsRes.rows.map(formatJobRow);

  const skillsRes = await query('SELECT * FROM job_skills');
  const skillsByJobId = new Map();
  skillsRes.rows.forEach(skill => {
    if (!skillsByJobId.has(skill.job_id)) {
      skillsByJobId.set(skill.job_id, []);
    }
    skillsByJobId.get(skill.job_id).push(skill);
  });

  const scoredJobs = allJobs.map(job => {
    job.skills = skillsByJobId.get(job.id) || [];
    const match = calculateJobMatch(studentContext, job, job.skills);
    return {
      ...job,
      match,
      match_score: match.match_score,
      recommendation: match.recommendation,
    };
  });

  // Sort descending by match score
  scoredJobs.sort((a, b) => b.match_score - a.match_score);

  return scoredJobs.slice(0, Math.max(1, limit));
}

/**
 * Create a new job posting (for recruiters)
 */
export async function createJob(recruiterUserId, jobData) {
  const {
    title,
    career_role_title,
    company_name,
    company_logo_url,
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
      null,
      null,
      null,
      title,
      career_role_title || title,
      company_name || 'Tech Innovator',
      company_logo_url || null,
      description,
      JSON.stringify(responsibilities),
      JSON.stringify(requirements),
      location,
      work_mode,
      experience_level,
      min_experience_years,
      salary_min,
      salary_max,
      salary_currency,
      JSON.stringify(benefits),
      'OPEN',
    ]
  );

  const createdJob = formatJobRow(insertJobRes.rows[0]);
  createdJob.skills = [];

  // Insert skills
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

export function formatJobRow(row) {
  const safeParse = (val, def = []) => {
    if (!val) return def;
    if (typeof val === 'string') {
      try { return JSON.parse(val); } catch { return def; }
    }
    return val;
  };

  return {
    ...row,
    responsibilities: safeParse(row.responsibilities, []),
    requirements: safeParse(row.requirements, []),
    benefits: safeParse(row.benefits, []),
    salary_min: parseFloat(row.salary_min || 0),
    salary_max: parseFloat(row.salary_max || 0),
    min_experience_years: parseInt(row.min_experience_years || 0, 10),
  };
}
