import crypto from 'crypto';
import { query } from '../config/db.js';
import { logger } from '../utils/logger.js';
import {
  ASSESSMENT_QUESTIONS,
  resolveCanonicalSkill,
} from '../config/assessmentQuestions.js';
import { SEED_SKILLS } from '../config/seedData.js';

const TARGET_SKILLS = [
  'Python',
  'SQL',
  'JavaScript',
  'TypeScript',
  'Java',
  'React',
  'Node.js',
  'Machine Learning',
  'Statistics',
  'DBMS',
  'DSA',
  'Git',
  'Docker',
  'AWS',
  'System Design & Architecture',
];

const TARGET_QUESTIONS_PER_ASSESSMENT = 25;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const isValidUuid = (val) => typeof val === 'string' && UUID_REGEX.test(val);

function findQuestionByAnswer(answerRow) {
  if (answerRow?.question_id) {
    const byId = ASSESSMENT_QUESTIONS.find((q) => q.id === answerRow.question_id);
    if (byId) return byId;
  }
  if (answerRow?.question_text) {
    return ASSESSMENT_QUESTIONS.find((q) => q.question_text === answerRow.question_text) || null;
  }
  return null;
}

function isAnswerForQuestion(answerRow, question) {
  if (!answerRow || !question) return false;
  if (answerRow.question_id && answerRow.question_id === question.id) return true;
  return Boolean(answerRow.question_text && answerRow.question_text === question.question_text);
}

async function resolveDbSkillId(skillName, candidateId = null) {
  const skillsRes = await query('SELECT id, name FROM skills');
  const rows = skillsRes.rows || [];

  if (isValidUuid(candidateId)) {
    const byId = rows.find((r) => r.id === candidateId);
    if (byId) return byId.id;
  }

  const byName = rows.find((r) => (r.name || '').toLowerCase() === String(skillName).toLowerCase());
  if (byName) return byName.id;

  const seed = SEED_SKILLS.find((s) => (s.name || '').toLowerCase() === String(skillName).toLowerCase());
  try {
    const inserted = await query(
      'INSERT INTO skills (name, category, description) VALUES ($1, $2, $3) RETURNING id',
      [
        seed?.name || skillName,
        seed?.category || 'Core Competency',
        seed?.description || `Canonical skill competency for ${skillName}`,
      ]
    );
    return inserted.rows?.[0]?.id || null;
  } catch {
    const retryRes = await query('SELECT id, name FROM skills');
    const found = (retryRes.rows || []).find(
      (r) => (r.name || '').toLowerCase() === String(skillName).toLowerCase()
    );
    return found?.id || null;
  }
}

const PROFICIENCY_BOOST = {
  Expert: 10,
  Advanced: 8,
  Intermediate: 5,
  Beginner: 3,
};

/**
 * Ensures a student profile record exists for the authenticated user,
 * recovering gracefully after fallback-store restarts.
 */
async function ensureStudentProfile(userId) {
  const profileRes = await query(
    'SELECT id, career_readiness_score FROM student_profiles WHERE user_id = $1',
    [userId]
  );
  if (profileRes.rows.length > 0) {
    return profileRes.rows[0];
  }

  const inserted = await query(
    `INSERT INTO student_profiles (user_id, full_name, education_level)
     VALUES ($1, $2, $3)
     RETURNING id, career_readiness_score`,
    [userId, 'Student Candidate', null]
  );
  return inserted.rows[0];
}

function pickRandomQuestion(candidates) {
  if (!candidates || candidates.length === 0) return null;
  const idx = Math.floor(Math.random() * candidates.length);
  return candidates[idx];
}

/**
 * Normalizes and compares answers
 */
function evaluateUserAnswer(questionType, userAnswer, correctAnswer) {
  if (userAnswer === undefined || userAnswer === null) return false;

  if (questionType === 'MULTIPLE_CHOICE') {
    if (!Array.isArray(userAnswer) || !Array.isArray(correctAnswer)) return false;
    if (userAnswer.length !== correctAnswer.length) return false;
    const sortedUser = [...userAnswer].map(s => String(s).trim().toLowerCase()).sort();
    const sortedCorrect = [...correctAnswer].map(s => String(s).trim().toLowerCase()).sort();
    return sortedUser.every((val, idx) => val === sortedCorrect[idx]);
  }

  // Single-value answers (MCQ, OUTPUT_PREDICTION, CODING, SCENARIO)
  const normUser = String(userAnswer).trim().toLowerCase();
  const normCorrect = String(correctAnswer).trim().toLowerCase();
  return normUser === normCorrect;
}

/**
 * Strips answers and explanations before sending to client
 */
function sanitizeQuestionForClient(q) {
  return {
    id: q.id,
    skill_name: q.skill_name,
    question_type: q.question_type,
    difficulty: q.difficulty,
    question_text: q.question_text,
    code_snippet: q.code_snippet || '',
    options: q.options || [],
    points: q.points || 10,
  };
}

/**
 * 1. Get available skill assessments with student status
 */
export async function getAvailableAssessments(userId) {
  const studentProfile = await ensureStudentProfile(userId);
  const studentProfileId = studentProfile.id;

  // Retrieve current student skills
  const studentSkillsRes = await query(
    `SELECT ss.skill_id, ss.proficiency_level, ss.verified, s.name as skill_name
     FROM student_skills ss
     JOIN skills s ON ss.skill_id = s.id
     WHERE ss.student_profile_id = $1`,
    [studentProfileId]
  );
  const studentSkillMap = new Map();
  for (const row of studentSkillsRes.rows || []) {
    const rawName = row.skill_name || row.name;
    if (rawName) {
      studentSkillMap.set(String(rawName).toLowerCase(), row);
    }
  }

  // Retrieve past assessment attempts
  const pastAttemptsRes = await query(
    `SELECT * FROM skill_assessments 
     WHERE student_profile_id = $1 
     ORDER BY created_at DESC`,
    [studentProfileId]
  );
  const pastAttempts = pastAttemptsRes.rows || [];

  const catalog = TARGET_SKILLS.map((skillName) => {
    const canonical = resolveCanonicalSkill(skillName) || skillName;
    const seed = SEED_SKILLS.find(
      s => (s.name || '').toLowerCase() === canonical.toLowerCase() ||
           (s.name || '').toLowerCase() === skillName.toLowerCase()
    );

    const studentSkill = studentSkillMap.get(canonical.toLowerCase()) ||
                         studentSkillMap.get(skillName.toLowerCase());

    const attemptsForSkill = pastAttempts.filter(
      a => (a.skill_name || '').toLowerCase() === canonical.toLowerCase() ||
           (a.skill_name || '').toLowerCase() === skillName.toLowerCase()
    );

    const latestAttempt = attemptsForSkill[0] || null;
    const isCompleted = latestAttempt && latestAttempt.status === 'COMPLETED' && latestAttempt.passed;

    return {
      skill_id: seed ? seed.id : null,
      skill_name: canonical,
      category: seed ? seed.category : 'Core Competency',
      description: seed ? seed.description : `Assess your ${canonical} domain expertise.`,
      current_proficiency: studentSkill
        ? (studentSkill.proficiency_level || studentSkill.proficiencyLevel || 'Intermediate')
        : 'Not Assessed',
      is_verified: studentSkill ? Boolean(studentSkill.verified) : false,
      total_questions: TARGET_QUESTIONS_PER_ASSESSMENT,
      latest_score: latestAttempt ? Math.round(latestAttempt.score_percentage) : null,
      total_attempts: attemptsForSkill.length,
      status: isCompleted ? 'VERIFIED' : latestAttempt ? 'RETAKE_AVAILABLE' : 'READY',
    };
  });

  return {
    assessments: catalog,
    total_available: catalog.length,
    verified_count: catalog.filter(c => c.is_verified).length,
  };
}

/**
 * 2. Start an assessment session
 */
export async function startAssessment(userId, { skill_id, skill_name, initial_difficulty = 'Medium' }) {
  const studentProfile = await ensureStudentProfile(userId);
  const studentProfileId = studentProfile.id;

  // Resolve skill name and skill id
  let resolvedName = skill_name;
  let resolvedId = skill_id;

  if (resolvedId && !resolvedName) {
    if (isValidUuid(resolvedId)) {
      const skillRes = await query('SELECT id, name FROM skills WHERE id = $1', [resolvedId]);
      if (skillRes.rows.length > 0) {
        resolvedName = skillRes.rows[0].name;
      }
    }
    if (!resolvedName) {
      const seedById = SEED_SKILLS.find((s) => s.id === resolvedId);
      resolvedName = seedById ? seedById.name : resolveCanonicalSkill(resolvedId);
    }
  }

  const canonicalName = resolveCanonicalSkill(resolvedName) || resolvedName;
  if (!canonicalName) {
    throw new Error('Skill name or ID must be specified');
  }

  // Ensure skill exists in database skills table so FK constraints never fail
  resolvedId = await resolveDbSkillId(canonicalName, resolvedId);

  // Pick candidate questions for this skill
  const skillQuestions = ASSESSMENT_QUESTIONS.filter(
    q => q.skill_name.toLowerCase() === canonicalName.toLowerCase()
  );

  if (skillQuestions.length === 0) {
    throw new Error(`Assessment questions not available for skill "${canonicalName}"`);
  }

  // Initial difficulty defaults to Medium (or Easy)
  const validDiffs = ['Easy', 'Medium', 'Hard'];
  const startDiff = validDiffs.includes(initial_difficulty) ? initial_difficulty : 'Medium';

  const matchingDiffQuestions = skillQuestions.filter(q => q.difficulty === startDiff);
  let firstQuestion = pickRandomQuestion(matchingDiffQuestions);
  if (!firstQuestion) {
    firstQuestion = pickRandomQuestion(skillQuestions.filter(q => q.difficulty === 'Easy')) || skillQuestions[0];
  }

  const assessmentId = crypto.randomUUID();
  const progression = [firstQuestion.difficulty];

  await query(
    `INSERT INTO skill_assessments 
     (id, student_profile_id, skill_id, skill_name, status, current_difficulty, score_percentage, total_questions, correct_answers, passed, proficiency_awarded, time_taken_seconds, difficulty_progression)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
    [
      assessmentId,
      studentProfileId,
      resolvedId || null,
      canonicalName,
      'IN_PROGRESS',
      firstQuestion.difficulty,
      0,
      0,
      0,
      false,
      null,
      0,
      JSON.stringify(progression),
    ]
  );

  logger.info('Skill assessment started', {
    assessmentId,
    studentProfileId,
    skillName: canonicalName,
    initialDifficulty: firstQuestion.difficulty,
  });

  return {
    assessment_id: assessmentId,
    skill_id: resolvedId,
    skill_name: canonicalName,
    question_number: 1,
    total_target_questions: TARGET_QUESTIONS_PER_ASSESSMENT,
    current_difficulty: firstQuestion.difficulty,
    question: sanitizeQuestionForClient(firstQuestion),
  };
}

/**
 * 3. Submit and evaluate an answer
 */
export async function submitAnswer(userId, { assessment_id, question_id, user_answer, time_spent_seconds = 0 }) {
  if (!isValidUuid(assessment_id)) {
    throw new Error('Assessment session not found');
  }
  const studentProfile = await ensureStudentProfile(userId);
  const studentProfileId = studentProfile.id;

  const assessmentRes = await query(
    'SELECT * FROM skill_assessments WHERE id = $1',
    [assessment_id]
  );
  if (assessmentRes.rows.length === 0) throw new Error('Assessment session not found');
  const assessment = assessmentRes.rows[0];

  if (assessment.student_profile_id !== studentProfileId) {
    throw new Error('Unauthorized access to this assessment session');
  }

  if (assessment.status !== 'IN_PROGRESS') {
    throw new Error('Assessment session is already completed or inactive');
  }

  // Find question definition and ensure it belongs to this skill
  const question = ASSESSMENT_QUESTIONS.find(q => q.id === question_id);
  if (!question) throw new Error('Question not found');
  if (question.skill_name.toLowerCase() !== assessment.skill_name.toLowerCase()) {
    throw new Error('Question does not belong to this assessment skill');
  }

  // Prevent duplicate submission for the same question in this session
  const existingAnswersRes = await query(
    'SELECT * FROM assessment_answers WHERE assessment_id = $1',
    [assessment_id]
  );
  const duplicate = existingAnswersRes.rows.find((a) => isAnswerForQuestion(a, question));
  if (duplicate) {
    return {
      is_correct: Boolean(duplicate.is_correct),
      points_earned: duplicate.points_earned || 0,
      correct_answer: question.correct_answer,
      explanation: question.explanation,
      already_submitted: true,
    };
  }

  const isCorrect = evaluateUserAnswer(question.question_type, user_answer, question.correct_answer);
  const pointsEarned = isCorrect ? (question.points || 10) : 0;
  const dbQuestionId = isValidUuid(question_id) ? question_id : null;

  // Insert answer record (static curated question IDs like "sql-016" map to NULL for UUID FK safety)
  await query(
    `INSERT INTO assessment_answers
     (assessment_id, question_id, question_text, question_type, difficulty, user_answer, correct_answer, is_correct, points_earned, time_spent_seconds, explanation)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [
      assessment_id,
      dbQuestionId,
      question.question_text,
      question.question_type,
      question.difficulty,
      JSON.stringify(user_answer),
      JSON.stringify(question.correct_answer),
      isCorrect,
      pointsEarned,
      Math.max(1, parseInt(time_spent_seconds, 10) || 0),
      question.explanation || '',
    ]
  );

  return {
    is_correct: isCorrect,
    points_earned: pointsEarned,
    correct_answer: question.correct_answer,
    explanation: question.explanation,
  };
}

/**
 * 4. Get next adaptive question based on performance trajectory
 */
export async function getNextAdaptiveQuestion(userId, { assessment_id }) {
  if (!isValidUuid(assessment_id)) {
    throw new Error('Assessment session not found');
  }
  const studentProfile = await ensureStudentProfile(userId);
  const studentProfileId = studentProfile.id;

  const assessmentRes = await query(
    'SELECT * FROM skill_assessments WHERE id = $1',
    [assessment_id]
  );
  if (assessmentRes.rows.length === 0) throw new Error('Assessment session not found');
  const assessment = assessmentRes.rows[0];

  if (assessment.student_profile_id !== studentProfileId) {
    throw new Error('Unauthorized access to assessment');
  }

  // Get submitted answers so far
  const answersRes = await query(
    'SELECT * FROM assessment_answers WHERE assessment_id = $1 ORDER BY created_at ASC',
    [assessment_id]
  );
  const answers = answersRes.rows;

  if (answers.length >= TARGET_QUESTIONS_PER_ASSESSMENT) {
    return {
      complete: true,
      message: 'All questions completed. Proceed to view final score.',
    };
  }

  const lastAnswer = answers[answers.length - 1];

  // ADAPTIVE ENGINE LOGIC:
  // If last answer was correct: Easy -> Medium -> Hard
  // If last answer was incorrect: Hard -> Medium -> Easy
  let nextDifficulty = assessment.current_difficulty || 'Medium';

  if (lastAnswer) {
    if (lastAnswer.is_correct) {
      if (nextDifficulty === 'Easy') nextDifficulty = 'Medium';
      else if (nextDifficulty === 'Medium') nextDifficulty = 'Hard';
    } else {
      if (nextDifficulty === 'Hard') nextDifficulty = 'Medium';
      else if (nextDifficulty === 'Medium') nextDifficulty = 'Easy';
    }
  }

  // Find unasked candidate questions for this skill (matches both UUID question_id and unique question_text)
  const skillQuestions = ASSESSMENT_QUESTIONS.filter(
    q => q.skill_name.toLowerCase() === assessment.skill_name.toLowerCase() &&
         !answers.some((a) => isAnswerForQuestion(a, q))
  );

  if (skillQuestions.length === 0) {
    return {
      complete: true,
      message: 'No further questions available for this skill. Assessment complete.',
    };
  }

  // Prefer matching difficulty, then nearest adjacent difficulty
  const fallbackOrder = {
    Hard: ['Hard', 'Medium', 'Easy'],
    Medium: ['Medium', 'Easy', 'Hard'],
    Easy: ['Easy', 'Medium', 'Hard'],
  };
  const order = fallbackOrder[nextDifficulty] || ['Medium', 'Easy', 'Hard'];
  let nextQ = null;
  for (const diff of order) {
    const pool = skillQuestions.filter(q => q.difficulty === diff);
    if (pool.length > 0) {
      nextQ = pickRandomQuestion(pool);
      nextDifficulty = nextQ.difficulty;
      break;
    }
  }

  // Update assessment progression
  let progression = [];
  try {
    progression = typeof assessment.difficulty_progression === 'string'
      ? JSON.parse(assessment.difficulty_progression)
      : (assessment.difficulty_progression || []);
  } catch {
    progression = [];
  }
  progression.push(nextDifficulty);

  const totalQuestions = answers.length;
  const correctCount = answers.filter(a => a.is_correct).length;
  const totalTime = answers.reduce((acc, a) => acc + (a.time_spent_seconds || 0), 0);

  await query(
    `UPDATE skill_assessments 
     SET current_difficulty = $1, difficulty_progression = $2, total_questions = $3, correct_answers = $4, time_taken_seconds = $5, updated_at = CURRENT_TIMESTAMP
     WHERE id = $6`,
    [nextDifficulty, JSON.stringify(progression), totalQuestions, correctCount, totalTime, assessment_id]
  );

  return {
    complete: false,
    question_number: answers.length + 1,
    total_target_questions: TARGET_QUESTIONS_PER_ASSESSMENT,
    current_difficulty: nextDifficulty,
    question: sanitizeQuestionForClient(nextQ),
  };
}

/**
 * 5. Complete assessment session, calculate score and award verified proficiency
 */
export async function completeAssessment(userId, { assessment_id, time_taken_seconds = 0 }) {
  if (!isValidUuid(assessment_id)) {
    throw new Error('Assessment session not found');
  }
  const studentProfile = await ensureStudentProfile(userId);
  const studentProfileId = studentProfile.id;

  const assessmentRes = await query(
    'SELECT * FROM skill_assessments WHERE id = $1',
    [assessment_id]
  );
  if (assessmentRes.rows.length === 0) throw new Error('Assessment session not found');
  const assessment = assessmentRes.rows[0];

  if (assessment.student_profile_id !== studentProfileId) {
    throw new Error('Unauthorized access to assessment');
  }

  // Fetch all recorded answers
  const answersRes = await query(
    'SELECT * FROM assessment_answers WHERE assessment_id = $1',
    [assessment_id]
  );
  const answers = answersRes.rows;

  const totalQuestions = answers.length;
  if (totalQuestions === 0) {
    throw new Error('No questions have been answered in this assessment');
  }

  let progression = [];
  try {
    progression = typeof assessment.difficulty_progression === 'string'
      ? JSON.parse(assessment.difficulty_progression)
      : (assessment.difficulty_progression || []);
  } catch {
    progression = [];
  }

  const correctAnswers = answers.filter(a => a.is_correct).length;

  // Idempotent return if assessment was already completed (prevents readiness boost farming)
  if (assessment.status === 'COMPLETED') {
    const scorePct = Math.round(assessment.score_percentage || 0);
    return {
      assessment_id,
      skill_name: assessment.skill_name,
      score: scorePct,
      score_percentage: scorePct,
      total_questions: totalQuestions,
      correct_answers: correctAnswers,
      passed: Boolean(assessment.passed),
      proficiency_awarded: assessment.proficiency_awarded || 'Beginner',
      awarded_proficiency: assessment.proficiency_awarded || 'Beginner',
      time_taken_seconds: assessment.time_taken_seconds || 0,
      difficulty_progression: progression,
      career_readiness_boost: 0,
      updated_career_readiness: parseFloat(studentProfile.career_readiness_score || 0),
    };
  }

  const totalPoints = answers.reduce((sum, a) => {
    const q = findQuestionByAnswer(a);
    return sum + (q ? q.points : 10);
  }, 0);
  const earnedPoints = answers.reduce((sum, a) => sum + (a.points_earned || 0), 0);

  const scorePercentage = totalPoints > 0
    ? Math.round((earnedPoints / totalPoints) * 100)
    : Math.round((correctAnswers / totalQuestions) * 100);

  const passed = scorePercentage >= 60;

  // Determine Proficiency level based on performance & difficulty reached
  const hasHardCorrect = answers.some(a => a.is_correct && a.difficulty === 'Hard');
  const hasMedCorrect = answers.some(a => a.is_correct && a.difficulty === 'Medium');

  let awardedProficiency = 'Beginner';
  if (scorePercentage >= 85 && hasHardCorrect) {
    awardedProficiency = 'Expert';
  } else if (scorePercentage >= 70 && (hasHardCorrect || hasMedCorrect)) {
    awardedProficiency = 'Advanced';
  } else if (scorePercentage >= 50) {
    awardedProficiency = 'Intermediate';
  } else {
    awardedProficiency = 'Beginner';
  }

  const summedAnswerTime = answers.reduce((sum, a) => sum + (parseInt(a.time_spent_seconds, 10) || 0), 0);
  const totalTimeTaken = summedAnswerTime > 0 ? summedAnswerTime : (parseInt(time_taken_seconds, 10) || 0);

  // Check prior best boost for this skill before saving COMPLETED
  const priorHistoryRes = await query(
    `SELECT * FROM skill_assessments WHERE student_profile_id = $1 ORDER BY created_at DESC`,
    [studentProfileId]
  );
  const priorBestBoost = priorHistoryRes.rows
    .filter(a => a.id !== assessment_id && a.status === 'COMPLETED' && a.passed && a.skill_name.toLowerCase() === assessment.skill_name.toLowerCase())
    .reduce((max, a) => Math.max(max, PROFICIENCY_BOOST[a.proficiency_awarded] || 0), 0);

  // Update skill_assessments record with final totals (including final question)
  await query(
    `UPDATE skill_assessments 
     SET status = $1, score_percentage = $2, passed = $3, proficiency_awarded = $4, time_taken_seconds = $5, total_questions = $6, correct_answers = $7, updated_at = CURRENT_TIMESTAMP
     WHERE id = $8`,
    ['COMPLETED', scorePercentage, passed, awardedProficiency, totalTimeTaken, totalQuestions, correctAnswers, assessment_id]
  );

  // Synchronize student skill profile with verified proficiency
  const resolvedSkillId = await resolveDbSkillId(assessment.skill_name, assessment.skill_id);

  if (resolvedSkillId && passed) {
    await query(
      `INSERT INTO student_skills (student_profile_id, skill_id, proficiency_level, verified)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (student_profile_id, skill_id)
       DO UPDATE SET proficiency_level = $3, verified = $4, updated_at = CURRENT_TIMESTAMP`,
      [studentProfileId, resolvedSkillId, awardedProficiency, true]
    );
  }

  // Update career readiness score (award delta boost over any previous verified level for this skill)
  const currentReadiness = parseFloat(studentProfile.career_readiness_score || 0);
  const targetBoost = passed ? (PROFICIENCY_BOOST[awardedProficiency] || 3) : 0;
  const boost = Math.max(0, targetBoost - priorBestBoost);
  const newReadiness = Math.min(100, Math.round(currentReadiness + boost));

  if (boost > 0 && newReadiness > currentReadiness) {
    await query(
      'UPDATE student_profiles SET career_readiness_score = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [newReadiness, studentProfileId]
    );
  }

  return {
    assessment_id,
    skill_name: assessment.skill_name,
    score: scorePercentage,
    score_percentage: scorePercentage,
    total_questions: totalQuestions,
    correct_answers: correctAnswers,
    passed,
    proficiency_awarded: awardedProficiency,
    awarded_proficiency: awardedProficiency,
    time_taken_seconds: totalTimeTaken,
    difficulty_progression: progression,
    career_readiness_boost: boost,
    updated_career_readiness: newReadiness,
  };
}

/**
 * 6. Get student's assessment attempt history
 */
export async function getAssessmentHistory(userId) {
  const studentProfile = await ensureStudentProfile(userId);
  const studentProfileId = studentProfile.id;

  const historyRes = await query(
    `SELECT * FROM skill_assessments 
     WHERE student_profile_id = $1 
     ORDER BY created_at DESC`,
    [studentProfileId]
  );

  return historyRes.rows.map(item => ({
    id: item.id,
    skill_name: item.skill_name,
    status: item.status,
    score_percentage: Math.round(item.score_percentage || 0),
    total_questions: item.total_questions || 0,
    correct_answers: item.correct_answers || 0,
    passed: Boolean(item.passed),
    proficiency_awarded: item.proficiency_awarded,
    time_taken_seconds: item.time_taken_seconds || 0,
    difficulty_progression: item.difficulty_progression || [],
    created_at: item.created_at,
  }));
}

/**
 * 7. Get full assessment details with question answers
 */
export async function getAssessmentById(userId, assessmentId) {
  if (!isValidUuid(assessmentId)) {
    throw new Error('Assessment not found');
  }
  const studentProfile = await ensureStudentProfile(userId);
  const studentProfileId = studentProfile.id;

  const assessmentRes = await query(
    'SELECT * FROM skill_assessments WHERE id = $1',
    [assessmentId]
  );
  if (assessmentRes.rows.length === 0) throw new Error('Assessment not found');
  const assessment = assessmentRes.rows[0];

  if (assessment.student_profile_id !== studentProfileId) {
    throw new Error('Unauthorized access');
  }

  const answersRes = await query(
    'SELECT * FROM assessment_answers WHERE assessment_id = $1 ORDER BY created_at ASC',
    [assessmentId]
  );

  const answers = (answersRes.rows || []).map((a) => ({
    ...a,
    question_id: a.question_id || findQuestionByAnswer(a)?.id || null,
  }));

  return {
    ...assessment,
    answers,
  };
}
