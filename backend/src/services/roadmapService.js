import crypto from 'crypto';
import { query } from '../config/db.js';
import { logger } from '../utils/logger.js';
import {
  SEED_SKILLS,
  SEED_CAREER_ROLES,
  SEED_ROLE_SKILLS,
  SEED_SKILL_PREREQUISITES,
  SKILL_CURRICULUM_BLUEPRINTS,
  SKILL_RECOMMENDATION_REASONS,
} from '../config/seedData.js';
import { getStudentFullContext } from './careerRecommendationService.js';
import { resolveTargetCareerRole, computeSkillGaps } from './skillGapService.js';
import { isGeminiConfigured, generateGeminiJson } from './geminiService.js';

function normalizeToken(str) {
  return (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Generates dynamic curriculum content for skills lacking a static blueprint
 */
function generateDynamicBlueprint(skillName, category, difficulty = 'Intermediate') {
  const reason =
    SKILL_RECOMMENDATION_REASONS[skillName] ||
    `${skillName} is an industry-demanded ${category.toLowerCase()} competency.`;

  return {
    difficulty,
    estimated_hours: difficulty === 'Advanced' ? 24 : difficulty === 'Beginner' ? 14 : 20,
    learning_objectives: [
      `Understand fundamental architectural paradigms, syntax, and workflows of ${skillName}`,
      `Build real-world production modules and solve practical engineering scenarios with ${skillName}`,
      `Apply performance optimization, clean code conventions, and robust testing standards to ${skillName}`,
      `Deploy, debug, and monitor ${skillName} components in containerized or cloud environments`,
    ],
    practice_task: `Develop a comprehensive hands-on implementation project demonstrating core features, error handling, and unit test suites for ${skillName}.`,
    assessment: {
      title: `${skillName} Practical Evaluation Checkpoint`,
      type: 'practical_checkpoint',
      topics: [`Core syntax and concepts`, `Architectural best practices`, `Debugging and troubleshooting`, `Integration testing`],
    },
    project: {
      title: `${skillName} Production Showcase Mini-Project`,
      description: `Architect and document a standalone module using ${skillName} that integrates with RESTful APIs, validates schemas, and achieves production reliability.`,
      deliverables: [`Source code repository`, `Unit and integration tests`, `Architecture overview README`],
    },
  };
}

/**
 * Topologically sorts skills and their prerequisites into progressive learning phases
 */
function sequenceSkillsProgressively(missingSkills, allPrerequisites, candidateSkillsMap) {
  const missingMap = new Map();
  for (const s of missingSkills) {
    missingMap.set(normalizeToken(s.skill_name), s);
  }

  // Include missing foundational prerequisites
  const includedSkills = new Map();
  for (const s of missingSkills) {
    const sNorm = normalizeToken(s.skill_name);
    includedSkills.set(sNorm, { ...s });

    // Look for prerequisites
    const prereqs = allPrerequisites.filter(
      (p) => normalizeToken(p.skill_name) === sNorm
    );
    for (const p of prereqs) {
      const pNorm = normalizeToken(p.prerequisite_name);
      if (!candidateSkillsMap.has(pNorm) && !includedSkills.has(pNorm)) {
        // Find skill meta from SEED_SKILLS
        const skillMeta = SEED_SKILLS.find((sk) => normalizeToken(sk.name) === pNorm) || {};
        includedSkills.set(pNorm, {
          skill_id: skillMeta.id || crypto.randomUUID(),
          skill_name: p.prerequisite_name,
          category: skillMeta.category || 'Foundational Prerequisite',
          importance: 'Critical',
          is_core: true,
          required_proficiency: 'Intermediate',
          current_proficiency: 'None',
          gap_severity: 'Critical',
          is_prerequisite_node: true,
        });
      }
    }
  }

  // Multi-tier sorting scheme:
  // Tier 1: Foundational Prerequisites & Math/Stats/Python Basics (Difficulty: Beginner or Foundational)
  // Tier 2: Core Machine Learning & Data Processing (Difficulty: Intermediate)
  // Tier 3: Deep Learning / Framework Specializations (Difficulty: Advanced)
  // Tier 4: Containerization, Cloud, and Operations (Docker, MLOps, CI/CD, Kubernetes)
  const skillsArray = Array.from(includedSkills.values());

  const getTierRank = (item) => {
    const name = item.skill_name.toLowerCase();
    const cat = (item.category || '').toLowerCase();

    // Foundational Math, Stats, Linux, Python
    if (
      name.includes('statistic') ||
      name.includes('math') ||
      name.includes('python') ||
      name.includes('linux') ||
      name.includes('algorithm')
    ) {
      return 1;
    }
    // Data Analysis & Core ML
    if (
      name.includes('pandas') ||
      name.includes('numpy') ||
      name.includes('scikit') ||
      name.includes('sql') ||
      name.includes('machine learning')
    ) {
      return 2;
    }
    // Deep Learning & Specialized Frameworks
    if (
      name.includes('pytorch') ||
      name.includes('deep learning') ||
      name.includes('fastapi') ||
      name.includes('react') ||
      name.includes('node') ||
      name.includes('llm') ||
      name.includes('vector')
    ) {
      return 3;
    }
    // Containerization, DevOps, Cloud & MLOps
    if (
      name.includes('docker') ||
      name.includes('mlops') ||
      name.includes('kubernetes') ||
      name.includes('aws') ||
      name.includes('ci/cd') ||
      name.includes('terraform') ||
      name.includes('security')
    ) {
      return 4;
    }

    return 3;
  };

  skillsArray.sort((a, b) => {
    const tierA = getTierRank(a);
    const tierB = getTierRank(b);
    if (tierA !== tierB) return tierA - tierB;

    // Prerequisite nodes first
    if (Boolean(a.is_prerequisite_node) !== Boolean(b.is_prerequisite_node)) {
      return a.is_prerequisite_node ? -1 : 1;
    }

    // Critical before High before Medium
    const sevOrder = { Critical: 0, High: 1, Medium: 2, Low: 3, None: 4 };
    const sevA = sevOrder[a.gap_severity] ?? 2;
    const sevB = sevOrder[b.gap_severity] ?? 2;
    if (sevA !== sevB) return sevA - sevB;

    return a.skill_name.localeCompare(b.skill_name);
  });

  return skillsArray;
}

/**
 * POST /api/roadmap/generate
 * Generates personalized, step-by-step learning roadmap tailored to student skill gaps
 */
export async function generatePersonalizedRoadmap(userId, requestedRoleId = null) {
  const { profile, candidateSkills } = await getStudentFullContext(userId);
  const targetRole = await resolveTargetCareerRole(profile, requestedRoleId);

  // Get deep skill gaps from Phase 9
  const gapAnalysis = await computeSkillGaps(userId, targetRole.id);
  const { comparison_matrix, overall_match, prioritized_missing_skills } = gapAnalysis;

  // Retrieve skill prerequisites
  const prereqRes = await query(
    `SELECT sp.*, s1.name as skill_name, s2.name as prerequisite_name
     FROM skill_prerequisites sp
     JOIN skills s1 ON sp.skill_id = s1.id
     JOIN skills s2 ON sp.prerequisite_skill_id = s2.id`
  );
  const allPrerequisites =
    prereqRes.rows && prereqRes.rows.length > 0
      ? prereqRes.rows
      : SEED_SKILL_PREREQUISITES;

  // Candidate skills map
  const candidateMap = new Map();
  for (const cs of candidateSkills) {
    candidateMap.set(normalizeToken(cs.name), cs);
  }

  // Filter skills that have gaps or are missing
  let gapItems = comparison_matrix.filter((s) => s.status !== 'MATCHED');

  // If candidate already has all required skills, include advanced review topics
  if (gapItems.length === 0) {
    gapItems = comparison_matrix.slice(0, 4);
  }

  // Sequence skills progressively into phases (topological order)
  const sequencedSkills = sequenceSkillsProgressively(
    gapItems,
    allPrerequisites,
    candidateMap
  );

  // Build roadmap items
  let totalEstimatedHours = 0;
  const roadmapItems = [];

  for (let i = 0; i < sequencedSkills.length; i++) {
    const skillItem = sequencedSkills[i];
    const phaseNumber = i + 1;
    const skillName = skillItem.skill_name;
    const sNorm = normalizeToken(skillName);

    // Get blueprint or generate dynamic one
    const blueprint =
      SKILL_CURRICULUM_BLUEPRINTS[skillName] ||
      generateDynamicBlueprint(
        skillName,
        skillItem.category || 'Core Skill',
        skillItem.required_proficiency || 'Intermediate'
      );

    // Prerequisite status inspection
    const matchingPrereqs = allPrerequisites
      .filter((p) => normalizeToken(p.skill_name) === sNorm)
      .map((p) => {
        const pNorm = normalizeToken(p.prerequisite_name);
        const hasIt = candidateMap.has(pNorm);
        return {
          name: p.prerequisite_name,
          relationship_type: p.relationship_type || 'strictly_required',
          status: hasIt ? 'COMPLETED' : 'PENDING',
        };
      });

    totalEstimatedHours += blueprint.estimated_hours;

    roadmapItems.push({
      id: crypto.randomUUID(),
      skill_id: skillItem.skill_id || `skill-${sNorm}`,
      phase_number: phaseNumber,
      title: `Phase ${phaseNumber}: ${skillName}`,
      skill_name: skillName,
      category: skillItem.category || 'Core Competency',
      description:
        skillItem.why_recommended ||
        SKILL_RECOMMENDATION_REASONS[skillName] ||
        `${skillName} is essential for mastering the ${targetRole.title} workflow.`,
      prerequisites: matchingPrereqs,
      difficulty: blueprint.difficulty || skillItem.required_proficiency || 'Intermediate',
      estimated_hours: blueprint.estimated_hours,
      learning_objectives: blueprint.learning_objectives,
      practice_task: blueprint.practice_task,
      assessment: blueprint.assessment,
      project: blueprint.project,
      status: 'NOT_STARTED',
      started_at: null,
      completed_at: null,
      notes: null,
    });
  }

  let personalizationEngine = 'deterministic';
  if (isGeminiConfigured() && roadmapItems.length > 0) {
    try {
      const geminiPlan = await generateGeminiJson({
        systemPrompt:
          'You are an engineering career mentor. Personalize learning roadmap milestones for the student based on their current skills and target role. Return JSON with key "phases" as an array of objects: { skill_name (exact match), why_now (1-2 crisp tailored sentences connecting to their existing skills), practice_task (1 concrete hands-on coding/architecture exercise), mini_project_title (short crisp project title) }.',
        userPrompt: JSON.stringify({
          target_role: targetRole.title,
          experience_level: profile.experience_level || 'Intermediate',
          existing_skills: candidateSkills.map((c) => c.name).slice(0, 15),
          target_phases: roadmapItems.slice(0, 6).map((item) => ({
            skill_name: item.skill_name,
            difficulty: item.difficulty,
            current_practice: item.practice_task,
          })),
        }),
        maxOutputTokens: 1100,
      });

      const phaseList = Array.isArray(geminiPlan?.phases) ? geminiPlan.phases : [];
      if (phaseList.length > 0) {
        const bySkill = new Map(
          phaseList.map((p) => [normalizeToken(p.skill_name), p])
        );
        for (const item of roadmapItems) {
          const match = bySkill.get(normalizeToken(item.skill_name));
          if (!match) continue;
          if (typeof match.why_now === 'string' && match.why_now.trim()) {
            item.description = match.why_now.trim();
          }
          if (typeof match.practice_task === 'string' && match.practice_task.trim()) {
            item.practice_task = match.practice_task.trim();
          }
          if (typeof match.mini_project_title === 'string' && match.mini_project_title.trim() && item.project) {
            item.project = {
              ...item.project,
              title: match.mini_project_title.trim(),
            };
          }
        }
        personalizationEngine = 'gemini';
      }
    } catch (err) {
      logger.warn('Roadmap Gemini enrichment skipped, using deterministic blueprints', {
        error: err?.message,
      });
    }
  }

  // Archive any existing active roadmaps for this student profile
  await query(
    `UPDATE learning_roadmaps 
     SET status = 'ARCHIVED', updated_at = CURRENT_TIMESTAMP 
     WHERE student_profile_id = $1 AND status = 'ACTIVE'`,
    [profile.id]
  );

  // Insert master learning_roadmaps record
  const roadmapId = crypto.randomUUID();
  const roadmapTitle = `Personalized Roadmap to ${targetRole.title}`;
  const roadmapDesc = `Tailored milestone roadmap addressing your verified skill gaps for the ${targetRole.title} (${targetRole.domain}) role.`;
  const initialReadiness = Math.max(overall_match, parseFloat(profile.career_readiness_score) || 0);

  const insertRoadmapRes = await query(
    `INSERT INTO learning_roadmaps (
       id, student_profile_id, career_role_id, title, description,
       target_role_title, target_role_domain, total_items, completed_items,
       in_progress_items, total_estimated_hours, completed_hours,
       progress_percentage, career_readiness_score, status
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
     RETURNING *`,
    [
      roadmapId,
      profile.id,
      targetRole.id,
      roadmapTitle,
      roadmapDesc,
      targetRole.title,
      targetRole.domain,
      roadmapItems.length,
      0,
      0,
      totalEstimatedHours,
      0,
      0.0,
      initialReadiness,
      'ACTIVE',
    ]
  );

  const createdRoadmap = insertRoadmapRes.rows[0];

  // Insert items (ensure skill_id is a valid existing skills.id UUID or null)
  const validSkillIds = new Set();
  try {
    const skillsRes = await query('SELECT id FROM skills');
    (skillsRes.rows || []).forEach((r) => {
      if (r?.id) validSkillIds.add(String(r.id));
    });
  } catch {}
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  const createdItems = [];
  for (const item of roadmapItems) {
    const safeSkillId =
      item.skill_id && uuidRegex.test(String(item.skill_id)) && (validSkillIds.size === 0 || validSkillIds.has(String(item.skill_id)))
        ? item.skill_id
        : null;

    const itemRes = await query(
      `INSERT INTO roadmap_items (
         id, roadmap_id, skill_id, phase_number, title, skill_name, category,
         description, prerequisites, difficulty, estimated_hours, learning_objectives,
         practice_task, assessment, project, status, started_at, completed_at, notes
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
       RETURNING *`,
      [
        item.id,
        roadmapId,
        safeSkillId,
        item.phase_number,
        item.title,
        item.skill_name,
        item.category,
        item.description,
        JSON.stringify(item.prerequisites),
        item.difficulty,
        item.estimated_hours,
        JSON.stringify(item.learning_objectives),
        item.practice_task,
        JSON.stringify(item.assessment),
        JSON.stringify(item.project),
        item.status,
        item.started_at,
        item.completed_at,
        item.notes,
      ]
    );
    createdItems.push(itemRes.rows[0]);
  }

  logger.info('Generated personalized learning roadmap', {
    userId,
    targetRole: targetRole.title,
    phasesCount: createdItems.length,
    totalEstimatedHours,
    readinessScore: overall_match,
  });

  return {
    ...createdRoadmap,
    ai_engine: personalizationEngine,
    items: createdItems,
    completion_time_estimates: {
      casual_pace_10h_per_week_weeks: Math.ceil(totalEstimatedHours / 10),
      standard_pace_15h_per_week_weeks: Math.ceil(totalEstimatedHours / 15),
      intensive_pace_25h_per_week_weeks: Math.ceil(totalEstimatedHours / 25),
    },
  };
}

/**
 * GET /api/roadmap
 * Retrieves student's current active learning roadmap (auto-generating if missing)
 */
export async function getActiveRoadmap(userId) {
  const { profile } = await getStudentFullContext(userId);

  const res = await query(
    `SELECT * FROM learning_roadmaps 
     WHERE student_profile_id = $1 AND status = 'ACTIVE' 
     ORDER BY created_at DESC LIMIT 1`,
    [profile.id]
  );

  let roadmap = res.rows?.[0];

  // Auto-generate if not created yet
  if (!roadmap) {
    logger.info('No active roadmap found for student, auto-generating', { userId });
    return await generatePersonalizedRoadmap(userId);
  }

  // Fetch items
  const itemsRes = await query(
    `SELECT * FROM roadmap_items 
     WHERE roadmap_id = $1 
     ORDER BY phase_number ASC`,
    [roadmap.id]
  );

  const items = (itemsRes.rows || []).map((item) => ({
    ...item,
    prerequisites:
      typeof item.prerequisites === 'string'
        ? JSON.parse(item.prerequisites)
        : item.prerequisites || [],
    learning_objectives:
      typeof item.learning_objectives === 'string'
        ? JSON.parse(item.learning_objectives)
        : item.learning_objectives || [],
    assessment:
      typeof item.assessment === 'string'
        ? JSON.parse(item.assessment)
        : item.assessment || {},
    project:
      typeof item.project === 'string'
        ? JSON.parse(item.project)
        : item.project || {},
  }));

  const hoursRemaining = Math.max(0, roadmap.total_estimated_hours - roadmap.completed_hours);

  return {
    ...roadmap,
    items,
    stats: {
      total_items: roadmap.total_items,
      completed_items: roadmap.completed_items,
      in_progress_items: roadmap.in_progress_items,
      remaining_items: Math.max(0, roadmap.total_items - roadmap.completed_items),
      total_estimated_hours: roadmap.total_estimated_hours,
      completed_hours: roadmap.completed_hours,
      hours_remaining: hoursRemaining,
      progress_percentage: parseFloat(roadmap.progress_percentage),
      career_readiness_score: parseFloat(roadmap.career_readiness_score),
    },
    completion_time_estimates: {
      casual_pace_10h_per_week_weeks: Math.ceil(hoursRemaining / 10) || 1,
      standard_pace_15h_per_week_weeks: Math.ceil(hoursRemaining / 15) || 1,
      intensive_pace_25h_per_week_weeks: Math.ceil(hoursRemaining / 25) || 1,
    },
  };
}

/**
 * GET /api/roadmap/:id
 * Retrieves specific roadmap by ID
 */
export async function getRoadmapById(userId, roadmapId) {
  const { profile } = await getStudentFullContext(userId);

  const res = await query(
    `SELECT * FROM learning_roadmaps WHERE id = $1`,
    [roadmapId]
  );

  if (!res.rows || res.rows.length === 0) {
    const error = new Error('Learning roadmap not found');
    error.statusCode = 404;
    error.errorCode = 'ROADMAP_NOT_FOUND';
    throw error;
  }

  const roadmap = res.rows[0];

  // Verify ownership (unless Admin)
  if (roadmap.student_profile_id !== profile.id) {
    const error = new Error('Access denied to this roadmap');
    error.statusCode = 403;
    error.errorCode = 'FORBIDDEN';
    throw error;
  }

  const itemsRes = await query(
    `SELECT * FROM roadmap_items WHERE roadmap_id = $1 ORDER BY phase_number ASC`,
    [roadmap.id]
  );

  const items = (itemsRes.rows || []).map((item) => ({
    ...item,
    prerequisites:
      typeof item.prerequisites === 'string'
        ? JSON.parse(item.prerequisites)
        : item.prerequisites || [],
    learning_objectives:
      typeof item.learning_objectives === 'string'
        ? JSON.parse(item.learning_objectives)
        : item.learning_objectives || [],
    assessment:
      typeof item.assessment === 'string'
        ? JSON.parse(item.assessment)
        : item.assessment || {},
    project:
      typeof item.project === 'string'
        ? JSON.parse(item.project)
        : item.project || {},
  }));

  return {
    ...roadmap,
    items,
  };
}

/**
 * PUT /api/roadmap/items/:id
 * Updates roadmap item status and recalculates career readiness
 */
export async function updateRoadmapItemStatus(userId, itemId, updateData) {
  const { profile } = await getStudentFullContext(userId);
  const { status, notes } = updateData;

  const validStatuses = ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED'];
  if (!validStatuses.includes(status)) {
    const error = new Error(`Invalid status '${status}'. Must be one of: ${validStatuses.join(', ')}`);
    error.statusCode = 400;
    error.errorCode = 'INVALID_STATUS';
    throw error;
  }

  // 1. Fetch Item
  const itemRes = await query(`SELECT * FROM roadmap_items WHERE id = $1`, [itemId]);
  if (!itemRes.rows || itemRes.rows.length === 0) {
    const error = new Error('Roadmap item not found');
    error.statusCode = 404;
    error.errorCode = 'ITEM_NOT_FOUND';
    throw error;
  }

  const currentItem = itemRes.rows[0];

  // 2. Fetch Roadmap to verify ownership
  const roadmapRes = await query(`SELECT * FROM learning_roadmaps WHERE id = $1`, [currentItem.roadmap_id]);
  if (!roadmapRes.rows || roadmapRes.rows.length === 0) {
    const error = new Error('Parent learning roadmap not found');
    error.statusCode = 404;
    error.errorCode = 'ROADMAP_NOT_FOUND';
    throw error;
  }

  const roadmap = roadmapRes.rows[0];
  if (roadmap.student_profile_id !== profile.id) {
    const error = new Error('Access denied to update this roadmap item');
    error.statusCode = 403;
    error.errorCode = 'FORBIDDEN';
    throw error;
  }

  // Determine timestamps
  let startedAt = currentItem.started_at;
  let completedAt = currentItem.completed_at;

  if (status === 'IN_PROGRESS' && !startedAt) {
    startedAt = new Date().toISOString();
  } else if (status === 'COMPLETED') {
    if (!startedAt) startedAt = new Date().toISOString();
    completedAt = new Date().toISOString();
  } else if (status === 'NOT_STARTED') {
    completedAt = null;
  }

  // Update item
  const updateItemRes = await query(
    `UPDATE roadmap_items 
     SET status = $1, started_at = $2, completed_at = $3, notes = $4, updated_at = CURRENT_TIMESTAMP 
     WHERE id = $5 
     RETURNING *`,
    [status, startedAt, completedAt, notes ?? currentItem.notes, itemId]
  );
  const updatedItem = updateItemRes.rows[0];

  // 3. Synchronize skill with student_skills if marked COMPLETED
  if (status === 'COMPLETED' && updatedItem.skill_name) {
    try {
      const canonicalSkill = SEED_SKILLS.find(
        (s) => normalizeToken(s.name) === normalizeToken(updatedItem.skill_name)
      );
      if (canonicalSkill) {
        // Upsert student_skills
        const existingSkill = await query(
          `SELECT id FROM student_skills WHERE student_profile_id = $1 AND skill_id = $2`,
          [profile.id, canonicalSkill.id]
        );
        if (existingSkill.rows.length > 0) {
          await query(
            `UPDATE student_skills 
             SET proficiency_level = $1, updated_at = CURRENT_TIMESTAMP 
             WHERE id = $2`,
            [updatedItem.difficulty || 'Advanced', existingSkill.rows[0].id]
          );
        } else {
          await query(
            `INSERT INTO student_skills (
               student_profile_id, skill_id, proficiency_level, verified, created_at, updated_at
             ) VALUES ($1, $2, $3, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
            [profile.id, canonicalSkill.id, updatedItem.difficulty || 'Advanced']
          );
        }
      }
    } catch (skillSyncErr) {
      logger.warn('Could not auto-sync completed skill to student_skills table', {
        error: skillSyncErr.message,
      });
    }
  }

  // 4. Recalculate Roadmap Aggregate Metrics
  const allItemsRes = await query(
    `SELECT * FROM roadmap_items WHERE roadmap_id = $1 ORDER BY phase_number ASC`,
    [roadmap.id]
  );
  const allItems = allItemsRes.rows || [];

  const completedCount = allItems.filter((i) => i.status === 'COMPLETED').length;
  const inProgressCount = allItems.filter((i) => i.status === 'IN_PROGRESS').length;
  const completedHours = allItems
    .filter((i) => i.status === 'COMPLETED')
    .reduce((sum, i) => sum + (parseInt(i.estimated_hours, 10) || 0), 0);
  const progressPct =
    allItems.length > 0 ? Math.round((completedCount / allItems.length) * 100) : 0;

  // 5. Update Career Readiness Score when roadmap progress changes
  const baseScore = Math.max(
    parseFloat(roadmap.career_readiness_score) || 0,
    parseFloat(profile.career_readiness_score) || 0
  );

  let gapScore = 0;
  try {
    const updatedGaps = await computeSkillGaps(userId, roadmap.career_role_id);
    gapScore = updatedGaps.overall_match;
  } catch {
    gapScore = baseScore;
  }

  // Calculate progression increment towards 100%
  const progressBoost = Math.round((progressPct / 100) * (100 - baseScore));
  const newReadiness = Math.min(100, Math.max(baseScore + progressBoost, gapScore));

  // Update roadmap master record
  const roadmapStatus = completedCount === allItems.length ? 'COMPLETED' : 'ACTIVE';
  await query(
    `UPDATE learning_roadmaps 
     SET completed_items = $1, in_progress_items = $2, completed_hours = $3,
         progress_percentage = $4, career_readiness_score = $5, status = $6, updated_at = CURRENT_TIMESTAMP 
     WHERE id = $7 
     RETURNING *`,
    [
      completedCount,
      inProgressCount,
      completedHours,
      progressPct,
      newReadiness,
      roadmapStatus,
      roadmap.id,
    ]
  );

  // Update student_profiles career_readiness_score
  await query(
    `UPDATE student_profiles 
     SET career_readiness_score = $1, updated_at = CURRENT_TIMESTAMP 
     WHERE id = $2`,
    [newReadiness, profile.id]
  );

  logger.info('Updated roadmap item status and recalculated career readiness', {
    userId,
    itemId,
    status,
    progressPercentage: progressPct,
    newCareerReadiness: newReadiness,
  });

  return {
    item: {
      ...updatedItem,
      prerequisites:
        typeof updatedItem.prerequisites === 'string'
          ? JSON.parse(updatedItem.prerequisites)
          : updatedItem.prerequisites || [],
      learning_objectives:
        typeof updatedItem.learning_objectives === 'string'
          ? JSON.parse(updatedItem.learning_objectives)
          : updatedItem.learning_objectives || [],
      assessment:
        typeof updatedItem.assessment === 'string'
          ? JSON.parse(updatedItem.assessment)
          : updatedItem.assessment || {},
      project:
        typeof updatedItem.project === 'string'
          ? JSON.parse(updatedItem.project)
          : updatedItem.project || {},
    },
    roadmap_progress: {
      total_items: allItems.length,
      completed_items: completedCount,
      in_progress_items: inProgressCount,
      completed_hours: completedHours,
      progress_percentage: progressPct,
      status: roadmapStatus,
    },
    career_readiness_score: newReadiness,
  };
}
