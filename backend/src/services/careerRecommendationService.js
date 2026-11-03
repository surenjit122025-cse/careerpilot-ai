import { query } from '../config/db.js';
import { logger } from '../utils/logger.js';
import { SEED_CAREER_ROLES, SEED_ROLE_SKILLS, SEED_SKILLS } from '../config/seedData.js';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

const PROFICIENCY_RANKS = {
  none: 0,
  beginner: 1,
  intermediate: 2,
  advanced: 3,
  expert: 4,
};

const STEM_KEYWORDS = [
  'computer science', 'computer engineering', 'information technology',
  'data science', 'software engineering', 'artificial intelligence',
  'electronics', 'mathematics', 'statistics', 'electrical', 'b.tech', 'bca', 'mca', 'b.e.'
];

function normalizeToken(str) {
  return (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Gathers complete context for a student candidate (Profile, Normalized Skills, Resume Analysis)
 */
export async function getStudentFullContext(userId) {
  // 1. Fetch Profile
  const profileRes = await query(
    `SELECT sp.*, u.email 
     FROM student_profiles sp 
     JOIN users u ON sp.user_id = u.id 
     WHERE sp.user_id = $1`,
    [userId]
  );

  if (!profileRes.rows || profileRes.rows.length === 0) {
    const error = new Error('Student profile not found');
    error.statusCode = 404;
    error.errorCode = 'PROFILE_NOT_FOUND';
    throw error;
  }

  const profile = profileRes.rows[0];

  const parseJsonField = (val) => {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    if (typeof val === 'string') {
      try { return JSON.parse(val); } catch { return []; }
    }
    return [];
  };

  profile.interested_domains = parseJsonField(profile.interested_domains);
  profile.preferred_roles = parseJsonField(profile.preferred_roles);
  profile.preferred_locations = parseJsonField(profile.preferred_locations);

  // 2. Fetch Explicit Student Skills
  const skillsRes = await query(
    `SELECT ss.id, ss.skill_id, ss.proficiency_level, s.name, s.category
     FROM student_skills ss
     JOIN skills s ON ss.skill_id = s.id
     WHERE ss.student_profile_id = $1`,
    [profile.id]
  );
  const studentSkills = skillsRes.rows || [];

  // 3. Fetch Latest Parsed Resume Analysis
  const resumeRes = await query(
    `SELECT ra.*, r.file_name, r.status
     FROM resumes r
     LEFT JOIN resume_analysis ra ON r.id = ra.resume_id
     WHERE r.student_profile_id = $1
     ORDER BY r.created_at DESC
     LIMIT 1`,
    [profile.id]
  );
  const latestResume = resumeRes.rows?.[0] || null;

  // Build unified skills array
  const unifiedSkillsMap = new Map();

  for (const s of studentSkills) {
    unifiedSkillsMap.set(normalizeToken(s.name), {
      skill_id: s.skill_id || s.skillId || '',
      name: s.name,
      proficiency_level: s.proficiency_level || s.proficiencyLevel || 'Intermediate',
      source: 'profile',
    });
  }

  if (latestResume?.skills && Array.isArray(latestResume.skills)) {
    for (const item of latestResume.skills) {
      const name = typeof item === 'string' ? item : item.name;
      const norm = normalizeToken(name);
      if (norm && !unifiedSkillsMap.has(norm)) {
        unifiedSkillsMap.set(norm, {
          skill_id: '',
          name,
          proficiency_level: 'Intermediate',
          source: 'resume',
        });
      }
    }
  }

  return {
    profile,
    candidateSkills: Array.from(unifiedSkillsMap.values()),
    latestResume,
  };
}

/**
 * Retrieves all canonical benchmark roles with their required skills and weights
 */
export async function getAllBenchmarkRolesWithSkills() {
  const rolesRes = await query(
    `SELECT id, title, slug, domain, description, salary_min, salary_max, market_demand_index 
     FROM career_roles 
     ORDER BY title ASC`
  );
  const roles = rolesRes.rows || SEED_CAREER_ROLES;

  const fullRoles = [];

  for (const r of roles) {
    const skillsRes = await query(
      `SELECT s.id as skill_id, s.name, s.category,
              crs.importance, crs.is_core, crs.required_proficiency, crs.weight
       FROM skills s
       JOIN career_role_skills crs ON s.id = crs.skill_id
       WHERE crs.career_role_id = $1
       ORDER BY crs.weight DESC`,
      [r.id]
    );

    let required_skills = skillsRes.rows || [];
    if (required_skills.length === 0) {
      const mapped = SEED_ROLE_SKILLS.filter(rs => rs.career_role_slug === r.slug);
      required_skills = mapped.map(rs => {
        const s = SEED_SKILLS.find(sk => sk.name === rs.skill_name) || {};
        return {
          skill_id: s.id || '',
          name: rs.skill_name,
          category: s.category || 'General',
          importance: rs.importance,
          is_core: rs.is_core,
          required_proficiency: rs.required_proficiency,
          weight: rs.weight,
        };
      });
    }

    fullRoles.push({
      ...r,
      required_skills,
    });
  }

  return fullRoles;
}

/**
 * Local deterministic scoring fallback engine mirroring the FastAPI ML model
 */
export function calculateLocalRecommendations(candidateInput, benchmarkRoles) {
  const candidateSkillsMap = new Map();
  for (const s of candidateInput.skills) {
    candidateSkillsMap.set(normalizeToken(s.name), s);
  }

  const results = benchmarkRoles.map((role) => {
    // 1. Skill Match
    let weightedPoints = 0;
    let totalWeights = 0;
    const matching_skills = [];
    const missing_skills = [];

    const reqSkills = role.required_skills || [];

    for (const req of reqSkills) {
      const skillId = req.skill_id || req.id || '';
      const reqNorm = normalizeToken(req.name);
      const weight = parseFloat(req.weight) || 1.0;
      const importance = req.importance || 'Critical';
      const reqProf = req.required_proficiency || 'Intermediate';
      const reqRank = PROFICIENCY_RANKS[reqProf.toLowerCase()] || 2;

      totalWeights += weight;

      // Check candidate match
      let match = null;
      for (const [candNorm, candData] of candidateSkillsMap.entries()) {
        if (candNorm === reqNorm || (candNorm.length > 3 && (candNorm.includes(reqNorm) || reqNorm.includes(candNorm)))) {
          match = candData;
          break;
        }
      }

      if (match) {
        const candProf = match.proficiency_level || 'Intermediate';
        const candRank = PROFICIENCY_RANKS[candProf.toLowerCase()] || 2;
        const ratio = candRank >= reqRank ? 1.0 : (candRank === reqRank - 1 ? 0.75 : 0.50);

        weightedPoints += (weight * ratio);
        matching_skills.push({
          skill_id: skillId,
          name: req.name,
          candidate_proficiency: candProf,
          required_proficiency: reqProf,
          importance,
          source: match.source || 'profile',
        });
      } else {
        const gap_severity = ['Critical', 'High', 'Medium', 'Low'].includes(importance) ? importance : 'High';
        missing_skills.push({
          skill_id: skillId,
          name: req.name,
          required_proficiency: reqProf,
          importance,
          gap_severity,
          weight,
          priority: 1,
        });
      }
    }

    missing_skills.sort((a, b) => {
      const impRank = { Critical: 0, High: 1, Medium: 2, Low: 3 };
      if (impRank[a.importance] !== impRank[b.importance]) {
        return impRank[a.importance] - impRank[b.importance];
      }
      return b.weight - a.weight;
    });

    missing_skills.forEach((m, idx) => {
      m.priority = idx + 1;
    });

    const skills_score = totalWeights > 0 ? (weightedPoints / totalWeights) * 100 : 50;

    // 2. Interests
    const prefRoles = (candidateInput.interests?.preferred_roles || []).map(r => r.toLowerCase());
    const intDomains = (candidateInput.interests?.interested_domains || []).map(d => d.toLowerCase());
    const roleTitle = role.title.toLowerCase();
    const roleDomain = role.domain.toLowerCase();

    let interest_score = 40;
    if (prefRoles.some(pr => pr.includes(roleTitle) || roleTitle.includes(pr))) {
      interest_score = 100;
    } else if (intDomains.some(idom => idom.includes(roleDomain) || roleDomain.includes(idom))) {
      interest_score = 90;
    } else if (intDomains.length > 0) {
      interest_score = 70;
    }

    // 3. Projects Relevance
    let projects_score = 50;
    const projectList = candidateInput.projects || [];
    if (projectList.length > 0) {
      let matchedProjTech = 0;
      const projCorpus = projectList.map(p => `${p.title || ''} ${p.description || ''} ${(p.tech_stack || []).join(' ')}`).join(' ').toLowerCase();
      for (const req of reqSkills) {
        if (projCorpus.includes(req.name.toLowerCase())) {
          matchedProjTech++;
        }
      }
      const pRatio = Math.min(1.0, matchedProjTech / Math.max(reqSkills.length, 3));
      projects_score = Math.min(100, 50 + (pRatio * 45) + (projectList.length >= 2 ? 5 : 0));
    }

    // 4. Experience Match
    let experience_score = 75;
    const expLvl = (candidateInput.experience_level || 'Entry-level').toLowerCase();
    if (expLvl.includes('mid') || expLvl.includes('senior')) {
      experience_score = 95;
    } else if (expLvl.includes('junior') || expLvl.includes('1')) {
      experience_score = 85;
    }

    // 5. Education
    let education_score = 75;
    const degText = `${candidateInput.education?.degree || ''} ${candidateInput.education?.branch || ''}`.toLowerCase();
    if (STEM_KEYWORDS.some(k => degText.includes(k))) {
      education_score = 95;
    } else if (degText.includes('engineering') || degText.includes('technology')) {
      education_score = 85;
    }

    // Composite Calculation: 50% Skills + 20% Interests + 15% Projects + 10% Experience + 5% Education
    const match_score = Math.round(
      (0.50 * skills_score) +
      (0.20 * interest_score) +
      (0.15 * projects_score) +
      (0.10 * experience_score) +
      (0.05 * education_score)
    );

    const matchNames = matching_skills.slice(0, 4).map(m => m.name);
    const skillsPhrase = matchNames.length > 0
      ? `matches ${matching_skills.length} of your verified skills including ${matchNames.join(', ')}`
      : 'aligns with your technical foundation';
    const domainPhrase = interest_score >= 80
      ? `directly supports your stated interest in ${role.domain}`
      : 'represents a high-velocity career trajectory in software engineering';
    const projectPhrase = projects_score >= 75
      ? 'Your hands-on projects demonstrate strong practical application in this domain.'
      : 'Building a focused capstone project in this specialty will quickly elevate your hiring readiness.';

    const why_fits = `This role ${skillsPhrase} and ${domainPhrase}. ${projectPhrase}`;

    let recommended_next_step = `Your skill set strongly matches ${role.title}! Focus on preparing for technical interviews and polishing system design concepts.`;
    if (missing_skills.length > 0) {
      const topTarget = missing_skills[0];
      const others = missing_skills.slice(1, 3).map(m => m.name);
      const otherStr = others.length > 0 ? ` alongside ${others.join(', ')}` : '';
      recommended_next_step = `Prioritize acquiring ${topTarget.required_proficiency} proficiency in ${topTarget.name}${otherStr} to eliminate your primary skill gap for this role.`;
    }

    return {
      role_id: role.id,
      title: role.title,
      slug: role.slug,
      domain: role.domain,
      description: role.description || '',
      salary_min: role.salary_min || 70000,
      salary_max: role.salary_max || 140000,
      market_demand_index: role.market_demand_index || 0.85,
      match_score,
      matching_skills,
      missing_skills,
      why_fits,
      recommended_next_step,
      score_breakdown: {
        skills_score: Math.round(skills_score),
        interest_score: Math.round(interest_score),
        projects_score: Math.round(projects_score),
        experience_score: Math.round(experience_score),
        education_score: Math.round(education_score),
      },
    };
  });

  results.sort((a, b) => b.match_score - a.match_score);
  return results;
}

/**
 * Computes career recommendations by calling FastAPI or running local scoring
 */
export async function computeCareerRecommendations(userId) {
  const { profile, candidateSkills, latestResume } = await getStudentFullContext(userId);
  const benchmarkRoles = await getAllBenchmarkRolesWithSkills();

  const candidateInput = {
    skills: candidateSkills,
    education: {
      degree: profile.degree || latestResume?.education?.[0]?.degree || 'Computer Science',
      branch: profile.branch || latestResume?.education?.[0]?.branch || 'Engineering',
      college: profile.college || latestResume?.education?.[0]?.institution || 'University',
      graduation_year: profile.graduation_year || 2026,
    },
    projects: (profile.projects && Array.isArray(profile.projects) && profile.projects.length > 0)
      ? profile.projects
      : (latestResume?.projects || []),
    resume_analysis: latestResume || {},
    interests: {
      interested_domains: profile.interested_domains || [],
      preferred_roles: profile.preferred_roles || [],
      work_preference: profile.work_preference || 'Flexible',
    },
    experience_level: profile.experience_level || 'Entry-level',
    experience_entries: latestResume?.experience || [],
  };

  let recommendations = null;

  // Try calling Python FastAPI ML service
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const mlResponse = await fetch(`${ML_SERVICE_URL}/ai/career/recommend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        candidate: candidateInput,
        roles: benchmarkRoles,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (mlResponse.ok) {
      const data = await mlResponse.json();
      if (data.success && Array.isArray(data.recommendations) && data.recommendations.length > 0) {
        recommendations = data.recommendations;
        logger.info('Generated career recommendations via FastAPI ML microservice', {
          userId,
          count: recommendations.length,
          topRole: recommendations[0]?.title,
          topScore: recommendations[0]?.match_score,
        });
      }
    }
  } catch (err) {
    logger.warn('FastAPI ML service unavailable for career recommendations, utilizing resilient local engine', {
      error: err.message,
    });
  }

  // Fallback to local scoring if ML service was offline or failed
  if (!recommendations) {
    recommendations = calculateLocalRecommendations(candidateInput, benchmarkRoles);
    logger.info('Generated career recommendations via deterministic local engine', {
      userId,
      count: recommendations.length,
      topRole: recommendations[0]?.title,
      topScore: recommendations[0]?.match_score,
    });
  }

  // Persist recommendations into career_recommendations table
  try {
    for (const rec of recommendations) {
      await query(
        `INSERT INTO career_recommendations (
          student_profile_id, career_role_id, match_score,
          matching_skills, missing_skills, why_fits, recommended_next_step, score_breakdown
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        ON CONFLICT (student_profile_id, career_role_id)
        DO UPDATE SET
          match_score = EXCLUDED.match_score,
          matching_skills = EXCLUDED.matching_skills,
          missing_skills = EXCLUDED.missing_skills,
          why_fits = EXCLUDED.why_fits,
          recommended_next_step = EXCLUDED.recommended_next_step,
          score_breakdown = EXCLUDED.score_breakdown,
          updated_at = CURRENT_TIMESTAMP`,
        [
          profile.id,
          rec.role_id,
          rec.match_score,
          JSON.stringify(rec.matching_skills),
          JSON.stringify(rec.missing_skills),
          rec.why_fits,
          rec.recommended_next_step,
          JSON.stringify(rec.score_breakdown),
        ]
      );
    }
  } catch (dbErr) {
    logger.error('Failed to persist career recommendations in database', { error: dbErr.message });
  }

  return {
    profile,
    recommendations,
  };
}

/**
 * Generates and stores detailed Skill-Gap Analysis when a student selects a target career role
 */
export async function generateSkillGapAnalysis(studentProfileId, careerRoleId) {
  // 1. Fetch the career role
  const roleRes = await query(
    `SELECT * FROM career_roles WHERE id = $1`,
    [careerRoleId]
  );
  if (!roleRes.rows || roleRes.rows.length === 0) {
    const error = new Error(`Career role not found with id '${careerRoleId}'`);
    error.statusCode = 404;
    error.errorCode = 'ROLE_NOT_FOUND';
    throw error;
  }
  const role = roleRes.rows[0];

  // 2. Fetch role required skills
  const skillsRes = await query(
    `SELECT s.id as skill_id, s.name, s.category,
            crs.importance, crs.is_core, crs.required_proficiency, crs.weight
     FROM skills s
     JOIN career_role_skills crs ON s.id = crs.skill_id
     WHERE crs.career_role_id = $1
     ORDER BY crs.weight DESC`,
    [careerRoleId]
  );
  let requiredSkills = skillsRes.rows || [];
  if (requiredSkills.length === 0) {
    const mapped = SEED_ROLE_SKILLS.filter(rs => rs.career_role_slug === role.slug);
    requiredSkills = mapped.map(rs => {
      const s = SEED_SKILLS.find(sk => sk.name === rs.skill_name) || {};
      return {
        skill_id: s.id || '',
        name: rs.skill_name,
        category: s.category || 'General',
        importance: rs.importance,
        is_core: rs.is_core,
        required_proficiency: rs.required_proficiency,
        weight: rs.weight,
      };
    });
  }

  // 3. Fetch candidate's current skills
  const candSkillsRes = await query(
    `SELECT ss.skill_id, ss.proficiency_level, s.name
     FROM student_skills ss
     JOIN skills s ON ss.skill_id = s.id
     WHERE ss.student_profile_id = $1`,
    [studentProfileId]
  );
  const candidateSkills = candSkillsRes.rows || [];
  const candidateSkillsMap = new Map();
  for (const cs of candidateSkills) {
    candidateSkillsMap.set(normalizeToken(cs.name), cs);
  }

  // Also check resume skills
  const resumeRes = await query(
    `SELECT ra.skills FROM resumes r
     JOIN resume_analysis ra ON r.id = ra.resume_id
     WHERE r.student_profile_id = $1
     ORDER BY r.created_at DESC LIMIT 1`,
    [studentProfileId]
  );
  const resumeSkills = resumeRes.rows?.[0]?.skills || [];
  for (const item of resumeSkills) {
    const name = typeof item === 'string' ? item : item?.name;
    const norm = normalizeToken(name);
    if (norm && !candidateSkillsMap.has(norm)) {
      candidateSkillsMap.set(norm, {
        skill_id: '',
        name,
        proficiency_level: 'Intermediate',
        source: 'resume',
      });
    }
  }

  // 4. Clear prior skill gaps for this profile and role
  await query(
    `DELETE FROM skill_gaps WHERE student_profile_id = $1 AND career_role_id = $2`,
    [studentProfileId, careerRoleId]
  );

  // 5. Build gaps and matching skills
  const gapRecords = [];
  const matchingSkills = [];
  let priorityCounter = 1;

  for (const req of requiredSkills) {
    const reqNorm = normalizeToken(req.name);
    let match = null;

    for (const [candNorm, candData] of candidateSkillsMap.entries()) {
      if (candNorm === reqNorm || (candNorm.length > 3 && (candNorm.includes(reqNorm) || reqNorm.includes(candNorm)))) {
        match = candData;
        break;
      }
    }

    if (match) {
      const candProf = match.proficiency_level || 'Intermediate';
      const candRank = PROFICIENCY_RANKS[candProf.toLowerCase()] || 2;
      const reqRank = PROFICIENCY_RANKS[(req.required_proficiency || 'Intermediate').toLowerCase()] || 2;

      if (candRank < reqRank) {
        // Proficiency Gap exists
        const gapSeverity = req.importance === 'Critical' ? 'Critical' : 'High';
        gapRecords.push({
          skill_id: req.skill_id,
          skill_name: req.name,
          category: req.category,
          current_proficiency: candProf,
          required_proficiency: req.required_proficiency,
          importance: req.importance,
          gap_severity: gapSeverity,
          is_missing: false, // Partially acquired
          recommended_priority: priorityCounter++,
        });
      } else {
        matchingSkills.push({
          skill_id: req.skill_id,
          name: req.name,
          category: req.category,
          candidate_proficiency: candProf,
          required_proficiency: req.required_proficiency,
          importance: req.importance,
        });
      }
    } else {
      // Total Missing Skill Gap
      const gapSeverity = req.importance === 'Critical' ? 'Critical' : (req.importance === 'High' ? 'High' : 'Medium');
      gapRecords.push({
        skill_id: req.skill_id,
        skill_name: req.name,
        category: req.category,
        current_proficiency: 'None',
        required_proficiency: req.required_proficiency,
        importance: req.importance,
        gap_severity: gapSeverity,
        is_missing: true,
        recommended_priority: priorityCounter++,
      });
    }
  }

  // Sort gap records: Critical first, then High, then Medium
  gapRecords.sort((a, b) => {
    const severityRank = { Critical: 0, High: 1, Medium: 2, Low: 3 };
    return (severityRank[a.gap_severity] || 3) - (severityRank[b.gap_severity] || 3);
  });

  // Persist into skill_gaps table
  for (let idx = 0; idx < gapRecords.length; idx++) {
    const gap = gapRecords[idx];
    gap.recommended_priority = idx + 1;

    if (gap.skill_id) {
      await query(
        `INSERT INTO skill_gaps (
          student_profile_id, career_role_id, skill_id,
          current_proficiency, required_proficiency, importance, gap_severity, is_missing, recommended_priority
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        ON CONFLICT (student_profile_id, career_role_id, skill_id)
        DO UPDATE SET
          current_proficiency = EXCLUDED.current_proficiency,
          required_proficiency = EXCLUDED.required_proficiency,
          importance = EXCLUDED.importance,
          gap_severity = EXCLUDED.gap_severity,
          is_missing = EXCLUDED.is_missing,
          recommended_priority = EXCLUDED.recommended_priority,
          updated_at = CURRENT_TIMESTAMP`,
        [
          studentProfileId,
          careerRoleId,
          gap.skill_id,
          gap.current_proficiency,
          gap.required_proficiency,
          gap.importance,
          gap.gap_severity,
          gap.is_missing,
          gap.recommended_priority,
        ]
      );
    }
  }

  return {
    target_role: role,
    skill_gaps: gapRecords,
    matching_skills: matchingSkills,
    summary: {
      total_required: requiredSkills.length,
      matching_count: matchingSkills.length,
      gap_count: gapRecords.length,
      critical_gaps_count: gapRecords.filter(g => g.gap_severity === 'Critical').length,
    },
  };
}
