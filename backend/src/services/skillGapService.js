import { query } from '../config/db.js';
import { logger } from '../utils/logger.js';
import {
  SEED_CAREER_ROLES,
  SEED_ROLE_SKILLS,
  SEED_SKILLS,
  SEED_SKILL_PREREQUISITES,
  SKILL_RECOMMENDATION_REASONS,
} from '../config/seedData.js';
import { getStudentFullContext } from './careerRecommendationService.js';

const PROFICIENCY_RANKS = {
  none: 0,
  beginner: 1,
  intermediate: 2,
  advanced: 3,
  expert: 4,
};

function normalizeToken(str) {
  return (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function slugify(str) {
  return (str || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Resolves target career role from query, profile, or default recommendations
 */
export async function resolveTargetCareerRole(profile, requestedRoleId = null) {
  // 1. If explicit role ID or slug was passed in query
  if (requestedRoleId) {
    const roleRes = await query(
      `SELECT * FROM career_roles WHERE id::text = $1 OR slug = $1 LIMIT 1`,
      [requestedRoleId]
    );
    if (roleRes.rows && roleRes.rows.length > 0) {
      return roleRes.rows[0];
    }
    const seedRole = SEED_CAREER_ROLES.find(
      (r) => r.id === requestedRoleId || r.slug === requestedRoleId
    );
    if (seedRole) return seedRole;
  }

  // 2. Check student's chosen target_career_id in profile
  if (profile.target_career_id) {
    const roleRes = await query(
      `SELECT * FROM career_roles WHERE id = $1 LIMIT 1`,
      [profile.target_career_id]
    );
    if (roleRes.rows && roleRes.rows.length > 0) {
      return roleRes.rows[0];
    }
    const seedRole = SEED_CAREER_ROLES.find((r) => r.id === profile.target_career_id);
    if (seedRole) return seedRole;
  }

  // 3. Check student's top career recommendation
  const recRes = await query(
    `SELECT cr.* FROM career_recommendations rec
     JOIN career_roles cr ON rec.career_role_id = cr.id
     WHERE rec.student_profile_id = $1
     ORDER BY rec.match_score DESC LIMIT 1`,
    [profile.id]
  );
  if (recRes.rows && recRes.rows.length > 0) {
    return recRes.rows[0];
  }

  // 4. Fallback to first canonical role
  return SEED_CAREER_ROLES[0];
}

/**
 * Retrieves required skills for a target career role
 */
export async function getRequiredSkillsForRole(role) {
  const roleId = role.id;
  const roleSlug = role.slug;

  const res = await query(
    `SELECT crs.skill_id, crs.importance, crs.is_core, crs.required_proficiency, crs.weight,
            s.name as skill_name, s.category as skill_category, s.description as skill_description
     FROM career_role_skills crs
     JOIN skills s ON crs.skill_id = s.id
     WHERE crs.career_role_id = $1`,
    [roleId]
  );

  if (res.rows && res.rows.length > 0) {
    return res.rows.map((r) => ({
      skill_id: r.skill_id || r.id,
      name: r.skill_name || r.name,
      category: r.skill_category || r.category || 'General',
      importance: r.importance || 'Critical',
      is_core: r.is_core !== undefined ? Boolean(r.is_core) : true,
      required_proficiency: r.required_proficiency || 'Intermediate',
      weight: parseFloat(r.weight) || 1.0,
      description: r.skill_description || r.description || '',
    }));
  }

  // Fallback to SEED_ROLE_SKILLS
  const seedReqs = SEED_ROLE_SKILLS.filter((rs) => rs.career_role_slug === roleSlug);
  return seedReqs.map((sr) => {
    const skillMeta = SEED_SKILLS.find((s) => s.name === sr.skill_name) || {};
    return {
      skill_id: skillMeta.id || `skill-${slugify(sr.skill_name)}`,
      name: sr.skill_name,
      category: skillMeta.category || 'General',
      importance: sr.importance || 'Critical',
      is_core: sr.is_core !== undefined ? sr.is_core : true,
      required_proficiency: sr.required_proficiency || 'Intermediate',
      weight: sr.weight || 0.85,
      description: skillMeta.description || '',
    };
  });
}

/**
 * Retrieves prerequisites graph definitions
 */
export async function getSkillPrerequisites() {
  const res = await query(
    `SELECT sp.*, s1.name as skill_name, s2.name as prerequisite_name
     FROM skill_prerequisites sp
     JOIN skills s1 ON sp.skill_id = s1.id
     JOIN skills s2 ON sp.prerequisite_skill_id = s2.id`
  );

  if (res.rows && res.rows.length > 0) {
    return res.rows;
  }

  return SEED_SKILL_PREREQUISITES.map((p) => {
    const s1 = SEED_SKILLS.find((s) => s.name === p.skill_name) || {};
    const s2 = SEED_SKILLS.find((s) => s.name === p.prerequisite_name) || {};
    return {
      skill_id: s1.id || '',
      skill_name: p.skill_name,
      prerequisite_skill_id: s2.id || '',
      prerequisite_name: p.prerequisite_name,
      relationship_type: p.relationship_type,
      description: p.description,
    };
  });
}

/**
 * Computes Skill Gap Analysis for a Student against a Target Career Role
 */
export async function computeSkillGaps(userId, requestedRoleId = null) {
  const { profile, candidateSkills } = await getStudentFullContext(userId);
  const targetRole = await resolveTargetCareerRole(profile, requestedRoleId);
  const requiredSkills = await getRequiredSkillsForRole(targetRole);
  const allPrerequisites = await getSkillPrerequisites();

  // Build candidate skills index (normalized by alphanumeric token)
  const candidateMap = new Map();
  for (const cs of candidateSkills) {
    const token = normalizeToken(cs.name);
    const prof = cs.proficiency_level || cs.proficiencyLevel || 'Intermediate';
    candidateMap.set(token, {
      ...cs,
      proficiency: prof,
      rank: PROFICIENCY_RANKS[prof.toLowerCase()] ?? 2,
    });
  }

  // Evaluate each required skill
  const evaluatedSkills = [];
  let totalWeightedScore = 0;
  let totalWeights = 0;

  for (const req of requiredSkills) {
    const norm = normalizeToken(req.name);
    const candidateSkill = candidateMap.get(norm);

    const reqRank = PROFICIENCY_RANKS[(req.required_proficiency || 'Intermediate').toLowerCase()] ?? 2;
    const currentRank = candidateSkill ? candidateSkill.rank : 0;
    const currentProficiency = candidateSkill ? candidateSkill.proficiency : 'None';

    const gapDepth = Math.max(0, reqRank - currentRank);

    let status = 'MISSING';
    if (currentRank >= reqRank) {
      status = 'MATCHED';
    } else if (currentRank > 0) {
      status = 'PROFICIENCY_GAP';
    }

    // Gap severity categorization
    let severity = 'None';
    if (status !== 'MATCHED') {
      severity = req.importance; // Critical, High, Medium, Low
    }

    // Industry rationale
    const whyRecommended =
      SKILL_RECOMMENDATION_REASONS[req.name] ||
      `${req.name} is a ${req.importance.toLowerCase()} skill required for ${targetRole.title} to meet industry benchmarks.`;

    // Associated prerequisites
    const prereqs = allPrerequisites
      .filter((p) => normalizeToken(p.skill_name) === norm)
      .map((p) => {
        const pNorm = normalizeToken(p.prerequisite_name);
        const hasP = candidateMap.has(pNorm);
        const pSkill = candidateMap.get(pNorm);
        return {
          name: p.prerequisite_name,
          relationship_type: p.relationship_type,
          description: p.description,
          status: hasP ? 'MATCHED' : 'MISSING',
          current_proficiency: hasP ? pSkill.proficiency : 'None',
        };
      });

    // Score contribution
    const weight = req.weight || 1.0;
    totalWeights += weight;
    if (status === 'MATCHED') {
      totalWeightedScore += 1.0 * weight;
    } else if (status === 'PROFICIENCY_GAP') {
      totalWeightedScore += (currentRank / reqRank) * weight;
    }

    evaluatedSkills.push({
      skill_id: req.skill_id,
      skill_name: req.name,
      category: req.category,
      importance: req.importance,
      is_core: req.is_core,
      required_proficiency: req.required_proficiency,
      required_rank: reqRank,
      current_proficiency: currentProficiency,
      current_rank: currentRank,
      gap_depth: gapDepth,
      status,
      gap_severity: severity,
      weight,
      why_recommended: whyRecommended,
      prerequisites: prereqs,
    });
  }

  // Calculate Overall Skill Match
  const overallMatch =
    totalWeights > 0 ? Math.round((totalWeightedScore / totalWeights) * 100) : 0;

  // Group gaps by severity as requested:
  // Critical (🔴), High (🟠), Medium (🟡), Low, Matched (🟢)
  const groupedGaps = {
    critical: evaluatedSkills.filter(
      (s) => s.gap_severity === 'Critical' && s.status !== 'MATCHED'
    ),
    high: evaluatedSkills.filter(
      (s) => s.gap_severity === 'High' && s.status !== 'MATCHED'
    ),
    medium: evaluatedSkills.filter(
      (s) => s.gap_severity === 'Medium' && s.status !== 'MATCHED'
    ),
    low: evaluatedSkills.filter(
      (s) => s.gap_severity === 'Low' && s.status !== 'MATCHED'
    ),
    matched: evaluatedSkills.filter((s) => s.status === 'MATCHED'),
  };

  // Prioritize missing / gap skills (1..N)
  const missingAndGaps = evaluatedSkills.filter((s) => s.status !== 'MATCHED');
  missingAndGaps.sort((a, b) => {
    const sevOrder = { Critical: 0, High: 1, Medium: 2, Low: 3, None: 4 };
    if (sevOrder[a.gap_severity] !== sevOrder[b.gap_severity]) {
      return sevOrder[a.gap_severity] - sevOrder[b.gap_severity];
    }
    // Core skills first
    if (a.is_core !== b.is_core) {
      return a.is_core ? -1 : 1;
    }
    // Larger gap depth next
    if (a.gap_depth !== b.gap_depth) {
      return b.gap_depth - a.gap_depth;
    }
    // Higher weight
    return b.weight - a.weight;
  });

  const prioritizedMissingSkills = missingAndGaps.map((item, idx) => ({
    ...item,
    priority_rank: idx + 1,
    action_advice:
      item.status === 'MISSING'
        ? `Start with foundational tutorials in ${item.skill_name} and complete hands-on labs.`
        : `Advance your proficiency in ${item.skill_name} from ${item.current_proficiency} to ${item.required_proficiency} by building production features.`,
  }));

  // Persist into database skill_gaps table
  try {
    for (const item of evaluatedSkills) {
      if (item.skill_id && profile.id && targetRole.id) {
        await query(
          `INSERT INTO skill_gaps (
             student_profile_id, career_role_id, skill_id,
             current_proficiency, required_proficiency,
             importance, gap_severity, is_missing, recommended_priority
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
            profile.id,
            targetRole.id,
            item.skill_id,
            item.current_proficiency,
            item.required_proficiency,
            item.importance,
            item.gap_severity,
            item.status === 'MISSING',
            item.status === 'MATCHED' ? 99 : (missingAndGaps.findIndex((m) => m.skill_id === item.skill_id) + 1 || 1),
          ]
        );
      }
    }
  } catch (err) {
    logger.warn('Could not persist skill_gaps to database, continuing with in-memory result', {
      error: err.message,
    });
  }

  const stats = {
    total_required: evaluatedSkills.length,
    matched_count: groupedGaps.matched.length,
    gap_count: missingAndGaps.length,
    missing_count: evaluatedSkills.filter((s) => s.status === 'MISSING').length,
    critical_gap_count: groupedGaps.critical.length,
    high_gap_count: groupedGaps.high.length,
    medium_gap_count: groupedGaps.medium.length,
    readiness_score: overallMatch,
  };

  return {
    target_role: {
      id: targetRole.id,
      title: targetRole.title,
      slug: targetRole.slug,
      domain: targetRole.domain,
      description: targetRole.description,
      salary_min: targetRole.salary_min || 0,
      salary_max: targetRole.salary_max || 0,
      market_demand_index: targetRole.market_demand_index || 0.85,
    },
    overall_match: overallMatch,
    stats,
    grouped_gaps: groupedGaps,
    prioritized_missing_skills: prioritizedMissingSkills,
    comparison_matrix: evaluatedSkills,
  };
}

/**
 * Computes 4-level Interactive Skill Graph
 * Career (Level 0) -> Core skills (Level 1) -> Advanced skills (Level 2) -> Prerequisites (Level 3)
 */
export async function computeSkillGraph(userId, requestedRoleId = null) {
  const gapAnalysis = await computeSkillGaps(userId, requestedRoleId);
  const { target_role, comparison_matrix } = gapAnalysis;
  const allPrerequisites = await getSkillPrerequisites();

  const nodes = [];
  const edges = [];
  const nodeMap = new Map();

  // 1. Level 0: Career Role Node (Root)
  const rootNodeId = `role-${target_role.slug || target_role.id}`;
  const rootNode = {
    id: rootNodeId,
    label: target_role.title,
    domain: target_role.domain,
    type: 'career',
    level: 0,
    status: 'TARGET',
    importance: 'Target Role',
    category: target_role.domain,
    readiness_score: gapAnalysis.overall_match,
  };
  nodes.push(rootNode);
  nodeMap.set(rootNodeId, rootNode);

  // 2. Level 1 (Core Skills) and Level 2 (Advanced / Specialization Skills)
  for (const skill of comparison_matrix) {
    const isCore = skill.is_core;
    const level = isCore ? 1 : 2;
    const type = isCore ? 'core' : 'advanced';
    const nodeId = `skill-${slugify(skill.skill_name)}`;

    const skillNode = {
      id: nodeId,
      label: skill.skill_name,
      category: skill.category,
      level,
      type,
      status: skill.status,
      current_proficiency: skill.current_proficiency,
      required_proficiency: skill.required_proficiency,
      importance: skill.importance,
      gap_severity: skill.gap_severity,
      gap_depth: skill.gap_depth,
      why_recommended: skill.why_recommended,
    };

    if (!nodeMap.has(nodeId)) {
      nodes.push(skillNode);
      nodeMap.set(nodeId, skillNode);
    }

    // Edge from Target Career to Skill
    const edgeId = `e-${rootNodeId}-${nodeId}`;
    edges.push({
      id: edgeId,
      source: rootNodeId,
      target: nodeId,
      relationship_type: isCore ? 'requires_core' : 'requires_specialization',
      label: isCore ? 'Core Skill' : 'Specialization',
    });

    // 3. Level 3 (Prerequisites)
    const norm = normalizeToken(skill.skill_name);
    const matchingPrereqs = allPrerequisites.filter(
      (p) => normalizeToken(p.skill_name) === norm
    );

    for (const prereq of matchingPrereqs) {
      const prereqNodeId = `prereq-${slugify(prereq.prerequisite_name)}`;

      if (!nodeMap.has(prereqNodeId)) {
        // Find if candidate already has this prerequisite
        const prereqMeta = comparison_matrix.find(
          (cm) => normalizeToken(cm.skill_name) === normalizeToken(prereq.prerequisite_name)
        );
        const hasPrereq = prereqMeta && prereqMeta.status === 'MATCHED';

        const prereqNode = {
          id: prereqNodeId,
          label: prereq.prerequisite_name,
          category: 'Foundational Prerequisite',
          level: 3,
          type: 'prerequisite',
          status: hasPrereq ? 'MATCHED' : (prereqMeta ? prereqMeta.status : 'MISSING'),
          current_proficiency: prereqMeta ? prereqMeta.current_proficiency : 'None',
          required_proficiency: 'Foundational',
          importance: 'Prerequisite',
          relationship_type: prereq.relationship_type,
          description: prereq.description,
        };

        nodes.push(prereqNode);
        nodeMap.set(prereqNodeId, prereqNode);
      }

      // Edge from Prerequisite to Target Skill (Directed dependency)
      const prereqEdgeId = `e-${prereqNodeId}-${nodeId}`;
      if (!edges.some((e) => e.id === prereqEdgeId)) {
        edges.push({
          id: prereqEdgeId,
          source: prereqNodeId,
          target: nodeId,
          relationship_type: 'prerequisite_for',
          label: 'Prerequisite',
          description: prereq.description,
        });
      }
    }
  }

  // Layers partitioning
  const layers = {
    level_0: nodes.filter((n) => n.level === 0),
    level_1: nodes.filter((n) => n.level === 1),
    level_2: nodes.filter((n) => n.level === 2),
    level_3: nodes.filter((n) => n.level === 3),
  };

  const summary = {
    total_nodes: nodes.length,
    total_edges: edges.length,
    core_count: layers.level_1.length,
    advanced_count: layers.level_2.length,
    prerequisite_count: layers.level_3.length,
    mastered_nodes_count: nodes.filter((n) => n.status === 'MATCHED').length,
    missing_nodes_count: nodes.filter((n) => n.status === 'MISSING').length,
    gap_nodes_count: nodes.filter((n) => n.status === 'PROFICIENCY_GAP').length,
  };

  return {
    target_role: target_role,
    nodes,
    edges,
    layers,
    summary,
  };
}
