import crypto from 'crypto';
import { query } from '../config/db.js';
import { logger } from '../utils/logger.js';
import { isGeminiConfigured, generateGeminiJson } from './geminiService.js';
import {
  INTERVIEW_TYPES,
  QUESTION_TEMPLATES,
  ROLE_SPECIFIC_TECHNICAL_QUESTIONS,
} from '../config/interviewQuestions.js';

/**
 * 7 Rubric Dimensions required by Phase 15
 */
export const RUBRIC_DIMENSIONS = [
  'technical_accuracy',
  'communication',
  'completeness',
  'clarity',
  'relevance',
  'problem_solving',
  'confidence',
];

/**
 * Helper to retrieve student_profile_id from user_id
 */
export async function getProfileId(userId) {
  const res = await query(
    `SELECT sp.id, cr.title AS target_career, sp.preferred_roles, sp.experience_level
     FROM student_profiles sp
     LEFT JOIN career_roles cr ON sp.target_career_id = cr.id
     WHERE sp.user_id = $1`,
    [userId]
  );
  if (res.rows.length === 0) {
    const error = new Error('Student profile not found. Please complete onboarding.');
    error.statusCode = 404;
    throw error;
  }
  return res.rows[0];
}

/**
 * Token normalizer for fuzzy/keyword matching
 */
function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Select adaptive questions based on role, interview type, experience level,
 * student skills, resume projects, and past performance.
 */
export async function selectAdaptiveQuestions({
  profileId,
  roleTitle,
  experienceLevel,
  interviewType,
  totalQuestions = 5,
}) {
  const normRole = normalizeText(roleTitle);

  // 1. Fetch student skills from student_skills
  let studentSkills = [];
  try {
    const skillsRes = await query(
      `SELECT s.name, ss.proficiency_level
       FROM skills s
       JOIN student_skills ss ON s.id = ss.skill_id
       WHERE ss.student_profile_id = $1`,
      [profileId]
    );
    studentSkills = skillsRes.rows.map(r => r.name);
  } catch (err) {
    logger.warn('Could not load student skills for interview adaptation', { err: err.message });
  }

  // 2. Fetch projects from resume_analysis if available
  let resumeProjects = [];
  try {
    const resumeRes = await query(
      `SELECT projects, skills FROM resume_analysis WHERE student_profile_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [profileId]
    );
    if (resumeRes.rows.length > 0) {
      const rawProjects = resumeRes.rows[0].projects;
      if (Array.isArray(rawProjects)) {
        resumeProjects = rawProjects.map(p => (typeof p === 'string' ? p : p.title || p.name)).filter(Boolean);
      }
    }
  } catch (err) {
    logger.warn('Could not load resume projects for interview adaptation', { err: err.message });
  }

  // 3. Fetch past interview weak dimensions for this student
  let weakDimensions = [];
  try {
    const pastRes = await query(
      `SELECT evaluation_summary FROM mock_interviews WHERE student_profile_id = $1 AND status = 'COMPLETED' ORDER BY completed_at DESC LIMIT 3`,
      [profileId]
    );
    pastRes.rows.forEach(r => {
      const summary = typeof r.evaluation_summary === 'string' ? JSON.parse(r.evaluation_summary) : r.evaluation_summary;
      if (summary?.dimension_scores) {
        Object.entries(summary.dimension_scores).forEach(([dim, score]) => {
          if (score < 70 && !weakDimensions.includes(dim)) weakDimensions.push(dim);
        });
      }
    });
  } catch (err) {
    logger.warn('Could not inspect past interview performance', { err: err.message });
  }

  // 4. Assemble candidate questions pool
  let candidatePool = [];

  if (interviewType === 'Technical') {
    // Check role-specific technical questions first
    let matchedRoleKey = Object.keys(ROLE_SPECIFIC_TECHNICAL_QUESTIONS).find(k => normRole.includes(k) || k.includes(normRole));
    if (!matchedRoleKey) {
      if (normRole.includes('machine') || normRole.includes('ml') || normRole.includes('ai')) {
        matchedRoleKey = 'machine learning engineer';
      } else if (normRole.includes('front') || normRole.includes('ui') || normRole.includes('web')) {
        matchedRoleKey = 'frontend developer';
      } else if (normRole.includes('back') || normRole.includes('api') || normRole.includes('cloud')) {
        matchedRoleKey = 'backend developer';
      } else if (normRole.includes('data')) {
        matchedRoleKey = 'data scientist';
      } else {
        matchedRoleKey = 'software engineer';
      }
    }

    const roleQuestions = ROLE_SPECIFIC_TECHNICAL_QUESTIONS[matchedRoleKey] || [];
    candidatePool = roleQuestions.map(q => ({
      ...q,
      question_type: 'Technical',
      rubric_weights: {
        technical_accuracy: 0.35,
        problem_solving: 0.20,
        completeness: 0.15,
        clarity: 0.10,
        communication: 0.10,
        relevance: 0.05,
        confidence: 0.05,
      },
    }));

    // If more are needed, backfill from System Design / DSA
    if (candidatePool.length < totalQuestions) {
      const sysTemplates = QUESTION_TEMPLATES['SystemDesign'] || [];
      sysTemplates.forEach(q => candidatePool.push({ ...q, question_type: 'Technical' }));
    }
  } else if (interviewType === 'System Design') {
    candidatePool = (QUESTION_TEMPLATES['SystemDesign'] || []).map(q => ({
      ...q,
      question_type: 'System Design',
      rubric_weights: {
        technical_accuracy: 0.30,
        problem_solving: 0.25,
        completeness: 0.15,
        clarity: 0.15,
        communication: 0.10,
        relevance: 0.05,
      },
    }));
  } else if (interviewType === 'Project') {
    const rawTemplates = QUESTION_TEMPLATES['Project'] || [];
    candidatePool = rawTemplates.map((q, idx) => {
      let personalizedQ = q.question;
      // If student has a specific resume project, incorporate it adaptively
      if (resumeProjects.length > idx && resumeProjects[idx]) {
        if (idx === 0) {
          personalizedQ = `In your project "${resumeProjects[0]}", walk me through the system architecture and key technical trade-offs you made.`;
        } else if (idx === 1) {
          personalizedQ = `In "${resumeProjects[0]}", what was the most challenging technical bottleneck or edge case you tackled, and how did you diagnose it?`;
        }
      } else if (studentSkills.length > 0 && idx === 0) {
        personalizedQ = `Walk me through a project where you applied ${studentSkills.slice(0, 2).join(' and ')}. What key architectural trade-offs did you make?`;
      }
      return {
        ...q,
        question: personalizedQ,
        question_type: 'Project',
        rubric_weights: {
          technical_accuracy: 0.25,
          problem_solving: 0.20,
          completeness: 0.20,
          communication: 0.15,
          clarity: 0.10,
          confidence: 0.05,
          relevance: 0.05,
        },
      };
    });
  } else {
    // HR, Behavioral, DSA
    const templates = QUESTION_TEMPLATES[interviewType] || QUESTION_TEMPLATES['HR'];
    candidatePool = templates.map(q => ({
      ...q,
      question_type: interviewType,
    }));
  }

  // 5. Adapt to Experience Level
  if (experienceLevel === 'Beginner') {
    // Add beginner-friendly hints or framing
    candidatePool = candidatePool.map(q => ({
      ...q,
      experience_note: 'Focus on core principles, foundational trade-offs, and clear communication.',
    }));
  } else if (experienceLevel === 'Advanced') {
    // Add senior expectations to expected concepts
    candidatePool = candidatePool.map(q => ({
      ...q,
      expected_concepts: [...(q.expected_concepts || []), 'scalability considerations', 'failure mode resilience'],
      experience_note: 'Evaluate for high-scale architectural rigor, edge cases, and quantifiable performance impact.',
    }));
  }

  // 6. Select exact question count
  let selected = candidatePool.slice(0, totalQuestions);

  // If pool was smaller than totalQuestions, cycle or duplicate with slight variation
  while (selected.length < totalQuestions) {
    const sourceQ = candidatePool[selected.length % candidatePool.length];
    selected.push({
      ...sourceQ,
      question: `Follow-up: Regarding your approach to ${sourceQ.expected_concepts?.[0] || 'engineering trade-offs'}, how would you verify correctness and prevent production regressions?`,
      expected_concepts: [...(sourceQ.expected_concepts || []), 'regression testing', 'observability'],
    });
  }

  return selected;
}

/**
 * Evaluates an individual student answer against expected concepts and 7 rubric dimensions:
 * - Technical accuracy
 * - Communication
 * - Completeness
 * - Clarity
 * - Relevance
 * - Problem solving
 * - Confidence
 */
export function evaluateAnswerDetail({
  question,
  expectedConcepts = [],
  answerText = '',
  durationSeconds = 0,
  interviewType = 'Technical',
  experienceLevel = 'Intermediate',
}) {
  const normAnswer = normalizeText(answerText);
  const words = normAnswer.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // Handle empty or near-empty answers
  if (wordCount < 5) {
    return {
      score: 15,
      dimension_scores: {
        technical_accuracy: 10,
        communication: 20,
        completeness: 10,
        clarity: 25,
        relevance: 20,
        problem_solving: 10,
        confidence: 10,
      },
      matched_concepts: [],
      missing_concepts: expectedConcepts,
      strengths: ['Prompt attempted'],
      weaknesses: ['Response is far too brief to evaluate technical depth or communication ability.'],
      actionable_feedback: 'Elaborate on your reasoning. Frame your answer with context, technical mechanism, and outcome.',
      word_count: wordCount,
    };
  }

  // 1. Concept Coverage & Keyword Matching
  const matchedConcepts = [];
  const missingConcepts = [];

  expectedConcepts.forEach(concept => {
    const conceptTokens = normalizeText(concept).split(' ');
    // Match if full concept or key tokens appear in answer
    const isDirectMatch = normAnswer.includes(normalizeText(concept));
    const tokenMatchCount = conceptTokens.filter(t => t.length > 2 && normAnswer.includes(t)).length;
    const isTokenMatch = conceptTokens.length > 0 && tokenMatchCount >= Math.ceil(conceptTokens.length * 0.5);

    if (isDirectMatch || isTokenMatch) {
      matchedConcepts.push(concept);
    } else {
      missingConcepts.push(concept);
    }
  });

  const conceptCoverageRatio = expectedConcepts.length > 0
    ? matchedConcepts.length / expectedConcepts.length
    : 0.7;

  // 2. Technical Accuracy (0-100)
  let technicalAccuracy = Math.round(conceptCoverageRatio * 75);
  // Add bonus for domain terminology density
  const domainIndicators = [
    'algorithm', 'complexity', 'latency', 'throughput', 'architecture', 'database',
    'index', 'cache', 'transaction', 'consistency', 'partition', 'asynchronous',
    'metric', 'benchmark', 'trade-off', 'optimization', 'concurrency', 'idempotent',
    'interface', 'component', 'pipeline', 'gradient', 'reconciliation', 'normalization'
  ];
  const domainHitCount = domainIndicators.filter(kw => normAnswer.includes(kw)).length;
  technicalAccuracy += Math.min(25, domainHitCount * 5);
  technicalAccuracy = Math.max(25, Math.min(98, technicalAccuracy));

  // 3. Completeness (0-100)
  // Optimal answer length: 60 - 250 words
  let completeness = 50;
  if (wordCount >= 120) completeness = 95;
  else if (wordCount >= 80) completeness = 85;
  else if (wordCount >= 50) completeness = 75;
  else if (wordCount >= 30) completeness = 60;
  else completeness = 40;

  if (missingConcepts.length === 0 && expectedConcepts.length > 0) {
    completeness = Math.min(100, completeness + 5);
  }

  // 4. Communication (0-100)
  // Look for structural transitions and clear organization
  const structureMarkers = [
    'first', 'second', 'additionally', 'furthermore', 'for example', 'in particular',
    'specifically', 'therefore', 'consequently', 'in contrast', 'to summarize', 'finally',
    'the reason', 'on the other hand', 'in conclusion'
  ];
  const structureHits = structureMarkers.filter(m => normAnswer.includes(m)).length;
  let communication = 65 + Math.min(25, structureHits * 7);
  if (wordCount > 40 && wordCount < 300) communication += 10;
  communication = Math.max(30, Math.min(98, communication));

  // 5. Clarity (0-100)
  // Punish excessive repetition and award concise phrasing
  const uniqueWords = new Set(words);
  const lexicalDiversity = uniqueWords.size / wordCount;
  let clarity = Math.round(lexicalDiversity * 100);
  if (clarity < 40) clarity = 45;
  if (clarity > 92) clarity = 92;
  // Bonus for clear sentence termination
  const sentenceCount = (answerText.match(/[.!?]+/g) || []).length;
  if (sentenceCount >= 2) clarity = Math.min(98, clarity + 6);

  // 6. Relevance (0-100)
  const questionWords = normalizeText(question).split(' ').filter(w => w.length > 3);
  const relevantHits = questionWords.filter(qw => normAnswer.includes(qw)).length;
  const relevanceRatio = questionWords.length > 0 ? relevantHits / questionWords.length : 0.5;
  let relevance = Math.round(55 + Math.min(40, relevanceRatio * 50));
  if (matchedConcepts.length > 0) relevance = Math.max(relevance, 75);
  relevance = Math.max(35, Math.min(100, relevance));

  // 7. Problem Solving (0-100)
  const problemSolvingTerms = [
    'trade-off', 'tradeoff', 'bottleneck', 'scale', 'scaling', 'diagnose', 'root cause',
    'mitigate', 'benchmark', 'alternative', 'edge case', 'failsafe', 'fallback', 'profiling',
    'complexity', 'cost', 'efficient', 'optimize', 'guarantee'
  ];
  const problemHits = problemSolvingTerms.filter(t => normAnswer.includes(t)).length;
  let problemSolving = 55 + Math.min(40, problemHits * 10);
  if (interviewType === 'DSA' || interviewType === 'System Design') {
    if (normAnswer.includes('o(n') || normAnswer.includes('o(1') || normAnswer.includes('o(log') || normAnswer.includes('linear') || normAnswer.includes('constant')) {
      problemSolving = Math.min(98, problemSolving + 10);
    }
  }
  problemSolving = Math.max(30, Math.min(98, problemSolving));

  // 8. Confidence (0-100)
  const hedgeWords = ['i think', 'maybe', 'not sure', 'probably', 'i guess', 'might be', 'sort of', 'kind of'];
  const hedgeHits = hedgeWords.filter(hw => normAnswer.includes(hw)).length;
  let confidence = 85 - (hedgeHits * 12);
  if (wordCount >= 50 && technicalAccuracy >= 70) confidence += 8;
  confidence = Math.max(30, Math.min(95, confidence));

  // Weightings based on interview type
  let weights;
  if (interviewType === 'Technical' || interviewType === 'DSA') {
    weights = {
      technical_accuracy: 0.35,
      problem_solving: 0.25,
      completeness: 0.15,
      clarity: 0.10,
      communication: 0.05,
      relevance: 0.05,
      confidence: 0.05,
    };
  } else if (interviewType === 'System Design') {
    weights = {
      technical_accuracy: 0.30,
      problem_solving: 0.25,
      completeness: 0.15,
      clarity: 0.10,
      communication: 0.10,
      relevance: 0.05,
      confidence: 0.05,
    };
  } else if (interviewType === 'Behavioral' || interviewType === 'HR') {
    weights = {
      communication: 0.25,
      completeness: 0.20,
      clarity: 0.15,
      relevance: 0.15,
      confidence: 0.15,
      problem_solving: 0.05,
      technical_accuracy: 0.05,
    };
  } else {
    // Project
    weights = {
      technical_accuracy: 0.25,
      problem_solving: 0.20,
      completeness: 0.20,
      communication: 0.15,
      clarity: 0.10,
      confidence: 0.05,
      relevance: 0.05,
    };
  }

  // Calculate composite question score
  const weightedScore = Math.round(
    technicalAccuracy * weights.technical_accuracy +
    communication * weights.communication +
    completeness * weights.completeness +
    clarity * weights.clarity +
    relevance * weights.relevance +
    problemSolving * weights.problem_solving +
    confidence * weights.confidence
  );

  // Generate Strengths
  const strengths = [];
  if (matchedConcepts.length > 0) {
    strengths.push(`Addressed core concepts effectively: ${matchedConcepts.slice(0, 2).join(', ')}.`);
  }
  if (completeness >= 80) {
    strengths.push('Provided a comprehensive and thorough response with ample technical depth.');
  }
  if (communication >= 80) {
    strengths.push('Articulate and well-structured answer with clear logical transitions.');
  }
  if (problemSolving >= 80) {
    strengths.push('Demonstrated strong engineering problem-solving mindset and trade-off awareness.');
  }
  if (strengths.length === 0) {
    strengths.push('Directly engaged with the interview prompt.');
  }

  // Generate Weaknesses
  const weaknesses = [];
  if (missingConcepts.length > 0) {
    weaknesses.push(`Could have addressed: ${missingConcepts.slice(0, 2).join(', ')}.`);
  }
  if (wordCount < 40) {
    weaknesses.push('Response was brief; consider expanding on specific implementation details or real-world trade-offs.');
  }
  if (hedgeHits > 1) {
    weaknesses.push('Noticeable use of hedging phrases; speak with greater conviction when describing architectural patterns.');
  }
  if (weaknesses.length === 0) {
    weaknesses.push('Minor opportunity to discuss automated edge case tests and monitoring.');
  }

  // Construct Actionable Feedback
  let actionableFeedback = '';
  if (missingConcepts.length > 0) {
    actionableFeedback = `To elevate this response, explicitly weave in ${missingConcepts[0]} and highlight how it prevents failures in production.`;
  } else if (completeness < 75) {
    actionableFeedback = 'Structure your response using the STAR or Problem-Solution-Outcome framework to showcase your end-to-end impact.';
  } else {
    actionableFeedback = 'Excellent technical foundation. To distinguish yourself as a lead, emphasize metrics and business impact.';
  }

  return {
    score: Math.max(10, Math.min(100, weightedScore)),
    dimension_scores: {
      technical_accuracy: technicalAccuracy,
      communication,
      completeness,
      clarity,
      relevance,
      problem_solving: problemSolving,
      confidence,
    },
    matched_concepts: matchedConcepts,
    missing_concepts: missingConcepts,
    strengths,
    weaknesses,
    actionable_feedback: actionableFeedback,
    word_count: wordCount,
    duration_seconds: durationSeconds,
  };
}

/**
 * 1. Start a new AI Mock Interview Session
 */
export async function startInterview(userId, {
  role_title,
  experience_level = 'Intermediate',
  interview_type = 'Technical',
  total_questions = 5,
}) {
  const profile = await getProfileId(userId);

  // Validate interview type
  const normType = INTERVIEW_TYPES.find(t => t.toLowerCase() === (interview_type || '').toLowerCase()) || 'Technical';

  // Validate experience level
  const validLevels = ['Beginner', 'Intermediate', 'Advanced'];
  const expLevel = validLevels.find(l => l.toLowerCase() === (experience_level || '').toLowerCase()) || profile.experience_level || 'Intermediate';

  // Determine role title
  let finalRole = (role_title || '').trim();
  if (!finalRole) {
    if (profile.target_career) {
      finalRole = profile.target_career;
    } else if (Array.isArray(profile.preferred_roles) && profile.preferred_roles.length > 0) {
      finalRole = profile.preferred_roles[0];
    } else {
      finalRole = 'Software Engineer';
    }
  }

  // Question count (clamped between 3 and 10)
  const count = Math.max(3, Math.min(10, parseInt(total_questions || 5, 10)));

  // Generate adaptive questions
  const generatedQuestions = await selectAdaptiveQuestions({
    profileId: profile.id,
    roleTitle: finalRole,
    experienceLevel: expLevel,
    interviewType: normType,
    totalQuestions: count,
  });

  // Create Mock Interview in database
  const interviewRes = await query(
    `INSERT INTO mock_interviews (
      student_profile_id, role_title, experience_level, interview_type,
      total_questions, current_question_index, status, overall_score,
      evaluation_summary, started_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP)
    RETURNING *`,
    [
      profile.id,
      finalRole,
      expLevel,
      normType,
      generatedQuestions.length,
      0,
      'IN_PROGRESS',
      null,
      JSON.stringify({}),
    ]
  );

  const interview = interviewRes.rows[0];

  // Batch insert interview_qa_records
  for (let i = 0; i < generatedQuestions.length; i++) {
    const q = generatedQuestions[i];
    await query(
      `INSERT INTO interview_qa_records (
        mock_interview_id, question_index, question, question_type,
        expected_concepts, student_answer, student_answered_at,
        duration_seconds, evaluation
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        interview.id,
        i,
        q.question,
        q.question_type || normType,
        JSON.stringify(q.expected_concepts || []),
        null,
        null,
        0,
        JSON.stringify({}),
      ]
    );
  }

  const firstQuestion = generatedQuestions[0];

  return {
    interview_id: interview.id,
    role_title: interview.role_title,
    experience_level: interview.experience_level,
    interview_type: interview.interview_type,
    total_questions: interview.total_questions,
    current_question_index: 0,
    status: interview.status,
    started_at: interview.started_at,
    current_question: {
      question_index: 0,
      question: firstQuestion.question,
      question_type: firstQuestion.question_type || normType,
      total_questions: interview.total_questions,
      hints: firstQuestion.expected_concepts ? firstQuestion.expected_concepts.slice(0, 2) : [],
    },
  };
}

/**
 * 2. Submit Answer to Current Question
 */
export async function submitAnswer(userId, interviewId, {
  question_index,
  answer,
  duration_seconds = 0,
}) {
  const profile = await getProfileId(userId);

  // Fetch interview
  const interviewRes = await query(
    `SELECT * FROM mock_interviews WHERE id = $1 AND student_profile_id = $2`,
    [interviewId, profile.id]
  );

  if (interviewRes.rows.length === 0) {
    const error = new Error('Mock interview session not found');
    error.statusCode = 404;
    throw error;
  }

  const interview = interviewRes.rows[0];

  if (interview.status !== 'IN_PROGRESS') {
    const error = new Error(`Interview is already ${interview.status.toLowerCase()}`);
    error.statusCode = 400;
    throw error;
  }

  const qIndex = parseInt(question_index !== undefined ? question_index : interview.current_question_index, 10);

  // Fetch QA record
  const qaRes = await query(
    `SELECT * FROM interview_qa_records WHERE mock_interview_id = $1 AND question_index = $2`,
    [interviewId, qIndex]
  );

  if (qaRes.rows.length === 0) {
    const error = new Error(`Question index ${qIndex} not found in this interview`);
    error.statusCode = 404;
    throw error;
  }

  const qa = qaRes.rows[0];
  const expectedConcepts = Array.isArray(qa.expected_concepts)
    ? qa.expected_concepts
    : (typeof qa.expected_concepts === 'string' ? JSON.parse(qa.expected_concepts) : []);

  // Evaluate Answer across 7 Dimensions (deterministic baseline)
  const baselineEvaluation = evaluateAnswerDetail({
    question: qa.question,
    expectedConcepts,
    answerText: answer || '',
    durationSeconds: parseInt(duration_seconds || 0, 10),
    interviewType: interview.interview_type,
    experienceLevel: interview.experience_level,
  });

  // Optional Gemini rubric enrichment with bounded calibration & graceful fallback
  let evaluation = baselineEvaluation;
  const trimmedAnswer = (answer || '').trim();
  if (isGeminiConfigured() && trimmedAnswer.length >= 15) {
    const geminiEval = await generateGeminiJson({
      systemPrompt:
        'You are a senior technical & behavioral interviewer evaluating a candidate response. Return JSON with keys: strengths (array of 1-3 concise bullets), weaknesses (array of 1-2 concise bullets), actionable_feedback (1 concise sentence), score_adjustment (integer between -8 and 8 relative to the baseline rubric score).',
      userPrompt: JSON.stringify({
        role_title: interview.role_title,
        interview_type: interview.interview_type,
        experience_level: interview.experience_level,
        question: qa.question,
        expected_concepts: expectedConcepts,
        candidate_answer: trimmedAnswer.slice(0, 2500),
        baseline_score: baselineEvaluation.score,
      }),
      maxOutputTokens: 900,
    });

    if (geminiEval && typeof geminiEval === 'object') {
      const adjRaw = Number(geminiEval.score_adjustment);
      const boundedAdj = Number.isFinite(adjRaw) ? Math.max(-8, Math.min(8, Math.round(adjRaw))) : 0;
      const cleanArr = (arr, fallback) =>
        Array.isArray(arr) && arr.every((x) => typeof x === 'string') && arr.length > 0
          ? arr.slice(0, 3)
          : fallback;

      evaluation = {
        ...baselineEvaluation,
        score: Math.max(10, Math.min(100, baselineEvaluation.score + boundedAdj)),
        strengths: cleanArr(geminiEval.strengths, baselineEvaluation.strengths),
        weaknesses: cleanArr(geminiEval.weaknesses, baselineEvaluation.weaknesses),
        actionable_feedback:
          typeof geminiEval.actionable_feedback === 'string' && geminiEval.actionable_feedback.trim()
            ? geminiEval.actionable_feedback.trim()
            : baselineEvaluation.actionable_feedback,
        evaluation_engine: 'gemini',
      };
    }
  }

  // Update QA record
  await query(
    `UPDATE interview_qa_records
     SET student_answer = $1, student_answered_at = $2, duration_seconds = $3, evaluation = $4
     WHERE mock_interview_id = $5 AND question_index = $6`,
    [
      answer || '',
      new Date().toISOString(),
      evaluation.duration_seconds,
      JSON.stringify(evaluation),
      interviewId,
      qIndex,
    ]
  );

  const nextIndex = qIndex + 1;

  if (nextIndex < interview.total_questions) {
    // Advance question index
    await query(
      `UPDATE mock_interviews
       SET current_question_index = $1, updated_at = $2
       WHERE id = $3 AND student_profile_id = $4`,
      [nextIndex, new Date().toISOString(), interviewId, profile.id]
    );

    // Fetch next question
    const nextQRes = await query(
      `SELECT question_index, question, question_type, expected_concepts
       FROM interview_qa_records
       WHERE mock_interview_id = $1 AND question_index = $2`,
      [interviewId, nextIndex]
    );

    const nextQ = nextQRes.rows[0];
    const nextExpected = Array.isArray(nextQ?.expected_concepts)
      ? nextQ.expected_concepts
      : (typeof nextQ?.expected_concepts === 'string' ? JSON.parse(nextQ?.expected_concepts) : []);

    let adaptiveFollowUp = null;
    if (isGeminiConfigured() && trimmedAnswer.length >= 15 && nextQ?.question) {
      const followUpJson = await generateGeminiJson({
        systemPrompt:
          'You are conducting a technical mock interview. Write one concise 1-sentence bridge/follow-up probe acknowledging a concrete detail from the candidate previous answer before transitioning to the next topic. Return JSON with key follow_up (string).',
        userPrompt: JSON.stringify({
          previous_question: qa.question,
          previous_answer: trimmedAnswer.slice(0, 1200),
          next_question: nextQ.question,
        }),
        maxOutputTokens: 350,
      });
      if (followUpJson && typeof followUpJson.follow_up === 'string' && followUpJson.follow_up.trim()) {
        adaptiveFollowUp = followUpJson.follow_up.trim();
      }
    }

    return {
      is_completed: false,
      answered_question_index: qIndex,
      current_question_index: nextIndex,
      total_questions: interview.total_questions,
      evaluation,
      next_question: {
        question_index: nextIndex,
        question: nextQ?.question,
        question_type: nextQ?.question_type,
        total_questions: interview.total_questions,
        hints: nextExpected.slice(0, 2),
        ...(adaptiveFollowUp ? { adaptive_follow_up: adaptiveFollowUp } : {}),
      },
    };
  } else {
    // All questions answered -> Complete Interview
    const finalReport = await completeInterviewInternal(profile.id, interviewId);
    return {
      is_completed: true,
      answered_question_index: qIndex,
      current_question_index: interview.total_questions,
      total_questions: interview.total_questions,
      evaluation,
      final_report: finalReport,
    };
  }
}

/**
 * 3. Complete Interview and Synthesize Final Report
 */
export async function completeInterview(userId, interviewId) {
  const profile = await getProfileId(userId);
  return completeInterviewInternal(profile.id, interviewId);
}

/**
 * Internal synthesis helper
 */
async function completeInterviewInternal(profileId, interviewId) {
  const interviewRes = await query(
    `SELECT * FROM mock_interviews WHERE id = $1 AND student_profile_id = $2`,
    [interviewId, profileId]
  );

  if (interviewRes.rows.length === 0) {
    const error = new Error('Mock interview session not found');
    error.statusCode = 404;
    throw error;
  }

  const interview = interviewRes.rows[0];

  // Fetch all QA records
  const qaRes = await query(
    `SELECT * FROM interview_qa_records WHERE mock_interview_id = $1 ORDER BY question_index ASC`,
    [interviewId]
  );

  const qaList = qaRes.rows.map(row => ({
    ...row,
    expected_concepts: Array.isArray(row.expected_concepts) ? row.expected_concepts : (typeof row.expected_concepts === 'string' ? JSON.parse(row.expected_concepts) : []),
    evaluation: typeof row.evaluation === 'string' ? JSON.parse(row.evaluation) : (row.evaluation || {}),
  }));

  // Aggregate dimension scores across all answered questions
  const dimensionTotals = {
    technical_accuracy: 0,
    communication: 0,
    completeness: 0,
    clarity: 0,
    relevance: 0,
    problem_solving: 0,
    confidence: 0,
  };

  let totalScoreSum = 0;
  let answeredCount = 0;
  const allStrengths = [];
  const allWeaknesses = [];
  const missingConceptBank = [];

  qaList.forEach(qa => {
    const evalData = qa.evaluation;
    if (evalData && evalData.score !== undefined) {
      answeredCount++;
      totalScoreSum += evalData.score;

      if (evalData.dimension_scores) {
        RUBRIC_DIMENSIONS.forEach(dim => {
          dimensionTotals[dim] += (evalData.dimension_scores[dim] || 0);
        });
      }

      if (Array.isArray(evalData.strengths)) {
        evalData.strengths.forEach(s => {
          if (!allStrengths.includes(s)) allStrengths.push(s);
        });
      }

      if (Array.isArray(evalData.weaknesses)) {
        evalData.weaknesses.forEach(w => {
          if (!allWeaknesses.includes(w)) allWeaknesses.push(w);
        });
      }

      if (Array.isArray(evalData.missing_concepts)) {
        evalData.missing_concepts.forEach(mc => {
          if (!missingConceptBank.includes(mc)) missingConceptBank.push(mc);
        });
      }
    }
  });

  const divisor = Math.max(1, answeredCount);
  const overallScore = Math.round(totalScoreSum / divisor);

  const dimensionAverages = {};
  RUBRIC_DIMENSIONS.forEach(dim => {
    dimensionAverages[dim] = Math.round(dimensionTotals[dim] / divisor);
  });

  // Determine Performance Level
  let performanceLevel = 'Needs Practice';
  if (overallScore >= 85) performanceLevel = 'Distinguished / Strong Hire';
  else if (overallScore >= 72) performanceLevel = 'Competitive / Recommended';
  else if (overallScore >= 55) performanceLevel = 'Developing / Potential';

  // Synthesize Actionable Recommendations
  const recommendations = [];
  if (dimensionAverages.technical_accuracy < 70) {
    recommendations.push('Strengthen core technical terminology and deep-dive into internal architectural mechanisms.');
  }
  if (dimensionAverages.problem_solving < 70) {
    recommendations.push('Always discuss at least two alternative approaches and their time/space or latency/throughput trade-offs before deciding on a solution.');
  }
  if (dimensionAverages.communication < 70 || dimensionAverages.completeness < 70) {
    recommendations.push('Structure complex explanations with the STAR (Situation, Task, Action, Result) framework or Problem-Architecture-Outcome steps.');
  }
  if (dimensionAverages.confidence < 70) {
    recommendations.push('Avoid speculative phrases like "I think maybe"; assert verified software patterns with clear rationale.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Outstanding interview demonstration! Refine edge case stress testing and observability metrics in your answers.');
  }

  // Generate Questions to Practice (targeted follow-ups based on missing concepts / weaknesses)
  const questionsToPractice = [
    `How do you design an automated failover strategy to maintain high availability when a critical dependency experiences partial outages?`,
    `Walk me through how you would optimize database read latency when query volume increases by 10x without compromising transactional ACID guarantees.`,
    `Explain the internal memory lifecycle and garbage collection behavior for high-throughput stream processing pipelines.`,
  ];

  if (missingConceptBank.length > 0) {
    questionsToPractice[0] = `Can you provide a deep-dive implementation example demonstrating ${missingConceptBank[0]} and how you would test it for production readiness?`;
  }
  if (missingConceptBank.length > 1) {
    questionsToPractice[1] = `How would you architect a solution balancing ${missingConceptBank[0]} against ${missingConceptBank[1]} under tight resource constraints?`;
  }

  const finalSummary = {
    overall_score: overallScore,
    performance_level: performanceLevel,
    dimension_scores: dimensionAverages,
    strengths: allStrengths.slice(0, 4),
    weaknesses: allWeaknesses.slice(0, 3),
    recommendations,
    questions_to_practice: questionsToPractice,
    completed_at: new Date().toISOString(),
  };

  // Update interview in database
  await query(
    `UPDATE mock_interviews
     SET status = $1, overall_score = $2, evaluation_summary = $3, completed_at = $4, updated_at = $5
     WHERE id = $6 AND student_profile_id = $7`,
    [
      'COMPLETED',
      overallScore,
      JSON.stringify(finalSummary),
      new Date().toISOString(),
      new Date().toISOString(),
      interviewId,
      profileId,
    ]
  );

  return {
    interview_id: interviewId,
    role_title: interview.role_title,
    experience_level: interview.experience_level,
    interview_type: interview.interview_type,
    total_questions: interview.total_questions,
    answered_questions: answeredCount,
    status: 'COMPLETED',
    overall_score: overallScore,
    performance_level: performanceLevel,
    dimension_scores: dimensionAverages,
    strengths: finalSummary.strengths,
    weaknesses: finalSummary.weaknesses,
    recommendations: finalSummary.recommendations,
    questions_to_practice: finalSummary.questions_to_practice,
    qa_breakdown: qaList.map(qa => ({
      question_index: qa.question_index,
      question: qa.question,
      question_type: qa.question_type,
      student_answer: qa.student_answer,
      duration_seconds: qa.duration_seconds,
      evaluation: qa.evaluation,
    })),
  };
}

/**
 * 4. Get Interview Details by ID
 */
export async function getInterviewById(userId, interviewId) {
  const profile = await getProfileId(userId);

  const interviewRes = await query(
    `SELECT * FROM mock_interviews WHERE id = $1 AND student_profile_id = $2`,
    [interviewId, profile.id]
  );

  if (interviewRes.rows.length === 0) {
    const error = new Error('Mock interview session not found');
    error.statusCode = 404;
    throw error;
  }

  const interview = interviewRes.rows[0];

  const qaRes = await query(
    `SELECT * FROM interview_qa_records WHERE mock_interview_id = $1 ORDER BY question_index ASC`,
    [interviewId]
  );

  const qaList = qaRes.rows.map(qa => ({
    ...qa,
    expected_concepts: Array.isArray(qa.expected_concepts) ? qa.expected_concepts : (typeof qa.expected_concepts === 'string' ? JSON.parse(qa.expected_concepts) : []),
    evaluation: typeof qa.evaluation === 'string' ? JSON.parse(qa.evaluation) : (qa.evaluation || {}),
  }));

  const summary = typeof interview.evaluation_summary === 'string'
    ? JSON.parse(interview.evaluation_summary)
    : (interview.evaluation_summary || {});

  return {
    id: interview.id,
    role_title: interview.role_title,
    experience_level: interview.experience_level,
    interview_type: interview.interview_type,
    total_questions: interview.total_questions,
    current_question_index: interview.current_question_index,
    status: interview.status,
    overall_score: interview.overall_score ? parseFloat(interview.overall_score) : null,
    evaluation_summary: summary,
    started_at: interview.started_at,
    completed_at: interview.completed_at,
    questions: qaList,
  };
}

/**
 * 5. Get Student's Interview History & Performance Analytics
 */
export async function getInterviewHistory(userId) {
  const profile = await getProfileId(userId);

  const res = await query(
    `SELECT * FROM mock_interviews WHERE student_profile_id = $1 ORDER BY started_at DESC`,
    [profile.id]
  );

  const interviews = res.rows.map(row => ({
    id: row.id,
    role_title: row.role_title,
    experience_level: row.experience_level,
    interview_type: row.interview_type,
    total_questions: row.total_questions,
    current_question_index: row.current_question_index,
    status: row.status,
    overall_score: row.overall_score ? parseFloat(row.overall_score) : null,
    evaluation_summary: typeof row.evaluation_summary === 'string' ? JSON.parse(row.evaluation_summary) : (row.evaluation_summary || {}),
    started_at: row.started_at,
    completed_at: row.completed_at,
  }));

  const completed = interviews.filter(i => i.status === 'COMPLETED');
  const scores = completed.map(i => i.overall_score).filter(s => typeof s === 'number' && !isNaN(s));

  const averageScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const highestScore = scores.length > 0 ? Math.max(...scores) : 0;

  // Type Breakdown
  const typeDistribution = {
    HR: 0,
    Technical: 0,
    Behavioral: 0,
    Project: 0,
    DSA: 0,
    'System Design': 0,
  };

  interviews.forEach(i => {
    if (typeDistribution[i.interview_type] !== undefined) {
      typeDistribution[i.interview_type]++;
    }
  });

  // Calculate Average Across Dimensions
  const dimensionTotals = {};
  RUBRIC_DIMENSIONS.forEach(d => { dimensionTotals[d] = 0; });
  let dimCount = 0;

  completed.forEach(i => {
    const dimScores = i.evaluation_summary?.dimension_scores;
    if (dimScores) {
      dimCount++;
      RUBRIC_DIMENSIONS.forEach(d => {
        if (dimScores[d]) dimensionTotals[d] += dimScores[d];
      });
    }
  });

  const dimensionAverages = {};
  RUBRIC_DIMENSIONS.forEach(d => {
    dimensionAverages[d] = dimCount > 0 ? Math.round(dimensionTotals[d] / dimCount) : 0;
  });

  return {
    interviews,
    analytics: {
      total_interviews: interviews.length,
      completed_interviews: completed.length,
      in_progress_interviews: interviews.filter(i => i.status === 'IN_PROGRESS').length,
      average_score: averageScore,
      highest_score: highestScore,
      type_distribution: typeDistribution,
      dimension_averages: dimensionAverages,
    },
  };
}

/**
 * 6. Delete Interview Session
 */
export async function deleteInterview(userId, interviewId) {
  const profile = await getProfileId(userId);

  const res = await query(
    `DELETE FROM mock_interviews WHERE id = $1 AND student_profile_id = $2 RETURNING id`,
    [interviewId, profile.id]
  );

  if (res.rowCount === 0 && (!res.rows || res.rows.length === 0)) {
    const error = new Error('Interview not found or unauthorized to delete');
    error.statusCode = 404;
    throw error;
  }

  return { success: true, message: 'Interview session deleted successfully' };
}

/**
 * 7. Review Technical Interview Code Snippet via Gemini (with deterministic fallback)
 */
export async function reviewInterviewCode(userId, interviewId, { question = '', code = '', language = 'JavaScript' }) {
  const profile = await getProfileId(userId);
  const res = await query(
    `SELECT id, role_title, interview_type FROM mock_interviews WHERE id = $1 AND student_profile_id = $2`,
    [interviewId, profile.id]
  );
  if (!res.rows || res.rows.length === 0) {
    const error = new Error('Interview session not found');
    error.statusCode = 404;
    throw error;
  }

  const trimmedCode = String(code || '').trim();
  if (trimmedCode.length < 10) {
    const error = new Error('Please write at least 10 characters of code before requesting a review.');
    error.statusCode = 400;
    throw error;
  }

  const interview = res.rows[0];
  let review = null;
  let engine = 'deterministic';

  if (isGeminiConfigured()) {
    const aiReview = await generateGeminiJson({
      systemPrompt:
        'You are a senior software engineering interviewer reviewing candidate scratchpad code. Return JSON with keys: score (integer 0-100), time_complexity (e.g. "O(n)"), space_complexity (e.g. "O(1)"), summary (2 sentences), strengths (array of 2 short strings), improvements (array of 2-3 concrete engineering tips).',
      userPrompt: JSON.stringify({
        role: interview.role_title,
        language,
        question: String(question).slice(0, 600),
        code: trimmedCode.slice(0, 4000),
      }),
      maxOutputTokens: 700,
    });

    if (aiReview && typeof aiReview.summary === 'string' && aiReview.summary.trim()) {
      review = {
        score: Math.max(0, Math.min(100, Number(aiReview.score) || 75)),
        time_complexity: String(aiReview.time_complexity || 'Analyze loop depth'),
        space_complexity: String(aiReview.space_complexity || 'Analyze auxiliary memory'),
        summary: aiReview.summary.trim(),
        strengths: Array.isArray(aiReview.strengths) ? aiReview.strengths.slice(0, 3) : [],
        improvements: Array.isArray(aiReview.improvements) ? aiReview.improvements.slice(0, 3) : [],
      };
      engine = 'gemini';
    }
  }

  if (!review) {
    const lines = trimmedCode.split('\n').filter((l) => l.trim()).length;
    const hasNestedLoop = /\b(for|while)\b[\s\S]*\b(for|while)\b/i.test(trimmedCode);
    const hasCommentsOrGuard = /\/\/|#|if\s*\(|return\s/i.test(trimmedCode);

    review = {
      score: Math.min(92, 68 + (lines >= 6 ? 8 : 3) + (hasCommentsOrGuard ? 8 : 0)),
      time_complexity: hasNestedLoop ? 'O(n²) — nested iteration detected' : 'O(n) — single-pass / linear structure',
      space_complexity: /\b(new Map|new Set|dict\(|set\(|malloc|Array\()\b/i.test(trimmedCode)
        ? 'O(n) auxiliary structure'
        : 'O(1) – O(n) depending on call stack/input',
      summary: `Structured ${language} draft (${lines} non-empty lines). Discuss edge-case inputs and time/space trade-offs explicitly as you walk through it.`,
      strengths: [
        `Readable ${language} structure suitable for whiteboard walkthrough.`,
        hasCommentsOrGuard ? 'Includes control-flow guards or inline clarity.' : 'Concise core implementation.',
      ],
      improvements: [
        'Explicitly validate empty, null, or boundary inputs at the start of the function.',
        hasNestedLoop ? 'Mention whether a hash map / two-pointer index can reduce nested iteration.' : 'Walk through a dry-run test case step-by-step during your answer.',
      ],
    };
  }

  return {
    ...review,
    language,
    engine,
  };
}
