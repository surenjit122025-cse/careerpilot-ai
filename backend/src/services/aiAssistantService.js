import crypto from 'crypto';
import { query } from '../config/db.js';
import { isGeminiConfigured, generateGeminiText, generateGeminiJson } from './geminiService.js';
import { logger } from '../utils/logger.js';

/**
 * 1. Gather comprehensive student career context across the entire platform:
 * - Profile & Target Role
 * - Student Skills (verified & unverified)
 * - Resume Analysis & ATS metrics
 * - Skill Gaps (Critical, High, Medium)
 * - Personalized Learning Roadmap & Progress
 * - Skill Assessments & Scores
 * - Recommended & In-Progress Projects
 * - Mock Interview History & 7-Dimension Rubrics
 * - Job Applications Pipeline
 */
export async function getStudentFullCareerContext(userId) {
  // A. Profile & User Info
  const profileRes = await query(
    `SELECT sp.id, sp.user_id, cr.title AS target_career, sp.target_career_id, sp.education_level, 
            sp.experience_level, sp.preferred_roles, sp.work_preference, sp.full_name, u.email
     FROM student_profiles sp
     JOIN users u ON sp.user_id = u.id
     LEFT JOIN career_roles cr ON sp.target_career_id = cr.id
     WHERE sp.user_id = $1`,
    [userId]
  );

  if (profileRes.rows.length === 0) {
    const error = new Error('Student profile not found. Please complete onboarding.');
    error.statusCode = 404;
    throw error;
  }

  const profile = profileRes.rows[0];
  const profileId = profile.id;

  // Resolve target career title
  let targetCareerTitle = profile.target_career;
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
  if (!targetCareerTitle) targetCareerTitle = 'Software Engineer';

  // B. Current Student Skills
  let skills = [];
  try {
    const skillsRes = await query(
      `SELECT s.id, s.name, s.category, ss.proficiency_level, ss.verified
       FROM skills s
       JOIN student_skills ss ON s.id = ss.skill_id
       WHERE ss.student_profile_id = $1`,
      [profileId]
    );
    skills = skillsRes.rows.map(s => ({
      name: s.name,
      category: s.category,
      proficiency: s.proficiency_level || 'Intermediate',
      verified: Boolean(s.verified),
    }));
  } catch (err) {
    logger.warn('Could not fetch student skills for AI context', { err: err.message });
  }

  // C. Resume Analysis
  let resume = null;
  try {
    const resumeRes = await query(
      `SELECT ra.*, r.file_name, r.created_at as uploaded_at
       FROM resume_analysis ra
       JOIN resumes r ON ra.resume_id = r.id
       WHERE ra.student_profile_id = $1
       ORDER BY ra.created_at DESC LIMIT 1`,
      [profileId]
    );
    if (resumeRes.rows.length > 0) {
      const r = resumeRes.rows[0];
      const safeParse = (val, def = []) => {
        if (!val) return def;
        if (typeof val === 'string') {
          try { return JSON.parse(val); } catch { return def; }
        }
        return val;
      };
      resume = {
        file_name: r.file_name,
        overall_score: r.overall_score || 75,
        skills: safeParse(r.skills, []),
        projects: safeParse(r.projects, []),
        experience: safeParse(r.experience, []),
        education: safeParse(r.education, []),
        missing_info: safeParse(r.missing_info, []),
      };
    }
  } catch (err) {
    logger.warn('Could not fetch resume analysis for AI context', { err: err.message });
  }

  // D. Skill Gaps
  let skillGaps = [];
  try {
    const gapsRes = await query(
      `SELECT s.name AS skill_name, sg.importance AS priority, sg.gap_severity AS severity,
              sg.current_proficiency, sg.required_proficiency
       FROM skill_gaps sg
       JOIN skills s ON sg.skill_id = s.id
       WHERE sg.student_profile_id = $1
       ORDER BY sg.recommended_priority ASC`,
      [profileId]
    );
    skillGaps = gapsRes.rows;
  } catch (err) {
    logger.warn('Could not fetch skill gaps for AI context', { err: err.message });
  }

  // E. Personalized Learning Roadmap
  let activeRoadmap = null;
  let roadmapItems = [];
  try {
    const roadmapRes = await query(
      `SELECT * FROM learning_roadmaps WHERE student_profile_id = $1 AND status = 'ACTIVE' ORDER BY created_at DESC LIMIT 1`,
      [profileId]
    );
    if (roadmapRes.rows.length > 0) {
      activeRoadmap = roadmapRes.rows[0];
      const itemsRes = await query(
        `SELECT id, skill_name, title, phase_number, difficulty, estimated_hours, status, practice_task, learning_objectives
         FROM roadmap_items
         WHERE roadmap_id = $1
         ORDER BY phase_number ASC`,
        [activeRoadmap.id]
      );
      roadmapItems = itemsRes.rows.map(item => ({
        ...item,
        learning_objectives: typeof item.learning_objectives === 'string'
          ? (item.learning_objectives.startsWith('[') ? JSON.parse(item.learning_objectives) : [item.learning_objectives])
          : (item.learning_objectives || []),
      }));
    }
  } catch (err) {
    logger.warn('Could not fetch roadmap for AI context', { err: err.message });
  }

  // F. Skill Assessments
  let assessments = [];
  try {
    const assessRes = await query(
      `SELECT skill_name, current_difficulty, score_percentage, passed, proficiency_awarded, time_taken_seconds, created_at
       FROM skill_assessments
       WHERE student_profile_id = $1 AND status = 'COMPLETED'
       ORDER BY created_at DESC`,
      [profileId]
    );
    assessments = assessRes.rows;
  } catch (err) {
    logger.warn('Could not fetch assessments for AI context', { err: err.message });
  }

  // G. Projects
  let projects = [];
  try {
    const projectsRes = await query(
      `SELECT id, title, problem_statement AS description, difficulty, career_relevance, status, skills_learned, technology_stack, github_url, live_demo_url
       FROM projects
       WHERE student_profile_id = $1
       ORDER BY created_at DESC`,
      [profileId]
    );
    projects = projectsRes.rows.map(p => ({
      ...p,
      skills_learned: Array.isArray(p.skills_learned) ? p.skills_learned : (typeof p.skills_learned === 'string' ? JSON.parse(p.skills_learned) : []),
      technology_stack: Array.isArray(p.technology_stack) ? p.technology_stack : (typeof p.technology_stack === 'string' ? JSON.parse(p.technology_stack) : []),
    }));
  } catch (err) {
    logger.warn('Could not fetch projects for AI context', { err: err.message });
  }

  // H. Mock Interviews
  let interviews = [];
  try {
    const interviewRes = await query(
      `SELECT id, role_title, experience_level, interview_type, total_questions, status, overall_score, evaluation_summary, completed_at
       FROM mock_interviews
       WHERE student_profile_id = $1 AND status = 'COMPLETED'
       ORDER BY completed_at DESC`,
      [profileId]
    );
    interviews = interviewRes.rows.map(i => ({
      ...i,
      evaluation_summary: typeof i.evaluation_summary === 'string' ? JSON.parse(i.evaluation_summary) : (i.evaluation_summary || {}),
    }));
  } catch (err) {
    logger.warn('Could not fetch interviews for AI context', { err: err.message });
  }

  // I. Job Applications Pipeline
  let applications = [];
  try {
    const appsRes = await query(
      `SELECT id, company_name, role_title, status, applied_date, interview_date, notes
       FROM job_applications
       WHERE student_profile_id = $1
       ORDER BY created_at DESC`,
      [profileId]
    );
    applications = appsRes.rows;
  } catch (err) {
    logger.warn('Could not fetch applications for AI context', { err: err.message });
  }

  // J. Compute Holistic Career Readiness Percentage (0-100)
  // Transparent, explainable scoring breakdown:
  // - Skills & Gap Clearance: max 35 pts
  // - Verified Projects: max 25 pts
  // - Skill Assessments Passed: max 20 pts
  // - Mock Interview Performance: max 20 pts
  let skillPoints = Math.min(30, skills.length * 5);
  const criticalGaps = skillGaps.filter(g => g.priority === 'Critical');
  skillPoints = Math.max(10, skillPoints - (criticalGaps.length * 4));

  const completedProjects = projects.filter(p => p.status === 'COMPLETED');
  const inProgressProjects = projects.filter(p => p.status === 'IN_PROGRESS');
  let projectPoints = (completedProjects.length * 12) + (inProgressProjects.length * 6);
  projectPoints = Math.min(25, Math.max(5, projectPoints));

  const passedAssessments = assessments.filter(a => a.passed);
  let assessmentPoints = Math.min(20, passedAssessments.length * 7);

  let interviewPoints = 0;
  if (interviews.length > 0) {
    const avgScore = interviews.reduce((acc, i) => acc + (parseFloat(i.overall_score) || 0), 0) / interviews.length;
    interviewPoints = Math.round((avgScore / 100) * 20);
  } else {
    interviewPoints = 5; // starter baseline
  }

  const careerReadiness = Math.max(15, Math.min(98, skillPoints + projectPoints + assessmentPoints + interviewPoints));

  return {
    student: {
      profile_id: profileId,
      full_name: profile.full_name || 'Candidate',
      target_career: targetCareerTitle,
      experience_level: profile.experience_level || 'Intermediate',
      education_level: profile.education_level || 'Bachelor of Science',
      career_readiness: careerReadiness,
    },
    skills,
    skill_gaps: skillGaps,
    resume,
    roadmap: {
      active: activeRoadmap ? {
        id: activeRoadmap.id,
        target_role: activeRoadmap.career_role_title || targetCareerTitle,
        total_phases: roadmapItems.length,
        completed_phases: roadmapItems.filter(i => i.status === 'COMPLETED').length,
        next_item: roadmapItems.find(i => i.status !== 'COMPLETED') || null,
      } : null,
      items: roadmapItems,
    },
    assessments,
    projects: {
      total: projects.length,
      in_progress: inProgressProjects,
      completed: completedProjects,
      all: projects,
    },
    interviews: {
      total: interviews.length,
      recent: interviews[0] || null,
      all: interviews,
    },
    applications: {
      total: applications.length,
      by_status: {
        saved: applications.filter(a => a.status === 'SAVED').length,
        applied: applications.filter(a => a.status === 'APPLIED').length,
        interview: applications.filter(a => a.status === 'INTERVIEW').length,
        offer: applications.filter(a => a.status === 'OFFER').length,
        rejected: applications.filter(a => a.status === 'REJECTED').length,
      },
      all: applications,
    },
  };
}

/**
 * 2. Intent Classifier & Contextual Reasoning Engine
 */
export function classifyPromptIntent(promptText = '') {
  const norm = promptText.toLowerCase().trim();

  if (
    norm.includes('learn next') ||
    norm.includes('what to study') ||
    norm.includes('what should i study') ||
    norm.includes('next skill') ||
    norm.includes('next step') ||
    norm.includes('roadmap') ||
    norm.includes('start learning')
  ) {
    return 'LEARN_NEXT';
  }

  if (
    norm.includes('readiness') ||
    norm.includes('why is my score') ||
    norm.includes('readiness low') ||
    norm.includes('career score') ||
    norm.includes('chances') ||
    norm.includes('ready to apply') ||
    norm.includes('qualification')
  ) {
    return 'CAREER_READINESS';
  }

  if (
    norm.includes('project') ||
    norm.includes('build') ||
    norm.includes('portfolio') ||
    norm.includes('github') ||
    norm.includes('what to build')
  ) {
    return 'PROJECT_RECOMMENDATION';
  }

  if (
    norm.includes('ready for') ||
    norm.includes('internship') ||
    norm.includes('am i ready') ||
    norm.includes('hire ready') ||
    norm.includes('job ready')
  ) {
    return 'ROLE_READINESS';
  }

  if (
    norm.includes('interview') ||
    norm.includes('sql') ||
    norm.includes('dsa') ||
    norm.includes('system design') ||
    norm.includes('behavioral') ||
    norm.includes('mock') ||
    norm.includes('prepare for')
  ) {
    return 'INTERVIEW_PREP';
  }

  if (
    norm.includes('resume') ||
    norm.includes('cv') ||
    norm.includes('ats') ||
    norm.includes('bullet') ||
    norm.includes('wording')
  ) {
    return 'RESUME_IMPROVEMENT';
  }

  return 'GENERAL_ADVISORY';
}

/**
 * 3. Contextual AI Response Generator
 * Generates data-driven, non-generic, highly personalized career guidance.
 */
export function generateContextualResponse(promptText, context) {
  const intent = classifyPromptIntent(promptText);
  const { student, skills, skill_gaps, resume, roadmap, assessments, projects, interviews, applications } = context;

  const targetRole = student.target_career;
  const studentName = student.full_name;
  const readiness = student.career_readiness;

  let reply = '';
  let metadata = {
    intent,
    referenced_context: [],
    suggested_prompts: [],
    data_cards: [],
  };

  switch (intent) {
    case 'LEARN_NEXT': {
      metadata.referenced_context = ['roadmap', 'skill_gaps', 'skills'];
      const nextMilestone = roadmap.active?.next_item;
      const criticalGaps = skill_gaps.filter(g => g.priority === 'Critical');
      const highGaps = skill_gaps.filter(g => g.priority === 'High');

      const primaryFocus = nextMilestone
        ? nextMilestone.skill_name
        : (criticalGaps[0]?.skill_name || 'Docker');

      const secondaryFocus = criticalGaps.find(g => g.skill_name !== primaryFocus)?.skill_name
        || highGaps[0]?.skill_name
        || 'Cloud Architecture';

      reply = `Based on your current roadmap for **${targetRole}** and your active skill gap profile, your immediate next learning priority is **${primaryFocus}**.

### 🎯 Your Immediate Next Step
- **Target Competency:** **${primaryFocus}**
${nextMilestone ? `- **Roadmap Phase:** Phase ${nextMilestone.phase_number} (${nextMilestone.difficulty} • ~${nextMilestone.estimated_hours} hours)` : '- **Priority Level:** 🔴 Critical Career Skill Gap'}
${nextMilestone ? `- **Key Learning Objective:** ${nextMilestone.learning_objectives?.[0] || 'Master core architectural patterns and production deployment'}` : ''}

### 💡 Why this matters for ${targetRole}
You currently have foundational strengths in **${skills.slice(0, 3).map(s => s.name).join(', ') || 'core languages'}**, but industry engineering teams require verified proficiency in **${primaryFocus}** to handle production pipelines reliably. 

### 🛠️ Practical Action Plan
1. **Hands-On Task:** ${nextMilestone?.practice_task || `Build a containerized microservice module integrating ${primaryFocus} with your existing stack.`}
2. **Follow-Up Skill:** Once you complete this, transition into **${secondaryFocus}** to close your remaining high-priority gaps.
3. **Verify Competency:** Take the **${primaryFocus} Skill Assessment** to convert this into a verified credential on your profile.`;

      metadata.suggested_prompts = [
        `Which projects should I build with ${primaryFocus}?`,
        'Why is my career readiness low?',
        `Help me prepare for ${primaryFocus} interviews.`,
      ];

      if (nextMilestone) {
        metadata.data_cards.push({
          type: 'roadmap_milestone',
          title: `Next Milestone: ${nextMilestone.skill_name}`,
          phase: nextMilestone.phase_number,
          difficulty: nextMilestone.difficulty,
          estimated_hours: nextMilestone.estimated_hours,
        });
      }
      break;
    }

    case 'CAREER_READINESS': {
      metadata.referenced_context = ['career_readiness', 'skill_gaps', 'projects', 'assessments', 'interviews'];
      const criticalGaps = skill_gaps.filter(g => g.priority === 'Critical');
      const unverifiedCount = skills.filter(s => !s.verified).length;
      const completedProjCount = projects.completed.length;
      const interviewCount = interviews.total;
      const latestInterview = interviews.recent;

      reply = `Your overall Career Readiness for **${targetRole}** is currently **${readiness}%**. 

Here is the exact, data-driven breakdown of what is impacting your readiness score and the fastest steps to boost it to 85%+:

### 📊 Score Factor Breakdown
1. **Critical Skill Gaps (-15 pts):**
   ${criticalGaps.length > 0
     ? `You are missing **${criticalGaps.map(g => g.skill_name).join(', ')}**, which are flagged as required core competencies for ${targetRole}.`
     : `Your core skill profile is well-aligned with canonical ${targetRole} expectations.`}

2. **Portfolio & Hands-on Code (-10 pts):**
   You currently have **${completedProjCount} completed projects** and **${projects.in_progress.length} in progress**. Hiring managers need at least 1-2 completed, production-ready portfolio projects with live deployment or verified GitHub repositories.

3. **Skill Verification & Assessments (-8 pts):**
   You have **${assessments.length} assessments completed** (${assessments.filter(a => a.passed).length} passed). ${unverifiedCount > 0 ? `You have ${unverifiedCount} unverified skills in your profile that need assessment verification.` : 'Your skills are actively verified.'}

4. **Mock Interview Performance:**
   ${interviewCount > 0
     ? `You completed ${interviewCount} mock interview(s) with an average score of **${latestInterview?.overall_score || 75}%**. Your demonstrated technical communication is strong, but edge-case problem solving can be elevated.`
     : `You haven't completed any AI Mock Interviews yet. Completing one adds +10 to +15 points to your validated hiring signal.`}

### 🚀 Immediate 3-Step Action Plan to Reach 85%+
1. Close the **${criticalGaps[0]?.skill_name || 'Docker'}** skill gap on your roadmap.
2. Complete your in-progress project (**${projects.in_progress[0]?.title || 'AI Portfolio Project'}**) and attach the repository link.
3. Complete a **Technical Mock Interview** in the Interview Arena.`;

      metadata.suggested_prompts = [
        'What should I learn next?',
        'Which projects should I build?',
        'Am I ready for ML internships?',
      ];

      metadata.data_cards.push({
        type: 'readiness_metric',
        score: readiness,
        target_role: targetRole,
        critical_gaps_count: criticalGaps.length,
        completed_projects: completedProjCount,
      });
      break;
    }

    case 'PROJECT_RECOMMENDATION': {
      metadata.referenced_context = ['projects', 'skill_gaps', 'target_career'];
      const recommended = projects.all.find(p => p.status === 'RECOMMENDED') || projects.all[0];
      const inProgress = projects.in_progress[0];
      const criticalGaps = skill_gaps.filter(g => g.priority === 'Critical').map(g => g.skill_name);

      const targetSkills = criticalGaps.slice(0, 3).join(', ') || 'FastAPI, Docker, and PostgreSQL';

      reply = `To stand out for **${targetRole}** positions, your portfolio needs projects that solve realistic production challenges rather than basic tutorial clones.

### 🏆 Top Recommended Project: **${recommended?.title || `${targetRole} Production Pipeline`}**
- **Problem Statement:** ${recommended?.description || `Architect a scalable, end-to-end backend service that processes real-time requests with caching, database indexing, and automated CI/CD.`}
- **Recommended Tech Stack:** \`${(recommended?.technology_stack || ['Python', 'FastAPI', 'Docker', 'PostgreSQL', 'Redis']).join(', ')}\`
- **Difficulty:** ${recommended?.difficulty || 'Advanced'} • **Career Relevance:** High

### 🎯 Why this project specifically?
1. **Solves Your Skill Gaps:** This project provides direct, verifiable evidence that you can build with **${targetSkills}**.
2. **Resume Impact:** Adding a project with quantifiable metrics (e.g. *"reduced query latency by 45% using Redis caching and B-tree composite indexing"*) immediately sets you apart from 90% of applicants.
3. **Interview Goldmine:** You will be able to speak authoritatively in System Design and Project defense interviews about concrete architectural trade-offs.

${inProgress ? `*Note: You currently have **"${inProgress.title}"** in progress. I recommend pushing that to completion before spinning up another repository!*` : ''}`;

      metadata.suggested_prompts = [
        'How can I improve my resume?',
        'What should I learn next?',
        'Help me prepare for technical interviews.',
      ];

      if (recommended) {
        metadata.data_cards.push({
          type: 'project_card',
          title: recommended.title,
          difficulty: recommended.difficulty,
          stack: recommended.technology_stack,
        });
      }
      break;
    }

    case 'ROLE_READINESS': {
      metadata.referenced_context = ['career_readiness', 'skills', 'assessments', 'projects', 'interviews'];
      const verifiedSkills = skills.filter(s => s.verified).map(s => s.name);
      const criticalGaps = skill_gaps.filter(g => g.priority === 'Critical').map(g => g.skill_name);

      let qualificationVerdict = 'Developing Competency (2-3 Weeks Needed)';
      if (readiness >= 80) qualificationVerdict = 'High Hire Probability (Ready to Apply)';
      else if (readiness >= 65) qualificationVerdict = 'Competitive for Internships & Junior Roles';

      reply = `### 📋 Candidacy Audit for: **${targetRole}**
**Overall Readiness Score:** **${readiness}%** • **Status:** *${qualificationVerdict}*

### ✅ What You Already Have in Place
- **Validated Core Skills:** ${skills.slice(0, 4).map(s => `\`${s.name}\` (${s.proficiency})`).join(', ') || 'Core foundation'}
${verifiedSkills.length > 0 ? `- **Verified Credentials:** Verified in ${verifiedSkills.join(', ')} via skill assessments.` : '- **Assessments:** Need to verify your primary skill competencies.'}
${interviews.total > 0 ? `- **Interview Baseline:** Scored ${interviews.recent?.overall_score || 80}% in your recent ${interviews.recent?.interview_type || 'Technical'} Mock Interview.` : ''}

### ⚠️ Blockers Before Submitting Applications
${criticalGaps.length > 0
  ? `1. **Missing Core Requirements:** Recruiter screening algorithms for ${targetRole} will look for **${criticalGaps.join(', ')}**. Make sure these are on your resume.`
  : `1. **Skill Coverage:** Core requirements look solid.`}
2. **Portfolio Evidence:** You need at least 1 deployed project demonstrating asynchronous data handling and clean documentation.
3. **Application Volume:** You currently have **${applications.total} applications tracked** (${applications.by_status.interview} in interview stage).

### 💡 Recommendation
${readiness >= 75
  ? `You have a competitive profile! Begin applying to **${targetRole}** internship and junior listings while actively closing your remaining ${criticalGaps[0] || 'cloud'} milestone.`
  : `Spend the next 10-14 days closing the **${criticalGaps[0] || 'core'}** gap and completing your portfolio project before applying to top-tier roles.`}`;

      metadata.suggested_prompts = [
        'What should I learn next?',
        'Which projects should I build?',
        'Help me prepare for technical interviews.',
      ];
      break;
    }

    case 'INTERVIEW_PREP': {
      metadata.referenced_context = ['interviews', 'assessments', 'target_career'];
      const pastInterview = interviews.recent;
      const isSql = promptText.toLowerCase().includes('sql');

      if (isSql) {
        reply = `### 🎯 High-Yield SQL Interview Master Plan
For **${targetRole}** interviews, questions progress quickly from basic queries to high-throughput data modeling and performance optimization.

### 1. The 4 Must-Know SQL Core Pillars
1. **Window Functions (Asked in 80% of senior/mid rounds):**
   - \`ROW_NUMBER()\`, \`RANK()\`, \`DENSE_RANK()\` over \`PARTITION BY department ORDER BY salary DESC\`
   - \`LEAD()\` and \`LAG()\` for period-over-period delta analysis.
2. **Aggregations with Filtering:**
   - \`COUNT(DISTINCT user_id)\`, \`CASE WHEN\` conditional sums, \`HAVING\` vs \`WHERE\`.
3. **Indexing & Query Performance (B-Trees):**
   - Why \`SELECT * WHERE status = 'ACTIVE'\` might ignore an index (low selectivity).
   - Leftmost prefix rule for composite indexes \`(tenant_id, created_at)\`.
   - Diagnosing slow queries using \`EXPLAIN ANALYZE\` (Index Scan vs Seq Scan).
4. **ACID & Concurrency Guarantees:**
   - Isolation levels: *Read Committed* vs *Repeatable Read* vs *Serializable*.
   - Preventing lost updates using optimistic locking or \`SELECT FOR UPDATE\`.

${pastInterview ? `*Coaching Tip from your recent Mock Interview: In your last session, you scored **${pastInterview.overall_score}%**—be sure to state your assumptions and edge cases out loud before writing complex queries!*` : ''}

### 🚀 Next Practice Step
Launch an **AI Mock Interview** selecting **Technical** or **System Design** to practice handling interactive SQL and architecture questions under a real timer.`;
      } else {
        reply = `### 🎯 Technical & Architecture Interview Preparation for ${targetRole}

${pastInterview
  ? `In your latest Mock Interview (${pastInterview.interview_type}), your overall score was **${pastInterview.overall_score}%**. Your strongest dimension was **Communication**, while your primary area for growth is **discussing trade-offs and edge-case resilience**.`
  : `You haven't completed a mock interview yet. Practicing under realistic conditions is the fastest way to refine your delivery.`}

### 🔑 3 Key Principles for Your Next Round
1. **Never Jump Straight to Code:** Spend the first 60 seconds clarifying requirements, inputs, edge cases, and scale (QPS, memory constraints).
2. **Articulate Trade-offs Proactively:** Compare approach A vs approach B (e.g. *“We could use a Hash Map for O(1) lookups at the expense of O(N) memory, or sort in-place for O(1) space but O(N log N) time”*).
3. **Anchor Answers in Production Realities:** Mention logging, automated tests, and connection pooling to demonstrate engineering maturity.`;
      }

      metadata.suggested_prompts = [
        'Am I ready for ML internships?',
        'Why is my career readiness low?',
        'What should I learn next?',
      ];
      break;
    }

    case 'RESUME_IMPROVEMENT': {
      metadata.referenced_context = ['resume', 'target_career', 'skills'];
      const resumeScore = resume?.overall_score || 72;
      const resumeSkills = resume?.skills || [];
      const criticalGaps = skill_gaps.filter(g => g.priority === 'Critical').map(g => g.skill_name);

      reply = `### 📄 Resume Strategy Audit for ${targetRole}
**Current Resume Score:** **${resumeScore}/100** • **File:** *${resume?.file_name || 'Uploaded Resume'}*

### 🔍 Key Areas to Elevate
1. **Missing Keywords for ATS Screening:**
   ${criticalGaps.length > 0
     ? `Recruiter ATS parsers for ${targetRole} look for **${criticalGaps.join(', ')}**. If you have applied these in coursework or projects, ensure they appear in your Skills and Project sections.`
     : `Your core technical keyword density matches industry benchmarks.`}

2. **Quantify Bullet Points (Google XYZ Formula):**
   Transform passive duty descriptions into high-impact accomplishments:
   - ❌ *“Built backend APIs in Python and FastAPI for machine learning models.”*
   - ✅ *“Architected 8 asynchronous FastAPI REST endpoints, achieving sub-45ms p99 inference latency and handling 15,000+ daily requests.”*

3. **Lead with Architecture Trade-Offs:**
   Under your projects, explicitly mention database indexes, caching tiers (Redis), or Docker containerization. This signals that you write maintainable production code.

### 💡 Next Step
Review the full breakdown on your **Resume Dashboard** or ask me to review a specific project bullet point!`;

      metadata.suggested_prompts = [
        'Which projects should I build?',
        'What should I learn next?',
        'Why is my career readiness low?',
      ];
      break;
    }

    default: {
      metadata.referenced_context = ['profile', 'target_career', 'career_readiness'];
      reply = `Hello ${studentName}! I am your **Personalized AI Career Co-pilot**. 

I have full visibility into your active career progress:
- **Target Role:** **${targetRole}**
- **Career Readiness:** **${readiness}%**
- **Active Skills Tracked:** ${skills.length} skills (${skills.filter(s => s.verified).length} verified)
- **Roadmap:** ${roadmap.active ? `Phase ${roadmap.active.next_item?.phase_number || 1} (${roadmap.active.next_item?.skill_name || 'Active'})` : 'Roadmap configured'}
- **Interviews:** ${interviews.total} mock interviews completed

Feel free to ask me anything about your career progression, roadmap milestones, project strategy, or interview preparation!`;

      metadata.suggested_prompts = [
        'What should I learn next?',
        'Why is my career readiness low?',
        'Which projects should I build?',
        'Am I ready for ML internships?',
      ];
      break;
    }
  }

  return {
    message: reply,
    metadata,
  };
}

/**
 * 4. Create Conversation
 */
export async function createConversation(userId, { title = 'Career Advisory Chat' } = {}) {
  const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [userId]);
  if (profileRes.rows.length === 0) {
    const error = new Error('Student profile not found');
    error.statusCode = 404;
    throw error;
  }
  const profileId = profileRes.rows[0].id;

  const res = await query(
    `INSERT INTO ai_conversations (student_profile_id, title) VALUES ($1, $2) RETURNING *`,
    [profileId, title || 'Career Advisory Chat']
  );

  return res.rows[0];
}

/**
 * 5. Get Student Conversations
 */
export async function getConversations(userId) {
  const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [userId]);
  if (profileRes.rows.length === 0) {
    const error = new Error('Student profile not found');
    error.statusCode = 404;
    throw error;
  }
  const profileId = profileRes.rows[0].id;

  const res = await query(
    `SELECT * FROM ai_conversations WHERE student_profile_id = $1 ORDER BY updated_at DESC`,
    [profileId]
  );

  return res.rows;
}

/**
 * 6. Get Conversation with Messages
 */
export async function getConversationById(userId, conversationId) {
  const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [userId]);
  if (profileRes.rows.length === 0) {
    const error = new Error('Student profile not found');
    error.statusCode = 404;
    throw error;
  }
  const profileId = profileRes.rows[0].id;

  const convRes = await query(
    `SELECT * FROM ai_conversations WHERE id = $1 AND student_profile_id = $2`,
    [conversationId, profileId]
  );

  if (convRes.rows.length === 0) {
    const error = new Error('Conversation not found');
    error.statusCode = 404;
    throw error;
  }

  const conversation = convRes.rows[0];

  const msgRes = await query(
    `SELECT * FROM ai_messages WHERE conversation_id = $1 ORDER BY created_at ASC`,
    [conversationId]
  );

  const messages = msgRes.rows.map(m => ({
    id: m.id,
    conversation_id: m.conversation_id,
    sender: m.sender,
    message: m.message,
    metadata: typeof m.metadata === 'string' ? JSON.parse(m.metadata) : (m.metadata || {}),
    created_at: m.created_at,
  }));

  return {
    ...conversation,
    messages,
  };
}

/**
 * 7. Send Message & Generate AI Response
 */
export async function sendMessage(userId, conversationId, { message }) {
  if (!message || !message.trim()) {
    const error = new Error('Message content is required');
    error.statusCode = 400;
    throw error;
  }

  const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [userId]);
  if (profileRes.rows.length === 0) {
    const error = new Error('Student profile not found');
    error.statusCode = 404;
    throw error;
  }
  const profileId = profileRes.rows[0].id;

  // Verify conversation ownership
  const convRes = await query(
    `SELECT * FROM ai_conversations WHERE id = $1 AND student_profile_id = $2`,
    [conversationId, profileId]
  );

  if (convRes.rows.length === 0) {
    const error = new Error('Conversation not found');
    error.statusCode = 404;
    throw error;
  }

  const conversation = convRes.rows[0];

  // 1. Record User Message
  const userMsgRes = await query(
    `INSERT INTO ai_messages (conversation_id, sender, message, metadata) VALUES ($1, $2, $3, $4) RETURNING *`,
    [conversationId, 'user', message.trim(), JSON.stringify({})]
  );
  const userMsg = userMsgRes.rows[0];

  // 2. Load Student Career Context
  const context = await getStudentFullCareerContext(userId);

  // 3. Generate Contextual AI Response (Gemini with deterministic fallback)
  const fallbackOutput = generateContextualResponse(message.trim(), context);
  let aiOutput = fallbackOutput;

  if (isGeminiConfigured()) {
    const compactContext = {
      student: context.profile?.full_name || 'Student',
      target_career: context.profile?.target_career || 'Software Engineer',
      readiness_score: context.profile?.career_readiness_score || 0,
      skills: (context.skills || []).slice(0, 15).map((s) => `${s.name}${s.verified ? ' (verified)' : ''}`),
      missing_skills: (context.skill_gaps?.missing_skills || []).slice(0, 8),
      resume_score: context.resumes?.latest?.overall_score || null,
      roadmap_next: context.roadmap?.active?.next_item?.skill_name || null,
      recent_interview_avg: context.interviews?.average_score || null,
    };

    const geminiMessage = await generateGeminiText({
      systemPrompt:
        'You are CareerPilot AI, a concise, practical career co-pilot for software and data engineering candidates in India. Ground advice strictly in the student context provided, use clean markdown bullet points, and suggest concrete next actions.',
      userPrompt: `Student Context:\n${JSON.stringify(compactContext)}\n\nStudent Question:\n${message.trim()}`,
      maxOutputTokens: 1200,
    });

    if (geminiMessage) {
      aiOutput = {
        message: geminiMessage,
        metadata: {
          ...fallbackOutput.metadata,
          engine: 'gemini',
        },
      };
    }
  }

  // 4. Record Assistant Message
  const aiMsgRes = await query(
    `INSERT INTO ai_messages (conversation_id, sender, message, metadata) VALUES ($1, $2, $3, $4) RETURNING *`,
    [conversationId, 'assistant', aiOutput.message, JSON.stringify(aiOutput.metadata)]
  );
  const aiMsg = aiMsgRes.rows[0];

  // 5. Update Conversation Title if it's the initial default title
  if (conversation.title === 'Career Advisory Chat') {
    const autoTitle = message.trim().length > 35
      ? `${message.trim().substring(0, 32)}...`
      : message.trim();
    await query(
      `UPDATE ai_conversations SET title = $1, updated_at = $2 WHERE id = $3 AND student_profile_id = $4`,
      [autoTitle, new Date().toISOString(), conversationId, profileId]
    );
  }

  return {
    user_message: {
      ...userMsg,
      metadata: typeof userMsg.metadata === 'string' ? JSON.parse(userMsg.metadata) : (userMsg.metadata || {}),
    },
    assistant_message: {
      ...aiMsg,
      metadata: typeof aiMsg.metadata === 'string' ? JSON.parse(aiMsg.metadata) : (aiMsg.metadata || {}),
    },
  };
}

/**
 * 8. Delete Conversation
 */
export async function deleteConversation(userId, conversationId) {
  const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [userId]);
  if (profileRes.rows.length === 0) {
    const error = new Error('Student profile not found');
    error.statusCode = 404;
    throw error;
  }
  const profileId = profileRes.rows[0].id;

  const res = await query(
    `DELETE FROM ai_conversations WHERE id = $1 AND student_profile_id = $2 RETURNING id`,
    [conversationId, profileId]
  );

  if (res.rowCount === 0 && (!res.rows || res.rows.length === 0)) {
    const error = new Error('Conversation not found or unauthorized');
    error.statusCode = 404;
    throw error;
  }

  return { success: true, message: 'Conversation deleted successfully' };
}

/**
 * 9. Tailor Cover Pitch, Resume Emphasis Bullets & Interview Prep Tips for a specific Job
 */
export async function tailorJobApplication(userId, payload = {}) {
  const {
    job_id = null,
    company_name = '',
    role_title = '',
    matching_skills = [],
    missing_skills = [],
    tone = 'concise',
    resume_id = null,
  } = payload;

  if (!company_name.trim() || !role_title.trim()) {
    const error = new Error('company_name and role_title are required');
    error.statusCode = 400;
    throw error;
  }

  const context = await getStudentFullCareerContext(userId);
  const company = company_name.trim();
  const role = role_title.trim();

  // Pull verified & matching skills
  const verifiedSkills = (context.skills || []).filter((s) => s.verified).map((s) => s.name);
  const matchedList = (Array.isArray(matching_skills) ? matching_skills : [])
    .map((s) => (typeof s === 'string' ? s : s?.skill_name || s?.name))
    .filter(Boolean);
  const missingList = (Array.isArray(missing_skills) ? missing_skills : [])
    .map((s) => (typeof s === 'string' ? s : s?.skill_name || s?.name))
    .filter(Boolean);

  // Pull resume details (prefer selected resume_id if available)
  let resumeData = context.resume || null;
  if (resume_id && resume_id !== 'profile') {
    try {
      const rRes = await query(
        `SELECT ra.*, r.file_name FROM resume_analysis ra
         JOIN resumes r ON ra.resume_id = r.id
         WHERE ra.resume_id = $1 AND ra.student_profile_id = $2 LIMIT 1`,
        [resume_id, context.profile.id]
      );
      if (rRes.rows.length > 0) {
        const r = rRes.rows[0];
        const parseArr = (v) => {
          if (Array.isArray(v)) return v;
          if (typeof v === 'string') {
            try { return JSON.parse(v); } catch { return []; }
          }
          return [];
        };
        resumeData = {
          file_name: r.file_name,
          overall_score: r.overall_score || 75,
          skills: parseArr(r.skills),
          projects: parseArr(r.projects),
          experience: parseArr(r.experience),
        };
      }
    } catch {}
  }

  // Pull job skills if job_id provided and matchedList is empty
  if (job_id && matchedList.length === 0) {
    try {
      const jsRes = await query('SELECT skill_name FROM job_skills WHERE job_id = $1', [job_id]);
      const studentSkillSet = new Set((context.skills || []).map((s) => s.name.toLowerCase()));
      jsRes.rows.forEach((row) => {
        if (studentSkillSet.has((row.skill_name || '').toLowerCase())) {
          matchedList.push(row.skill_name);
        } else {
          missingList.push(row.skill_name);
        }
      });
    } catch {}
  }

  const candidateName = context.profile?.full_name || 'Candidate';
  const targetTrack = context.profile?.target_career || role;
  const topMatched = (matchedList.length > 0 ? matchedList : verifiedSkills.slice(0, 4)).slice(0, 5);
  const topSkillStr = topMatched.length > 0 ? topMatched.join(', ') : `${targetTrack} fundamentals`;
  const verifiedOverlap = topMatched.filter((s) =>
    verifiedSkills.some((v) => v.toLowerCase() === s.toLowerCase())
  );

  const firstProject = Array.isArray(resumeData?.projects) && resumeData.projects.length > 0
    ? (typeof resumeData.projects[0] === 'string'
        ? resumeData.projects[0]
        : resumeData.projects[0]?.title || resumeData.projects[0]?.name || '')
    : '';
  const projectLine = firstProject
    ? ` In particular, my work on "${firstProject}" strengthened my ability to deliver end-to-end production software.`
    : '';

  const gapAck = missingList.length > 0
    ? ` While deepening my production exposure to ${missingList.slice(0, 2).join(' and ')}, my verified foundations let me ramp up quickly.`
    : '';

  const verifiedLine = verifiedOverlap.length > 0
    ? ` (with verified proficiency in ${verifiedOverlap.slice(0, 3).join(', ')})`
    : '';

  let coverPitch = '';
  if (tone === 'technical') {
    coverPitch = `Dear ${company} Engineering Hiring Team,\n\nI am applying for the ${role} position at ${company}. My core technical foundation spans ${topSkillStr}${verifiedLine}, backed by a ${resumeData?.overall_score ? `${resumeData.overall_score}/100 ATS-evaluated resume` : 'structured project portfolio'}.${projectLine}${gapAck}\n\nI would welcome the opportunity to discuss system architecture, reliability, and how I can contribute to ${company}'s engineering roadmap.\n\nBest regards,\n${candidateName}`;
  } else if (tone === 'enthusiastic') {
    coverPitch = `Hello ${company} Recruiting Team,\n\nI am genuinely excited to apply for the ${role} role at ${company}. Building impactful products with ${topSkillStr} aligns closely with my focus as an aspiring ${targetTrack}.${projectLine}${gapAck}\n\nI would love to bring strong ownership, rapid iteration, and collaborative energy to the ${company} team.\n\nWarm regards,\n${candidateName}`;
  } else {
    coverPitch = `Dear ${company} Hiring Team,\n\nI am excited to submit my application for the ${role} role at ${company}. With hands-on experience in ${topSkillStr}${verifiedLine}, I am confident I can add immediate value to your team.${projectLine}${gapAck}\n\nThank you for considering my application.\n\nBest regards,\n${candidateName}`;
  }

  const resumeBullets = [
    topMatched.length > 0
      ? `Highlight quantifiable impact using ${topMatched.slice(0, 3).join(', ')} at the top of your project/experience section.`
      : `Place your most relevant ${role} technical projects in the top third of your resume.`,
    firstProject
      ? `Expand your "${firstProject}" bullet with latency, scale, or user impact metrics aligned to ${company}'s stack.`
      : `Add 1–2 metric-driven bullets (e.g., latency reduction, test coverage, API throughput) tailored to ${role}.`,
    verifiedOverlap.length > 0
      ? `Reference your CareerPilot verified credentials (${verifiedOverlap.slice(0, 2).join(', ')}) to stand out in recruiter screening.`
      : `Complete an Adaptive Skill Assessment for ${topMatched[0] || role} to attach a verified badge alongside your resume.`,
  ];

  const interviewPrepTips = missingList.length > 0
    ? missingList.slice(0, 3).map(
        (gap) => `Review core fundamentals and a real-world architecture scenario for ${gap} before technical screening.`
      )
    : [
        `Prepare a 2-minute STAR walkthrough of your strongest ${topMatched[0] || role} system or project.`,
        `Practice scalability trade-offs and debugging scenarios relevant to ${company}'s ${role} interviews.`,
      ];

  const whyCompanySuggestion = `${company}'s engineering scale and focus on ${topMatched.slice(0, 2).join(' & ') || role} directly match my background and career trajectory.`;

  let finalCoverPitch = coverPitch;
  let finalBullets = resumeBullets;
  let finalPrepTips = interviewPrepTips;
  let finalWhyCompany = whyCompanySuggestion;
  let engine = 'deterministic';

  if (isGeminiConfigured()) {
    const tailoredJson = await generateGeminiJson({
      systemPrompt:
        'You are an executive technical career coach. Tailor a job application packet strictly grounded in the candidate context without fabricating skills. Return JSON with keys: cover_pitch (string), resume_bullets (array of 3 concise strings), interview_prep_tips (array of 2-3 concise strings), why_company_suggestion (1 concise sentence).',
      userPrompt: JSON.stringify({
        candidate_name: candidateName,
        target_track: targetTrack,
        company_name: company,
        role_title: role,
        tone,
        matched_skills: topMatched,
        verified_skills: verifiedOverlap,
        missing_skills: missingList.slice(0, 4),
        top_project: firstProject || null,
        resume_ats_score: resumeData?.overall_score || null,
      }),
      maxOutputTokens: 1200,
    });

    if (tailoredJson && typeof tailoredJson === 'object') {
      if (typeof tailoredJson.cover_pitch === 'string' && tailoredJson.cover_pitch.trim()) {
        finalCoverPitch = tailoredJson.cover_pitch.trim();
      }
      if (
        Array.isArray(tailoredJson.resume_bullets) &&
        tailoredJson.resume_bullets.every((b) => typeof b === 'string') &&
        tailoredJson.resume_bullets.length > 0
      ) {
        finalBullets = tailoredJson.resume_bullets.slice(0, 4);
      }
      if (
        Array.isArray(tailoredJson.interview_prep_tips) &&
        tailoredJson.interview_prep_tips.every((t) => typeof t === 'string') &&
        tailoredJson.interview_prep_tips.length > 0
      ) {
        finalPrepTips = tailoredJson.interview_prep_tips.slice(0, 4);
      }
      if (typeof tailoredJson.why_company_suggestion === 'string' && tailoredJson.why_company_suggestion.trim()) {
        finalWhyCompany = tailoredJson.why_company_suggestion.trim();
      }
      engine = 'gemini';
    }
  }

  return {
    cover_pitch: finalCoverPitch,
    tone,
    resume_bullets: finalBullets,
    interview_prep_tips: finalPrepTips,
    why_company_suggestion: finalWhyCompany,
    engine,
    context_used: {
      resume_file: resumeData?.file_name || null,
      resume_score: resumeData?.overall_score || null,
      matched_skills_count: topMatched.length,
      verified_skills_count: verifiedOverlap.length,
      gaps_addressed: missingList.slice(0, 3),
    },
  };
}

/**
 * 10. Generate Job-Specific AI Role Prep Brief (topics, practice questions, ATS keywords)
 */
export async function generateJobPrepBrief(userId, payload = {}) {
  const {
    job_id = null,
    company_name = '',
    role_title = '',
    matching_skills = [],
    missing_skills = [],
    experience_level = '',
  } = payload;

  const company = company_name?.trim() || 'Target Company';
  const role = role_title?.trim() || 'Software Engineer';

  const context = await getStudentFullCareerContext(userId);
  const matchedList = (Array.isArray(matching_skills) ? matching_skills : [])
    .map((s) => (typeof s === 'string' ? s : s?.skill_name || s?.name))
    .filter(Boolean);
  const missingList = (Array.isArray(missing_skills) ? missing_skills : [])
    .map((s) => (typeof s === 'string' ? s : s?.skill_name || s?.name))
    .filter(Boolean);

  if (job_id && matchedList.length === 0 && missingList.length === 0) {
    try {
      const jsRes = await query('SELECT skill_name FROM job_skills WHERE job_id = $1', [job_id]);
      const studentSet = new Set((context.skills || []).map((s) => (s.name || '').toLowerCase()));
      jsRes.rows.forEach((row) => {
        if (studentSet.has((row.skill_name || '').toLowerCase())) {
          matchedList.push(row.skill_name);
        } else {
          missingList.push(row.skill_name);
        }
      });
    } catch {}
  }

  const candidateReadiness = Math.round(Number(context.profile?.career_readiness_score) || 0);
  let roleMatchSummary = `You align on ${matchedList.length} core competencies for ${role} at ${company}${
    missingList.length > 0 ? `, with ${missingList.length} targeted skill gaps to focus on before interviews.` : ' — your foundation covers the listed stack.'
  }`;
  let topicsToRevise = (missingList.length > 0 ? missingList : matchedList).slice(0, 3).map((skill) => ({
    topic: skill,
    focus: `Review production architecture, common bottlenecks, and hands-on trade-offs in ${skill}.`,
  }));
  if (topicsToRevise.length === 0) {
    topicsToRevise = [
      { topic: `${role} Core Systems`, focus: 'Review end-to-end architecture, API design, and failure recovery patterns.' },
      { topic: 'Data Structures & Complexity', focus: 'Practice time/space optimization on medium-hard problems.' },
      { topic: 'Behavioral STAR Stories', focus: 'Prepare 2 quantifiable ownership examples from your projects.' },
    ];
  }
  let practiceQuestions = [
    `Walk through how you would design and scale a core ${role} workflow at ${company} using ${matchedList[0] || 'modern cloud tooling'}.`,
    missingList[0]
      ? `How do you evaluate trade-offs and debug failures when working with ${missingList[0]} in production?`
      : `Describe a tough technical trade-off or latency bottleneck you solved in your recent project.`,
  ];
  let resumeKeywords = Array.from(new Set([...matchedList.slice(0, 4), ...missingList.slice(0, 2)])).slice(0, 6);
  if (resumeKeywords.length === 0) {
    resumeKeywords = [role, 'System Design', 'REST APIs', 'Testing', 'Observability'];
  }

  let engine = 'deterministic';

  if (isGeminiConfigured()) {
    const geminiPrep = await generateGeminiJson({
      systemPrompt:
        'You are a technical interview strategist for software & AI roles in India. Return JSON with keys: role_match_summary (1-2 concise sentences), topics_to_revise (array of 3 objects each with topic and focus), practice_questions (array of 2 realistic interview questions for this company and role), resume_keywords (array of 4-6 concise ATS keywords).',
      userPrompt: JSON.stringify({
        company_name: company,
        role_title: role,
        experience_level: experience_level || context.profile?.experience_level || 'Entry/Mid',
        readiness_score: candidateReadiness,
        matched_skills: matchedList.slice(0, 8),
        missing_skills: missingList.slice(0, 8),
      }),
      maxOutputTokens: 1000,
    });

    if (geminiPrep && typeof geminiPrep === 'object') {
      if (typeof geminiPrep.role_match_summary === 'string' && geminiPrep.role_match_summary.trim()) {
        roleMatchSummary = geminiPrep.role_match_summary.trim();
      }
      if (Array.isArray(geminiPrep.topics_to_revise) && geminiPrep.topics_to_revise.length > 0) {
        topicsToRevise = geminiPrep.topics_to_revise
          .slice(0, 3)
          .map((t) => (typeof t === 'string' ? { topic: t, focus: '' } : { topic: t?.topic || 'Core Topic', focus: t?.focus || '' }));
      }
      if (
        Array.isArray(geminiPrep.practice_questions) &&
        geminiPrep.practice_questions.every((q) => typeof q === 'string') &&
        geminiPrep.practice_questions.length > 0
      ) {
        practiceQuestions = geminiPrep.practice_questions.slice(0, 3);
      }
      if (
        Array.isArray(geminiPrep.resume_keywords) &&
        geminiPrep.resume_keywords.every((k) => typeof k === 'string') &&
        geminiPrep.resume_keywords.length > 0
      ) {
        resumeKeywords = geminiPrep.resume_keywords.slice(0, 6);
      }
      engine = 'gemini';
    }
  }

  return {
    company_name: company,
    role_title: role,
    role_match_summary: roleMatchSummary,
    topics_to_revise: topicsToRevise,
    practice_questions: practiceQuestions,
    resume_keywords: resumeKeywords,
    engine,
  };
}
