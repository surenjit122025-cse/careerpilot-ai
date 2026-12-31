import crypto from 'crypto';
import { query } from '../config/db.js';
import { config } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { PROJECT_BLUEPRINTS } from '../config/projectBlueprints.js';
import { isGeminiConfigured, generateGeminiJson } from './geminiService.js';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

function normalizeToken(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/**
 * 1. Retrieve projects for current student profile
 */
export async function getProjects(userId) {
  const profileRes = await query(
    `SELECT sp.id, sp.target_career_id, cr.title AS target_career, sp.preferred_roles
     FROM student_profiles sp
     LEFT JOIN career_roles cr ON sp.target_career_id = cr.id
     WHERE sp.user_id = $1`,
    [userId]
  );
  if (profileRes.rows.length === 0) {
    throw new Error('Student profile not found. Please complete onboarding.');
  }
  const profile = profileRes.rows[0];

  const projectsRes = await query(
    'SELECT * FROM projects WHERE student_profile_id = $1 ORDER BY created_at DESC',
    [profile.id]
  );

  // If no projects exist yet, automatically generate recommendations
  if (projectsRes.rows.length === 0) {
    logger.info('No existing projects found for student, auto-generating recommendations', {
      userId,
      profileId: profile.id,
    });
    const generated = await recommendProjects(userId);
    return {
      projects: generated.projects,
      total_count: generated.projects.length,
      target_career: generated.target_career,
      in_progress_count: 0,
      completed_count: 0,
    };
  }

  const projects = projectsRes.rows.map(formatProjectRow);
  const inProgress = projects.filter(p => p.status === 'IN_PROGRESS').length;
  const completed = projects.filter(p => p.status === 'COMPLETED').length;

  return {
    projects,
    total_count: projects.length,
    target_career: profile.target_career || (projects[0] && projects[0].career_role_title) || 'Software Engineer',
    in_progress_count: inProgress,
    completed_count: completed,
  };
}

/**
 * 2. Retrieve single project blueprint by ID
 */
export async function getProjectById(userId, projectId) {
  const profileRes = await query(
    'SELECT id FROM student_profiles WHERE user_id = $1',
    [userId]
  );
  if (profileRes.rows.length === 0) {
    throw new Error('Student profile not found');
  }
  const studentProfileId = profileRes.rows[0].id;

  const projectRes = await query(
    'SELECT * FROM projects WHERE id = $1 AND student_profile_id = $2',
    [projectId, studentProfileId]
  );

  if (projectRes.rows.length === 0) {
    // Check if queried by id without student filter
    const genericRes = await query(
      'SELECT * FROM projects WHERE id = $1',
      [projectId]
    );
    if (genericRes.rows.length === 0) {
      throw new Error('Project recommendation not found');
    }
    return formatProjectRow(genericRes.rows[0]);
  }

  return formatProjectRow(projectRes.rows[0]);
}

/**
 * 3. Update project status (e.g. IN_PROGRESS, COMPLETED)
 */
export async function updateProjectStatus(userId, projectId, { status, github_url, live_demo_url }) {
  const profileRes = await query(
    'SELECT id FROM student_profiles WHERE user_id = $1',
    [userId]
  );
  if (profileRes.rows.length === 0) throw new Error('Student profile not found');
  const studentProfileId = profileRes.rows[0].id;

  const validStatuses = ['RECOMMENDED', 'IN_PROGRESS', 'COMPLETED'];
  if (status && !validStatuses.includes(status)) {
    throw new Error(`Invalid status '${status}'. Must be one of: ${validStatuses.join(', ')}`);
  }

  const projectRes = await query(
    'SELECT * FROM projects WHERE id = $1 AND student_profile_id = $2',
    [projectId, studentProfileId]
  );
  if (projectRes.rows.length === 0) {
    throw new Error('Project not found');
  }

  const current = projectRes.rows[0];
  const newStatus = status || current.status;
  const newGithub = github_url !== undefined ? github_url : current.github_url;
  const newLive = live_demo_url !== undefined ? live_demo_url : current.live_demo_url;

  let startedAt = current.started_at;
  let completedAt = current.completed_at;

  if (newStatus === 'IN_PROGRESS' && !startedAt) {
    startedAt = new Date().toISOString();
  }
  if (newStatus === 'COMPLETED' && !completedAt) {
    completedAt = new Date().toISOString();
  }

  await query(
    `UPDATE projects 
     SET status = $1, github_url = $2, live_demo_url = $3, started_at = $4, completed_at = $5, updated_at = CURRENT_TIMESTAMP
     WHERE id = $6`,
    [newStatus, newGithub, newLive, startedAt, completedAt, projectId]
  );

  return {
    ...formatProjectRow(current),
    status: newStatus,
    github_url: newGithub,
    live_demo_url: newLive,
    started_at: startedAt,
    completed_at: completedAt,
  };
}

/**
 * 4. AI Project Recommendation Engine
 * Evaluates target career, skill gaps, current skills, assessment results, experience level, and interests
 */
export async function recommendProjects(userId, { career_role_id = null, target_career = null, force_refresh = false } = {}) {
  // A. Fetch Student Profile
  const profileRes = await query(
    `SELECT sp.id, sp.target_career_id, cr.title AS target_career, sp.preferred_roles, sp.experience_level, sp.interested_domains, cr.title as role_title
     FROM student_profiles sp
     LEFT JOIN career_roles cr ON sp.target_career_id = cr.id
     WHERE sp.user_id = $1`,
    [userId]
  );
  if (profileRes.rows.length === 0) {
    throw new Error('Student profile not found. Please complete profile setup.');
  }
  const profile = profileRes.rows[0];
  const studentProfileId = profile.id;

  // Determine target career
  let targetCareerTitle = target_career || profile.role_title || profile.target_career;

  if (!targetCareerTitle && profile.preferred_roles) {
    if (Array.isArray(profile.preferred_roles) && profile.preferred_roles.length > 0) {
      targetCareerTitle = profile.preferred_roles[0];
    } else if (typeof profile.preferred_roles === 'string') {
      try {
        const parsed = JSON.parse(profile.preferred_roles);
        if (Array.isArray(parsed) && parsed.length > 0) targetCareerTitle = parsed[0];
      } catch {}
    }
  }

  if (!targetCareerTitle && (career_role_id || profile.target_career_id)) {
    const crRes = await query('SELECT title FROM career_roles WHERE id = $1', [career_role_id || profile.target_career_id]);
    if (crRes.rows.length > 0) targetCareerTitle = crRes.rows[0].title;
  }

  if (!targetCareerTitle) {
    // Check if active target is in career_recommendations
    const activeRecRes = await query(
      'SELECT career_role_title FROM career_recommendations WHERE student_profile_id = $1 AND is_active = true',
      [studentProfileId]
    );
    if (activeRecRes.rows.length > 0) {
      targetCareerTitle = activeRecRes.rows[0].career_role_title;
    }
  }

  if (!targetCareerTitle) {
    targetCareerTitle = 'Software Engineer';
  }

  // B. Fetch Current Student Skills
  const studentSkillsRes = await query(
    `SELECT s.id, s.name, ss.proficiency_level, ss.verified
     FROM skills s
     JOIN student_skills ss ON s.id = ss.skill_id
     WHERE ss.student_profile_id = $1`,
    [studentProfileId]
  );
  const currentSkills = studentSkillsRes.rows.map(s => s.name);
  const currentSkillsNorm = new Set(currentSkills.map(normalizeToken));

  // C. Fetch Skill Gaps (from skill_gaps or computed)
  let missingSkills = [];
  const skillGapsRes = await query(
    `SELECT skill_name, priority, severity 
     FROM skill_gaps 
     WHERE student_profile_id = $1 
     ORDER BY CASE priority WHEN 'Critical' THEN 1 WHEN 'High' THEN 2 ELSE 3 END ASC`,
    [studentProfileId]
  );

  if (skillGapsRes.rows.length > 0) {
    missingSkills = skillGapsRes.rows.map(g => g.skill_name);
  } else {
    // Calculate missing skills from career_role_skills
    const targetRoleRes = await query('SELECT id FROM career_roles WHERE LOWER(title) = LOWER($1)', [targetCareerTitle]);
    if (targetRoleRes.rows.length > 0) {
      const crId = targetRoleRes.rows[0].id;
      const roleSkillsRes = await query(
        `SELECT s.name 
         FROM skills s 
         JOIN career_role_skills crs ON s.id = crs.skill_id 
         WHERE crs.career_role_id = $1`,
        [crId]
      );
      missingSkills = roleSkillsRes.rows
        .filter(s => !currentSkillsNorm.has(normalizeToken(s.name)))
        .map(s => s.name);
    }
  }

  // D. Fetch Assessment Results
  const assessmentsRes = await query(
    `SELECT skill_name, score_percentage, passed, proficiency_awarded 
     FROM skill_assessments 
     WHERE student_profile_id = $1 
     ORDER BY created_at DESC`,
    [studentProfileId]
  );
  const assessments = assessmentsRes.rows;

  const experienceLevel = profile.experience_level || 'Beginner';
  const interests = Array.isArray(profile.interested_domains) ? profile.interested_domains : [];

  let candidateBlueprints = [];

  // E. Attempt recommendation via Python FastAPI ML Service
  try {
    const mlResponse = await fetch(`${ML_SERVICE_URL}/ai/projects/recommend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        target_career: targetCareerTitle,
        current_skills: currentSkills,
        missing_skills: missingSkills,
        assessment_results: assessments,
        experience_level: experienceLevel,
        interests,
      }),
      signal: AbortSignal.timeout(3000),
    });

    if (mlResponse.ok) {
      const data = await mlResponse.json();
      if (Array.isArray(data.projects) && data.projects.length > 0) {
        candidateBlueprints = data.projects;
        logger.info('Project recommendations generated via FastAPI ML microservice', {
          count: candidateBlueprints.length,
          targetCareer: targetCareerTitle,
        });
      }
    }
  } catch (mlErr) {
    logger.warn('FastAPI ML service unavailable for project recommendations, utilizing resilient local engine', {
      error: mlErr.message,
    });
  }

  // F. Fallback to Local Scoring Engine if ML service was offline or empty
  if (candidateBlueprints.length === 0) {
    candidateBlueprints = scoreProjectBlueprintsLocally({
      blueprints: PROJECT_BLUEPRINTS,
      targetCareer: targetCareerTitle,
      currentSkills,
      missingSkills,
      assessments,
      experienceLevel,
      interests,
    });
  }

  // G. Persist Project Recommendations in Database
  // Keep projects that student has already started (IN_PROGRESS or COMPLETED)
  const existingActiveRes = await query(
    `SELECT id, title, status FROM projects 
     WHERE student_profile_id = $1 AND status IN ('IN_PROGRESS', 'COMPLETED')`,
    [studentProfileId]
  );
  const activeTitles = new Set(existingActiveRes.rows.map(p => p.title.toLowerCase()));

  // Remove stale RECOMMENDED-only projects
  await query(
    `DELETE FROM projects 
     WHERE student_profile_id = $1 AND status = 'RECOMMENDED'`,
    [studentProfileId]
  );

  const savedProjects = [];

  for (const bp of candidateBlueprints) {
    if (activeTitles.has(bp.title.toLowerCase())) {
      continue; // Student is already actively working on this project
    }

    const projectId = crypto.randomUUID();
    const skillsLearned = Array.isArray(bp.skills_learned) ? bp.skills_learned : [];
    const techStack = Array.isArray(bp.technology_stack) ? bp.technology_stack : [];
    const milestones = Array.isArray(bp.milestones) ? bp.milestones : [];
    const relevance = typeof bp.career_relevance === 'object' ? bp.career_relevance : { impact_level: 'High', rationale: String(bp.career_relevance) };
    const bridgesGaps = Array.isArray(bp.bridges_gaps) ? bp.bridges_gaps : [];
    const matchScore = parseFloat(bp.match_score || 88.0);

    const insertRes = await query(
      `INSERT INTO projects
       (id, student_profile_id, title, problem_statement, difficulty, skills_learned, technology_stack, milestones, expected_outcome, career_relevance, career_role_title, match_score, bridges_gaps, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING *`,
      [
        projectId,
        studentProfileId,
        bp.title,
        bp.problem_statement,
        bp.difficulty || 'Intermediate',
        JSON.stringify(skillsLearned),
        JSON.stringify(techStack),
        JSON.stringify(milestones),
        bp.expected_outcome,
        JSON.stringify(relevance),
        targetCareerTitle,
        matchScore,
        JSON.stringify(bridgesGaps),
        'RECOMMENDED',
      ]
    );

    savedProjects.push(formatProjectRow(insertRes.rows[0]));
  }

  // Combine with existing in-progress/completed projects
  const allCurrentProjects = await query(
    'SELECT * FROM projects WHERE student_profile_id = $1 ORDER BY match_score DESC, created_at DESC',
    [studentProfileId]
  );

  logger.info('Project recommendations generated successfully', {
    userId,
    targetCareer: targetCareerTitle,
    recommendedCount: savedProjects.length,
    totalProjects: allCurrentProjects.rows.length,
  });

  return {
    projects: allCurrentProjects.rows.map(formatProjectRow),
    target_career: targetCareerTitle,
    total_count: allCurrentProjects.rows.length,
    newly_recommended: savedProjects.length,
    total_gaps_bridged: savedProjects.reduce((acc, p) => acc + (p.bridges_gaps?.length || 0), 0),
  };
}

/**
 * Deterministic local scoring engine mirroring ML criteria
 */
function scoreProjectBlueprintsLocally({
  blueprints,
  targetCareer,
  currentSkills,
  missingSkills,
  assessments,
  experienceLevel,
  interests,
}) {
  const targetNorm = normalizeToken(targetCareer);
  const missingNorm = new Set(missingSkills.map(normalizeToken));
  const currentNorm = new Set(currentSkills.map(normalizeToken));
  const interestsNorm = new Set(interests.map(normalizeToken));

  const scored = blueprints.map((bp) => {
    let score = 50.0;

    // 1. Target Career Role Alignment (+30 pts)
    const roleMatches = bp.career_roles.some((r) => {
      const rNorm = normalizeToken(r);
      return targetNorm.includes(rNorm) || rNorm.includes(targetNorm);
    });

    if (roleMatches) {
      score += 30.0;
    } else {
      // Partial domain affinity
      const isTechRole = bp.career_roles.some(r => r.includes('Developer') || r.includes('Engineer'));
      if (isTechRole) score += 12.0;
    }

    // 2. Skill Gap Bridge (+15 pts per missing skill resolved!)
    const bridged = [];
    for (const skill of bp.skills_learned) {
      if (missingNorm.has(normalizeToken(skill))) {
        bridged.push(skill);
        score += 15.0;
      }
    }

    // 3. Current Skill Synergy (+4 pts per known tech, up to 16 pts)
    let synergy = 0;
    for (const skill of bp.skills_learned) {
      if (currentNorm.has(normalizeToken(skill))) {
        synergy += 4.0;
      }
    }
    score += Math.min(16.0, synergy);

    // 4. Assessment Synergy (+10 pts if candidate has verified competency in foundation)
    const passedAssessments = assessments.filter(a => a.passed);
    const hasAssessmentSynergy = passedAssessments.some(a =>
      bp.skills_learned.some(s => normalizeToken(s) === normalizeToken(a.skill_name))
    );
    if (hasAssessmentSynergy) {
      score += 10.0;
    }

    // 5. Experience Level Match (+10 pts)
    if (experienceLevel && bp.difficulty.toLowerCase() === experienceLevel.toLowerCase()) {
      score += 10.0;
    } else if (experienceLevel === 'Beginner' && bp.difficulty === 'Intermediate') {
      score += 6.0; // Growth project
    }

    // 6. Interest Match (+10 pts)
    const interestMatch = bp.career_roles.some(r => interestsNorm.has(normalizeToken(r)));
    if (interestMatch) {
      score += 10.0;
    }

    const finalScore = Math.min(99.0, Math.round(score * 10) / 10);

    return {
      ...bp,
      match_score: finalScore,
      bridges_gaps: bridged,
    };
  });

  // Sort descending by match score
  scored.sort((a, b) => b.match_score - a.match_score);

  return scored.slice(0, 4);
}

/**
 * Safely parses and normalizes database row
 */
function formatProjectRow(row) {
  if (!row) return null;
  const safeParse = (val, def) => {
    if (!val) return def;
    if (typeof val === 'string') {
      try { return JSON.parse(val); } catch { return def; }
    }
    return val;
  };

  return {
    id: row.id,
    student_profile_id: row.student_profile_id,
    title: row.title,
    problem_statement: row.problem_statement,
    difficulty: row.difficulty,
    skills_learned: safeParse(row.skills_learned, []),
    technology_stack: safeParse(row.technology_stack, []),
    milestones: safeParse(row.milestones, []),
    expected_outcome: row.expected_outcome,
    career_relevance: safeParse(row.career_relevance, { impact_level: 'High', rationale: '' }),
    career_role_title: row.career_role_title,
    match_score: parseFloat(row.match_score || 85.0),
    bridges_gaps: safeParse(row.bridges_gaps, []),
    status: row.status || 'RECOMMENDED',
    github_url: row.github_url || null,
    live_demo_url: row.live_demo_url || null,
    started_at: row.started_at || null,
    completed_at: row.completed_at || null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

/**
 * 5. Generate a Custom AI Project Blueprint on demand (Gemini with deterministic fallback)
 */
export async function generateCustomProjectBlueprint(userId, { topic, difficulty = 'Intermediate' } = {}) {
  const cleanTopic = (topic || '').trim();
  if (!cleanTopic || cleanTopic.length < 2) {
    throw new Error('Please enter a topic, target skill, or project idea.');
  }

  const profileRes = await query(
    `SELECT sp.id, cr.title AS target_career, sp.preferred_roles
     FROM student_profiles sp
     LEFT JOIN career_roles cr ON sp.target_career_id = cr.id
     WHERE sp.user_id = $1`,
    [userId]
  );
  if (profileRes.rows.length === 0) {
    throw new Error('Student profile not found. Please complete profile setup.');
  }
  const profile = profileRes.rows[0];
  const preferredRoles = Array.isArray(profile.preferred_roles) ? profile.preferred_roles : [];
  const targetCareerTitle = profile.target_career || preferredRoles[0] || 'Software Engineer';

  let bp = null;
  let engine = 'deterministic';

  if (isGeminiConfigured()) {
    const geminiBp = await generateGeminiJson({
      systemPrompt:
        'You are a staff engineering mentor creating portfolio-worthy capstone blueprints. Return valid JSON with keys: title (string), problem_statement (2 sentences), difficulty ("Beginner"|"Intermediate"|"Advanced"), skills_learned (3-5 strings), technology_stack (3-5 strings), milestones (array of 4 concise objects or strings), expected_outcome (1-2 sentences), rationale (1 sentence explaining career impact).',
      userPrompt: JSON.stringify({
        topic_or_skill_focus: cleanTopic,
        difficulty,
        target_career: targetCareerTitle,
      }),
      maxOutputTokens: 1100,
    });

    if (geminiBp && typeof geminiBp.title === 'string' && geminiBp.title.trim()) {
      bp = {
        title: geminiBp.title.trim(),
        problem_statement: geminiBp.problem_statement || `Design and implement a production-grade ${cleanTopic} platform tailored for ${targetCareerTitle} roles.`,
        difficulty: ['Beginner', 'Intermediate', 'Advanced'].includes(geminiBp.difficulty) ? geminiBp.difficulty : difficulty,
        skills_learned: Array.isArray(geminiBp.skills_learned) && geminiBp.skills_learned.length > 0 ? geminiBp.skills_learned.slice(0, 6) : [cleanTopic, 'System Design', 'Testing'],
        technology_stack: Array.isArray(geminiBp.technology_stack) && geminiBp.technology_stack.length > 0 ? geminiBp.technology_stack.slice(0, 6) : ['Node.js', 'React', 'PostgreSQL'],
        milestones: Array.isArray(geminiBp.milestones) && geminiBp.milestones.length > 0
          ? geminiBp.milestones.slice(0, 5).map((m, i) => (typeof m === 'string' ? { step: i + 1, title: m } : m))
          : [
              { step: 1, title: `Architect core ${cleanTopic} data model & API contracts` },
              { step: 2, title: 'Implement service logic, error handling, and validation' },
              { step: 3, title: 'Build interactive UI dashboard & end-to-end integration' },
              { step: 4, title: 'Write automated tests, benchmark performance, and deploy' },
            ],
        expected_outcome: geminiBp.expected_outcome || `A deployed ${cleanTopic} portfolio project with benchmarks, automated tests, and architectural documentation.`,
        career_relevance: {
          impact_level: 'High',
          rationale: geminiBp.rationale || `Directly demonstrates hands-on ${cleanTopic} depth for ${targetCareerTitle} interviews.`,
        },
        bridges_gaps: [cleanTopic],
        match_score: 94.0,
      };
      engine = 'gemini';
    }
  }

  if (!bp) {
    bp = {
      title: `${cleanTopic} Production Capstone`,
      problem_statement: `Build a real-world ${cleanTopic} system solving reliability, observability, and performance challenges commonly tested in ${targetCareerTitle} hiring loops.`,
      difficulty: ['Beginner', 'Intermediate', 'Advanced'].includes(difficulty) ? difficulty : 'Intermediate',
      skills_learned: [cleanTopic, 'API Design', 'Automated Testing', 'Deployment'],
      technology_stack: ['React', 'Node.js', 'PostgreSQL', 'Docker'],
      milestones: [
        { step: 1, title: `Design system architecture & ${cleanTopic} module boundaries` },
        { step: 2, title: 'Build core backend API & persistent data workflow' },
        { step: 3, title: 'Create responsive frontend interface & real-time telemetry' },
        { step: 4, title: 'Add integration tests, README benchmarks, and live demo link' },
      ],
      expected_outcome: `Deployed, tested ${cleanTopic} portfolio application with documented engineering trade-offs.`,
      career_relevance: {
        impact_level: 'High',
        rationale: `Directly closes the ${cleanTopic} competency gap for ${targetCareerTitle} roles.`,
      },
      bridges_gaps: [cleanTopic],
      match_score: 92.0,
    };
  }

  const projectId = crypto.randomUUID();
  const insertRes = await query(
    `INSERT INTO projects
     (id, student_profile_id, title, problem_statement, difficulty, skills_learned, technology_stack, milestones, expected_outcome, career_relevance, career_role_title, match_score, bridges_gaps, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
     RETURNING *`,
    [
      projectId,
      profile.id,
      bp.title,
      bp.problem_statement,
      bp.difficulty,
      JSON.stringify(bp.skills_learned),
      JSON.stringify(bp.technology_stack),
      JSON.stringify(bp.milestones),
      bp.expected_outcome,
      JSON.stringify(bp.career_relevance),
      targetCareerTitle,
      bp.match_score,
      JSON.stringify(bp.bridges_gaps),
      'IN_PROGRESS',
    ]
  );

  return {
    ...formatProjectRow(insertRes.rows[0]),
    engine,
  };
}
