import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/response.js';

// Mock Question Bank (In a real app, this would be fetched from DB or generated via AI)
const questionBank = {
  'Python': [
    { id: 'p1', difficulty: 'Easy', type: 'MCQ', text: 'Which keyword is used to define a function in Python?', options: ['func', 'def', 'function', 'define'], correct: 'def', explanation: 'def is used in Python to define a function.' },
    { id: 'p2', difficulty: 'Easy', type: 'MCQ', text: 'What is the output of print(2 ** 3)?', options: ['5', '6', '8', '9'], correct: '8', explanation: '** is the exponentiation operator.' },
    { id: 'p3', difficulty: 'Medium', type: 'MCQ', text: 'What does the map() function do?', options: ['Applies a function to all items in an iterable', 'Maps keys to values', 'Finds an item in a list', 'Reduces a list to a single value'], correct: 'Applies a function to all items in an iterable', explanation: 'map() applies a given function to each item of an iterable.' },
    { id: 'p4', difficulty: 'Medium', type: 'Output', text: 'Output of: len(set([1,2,2,3]))?', options: ['4', '3', '2', '1'], correct: '3', explanation: 'Sets contain unique elements: {1, 2, 3}.' },
    { id: 'p5', difficulty: 'Hard', type: 'Scenario', text: 'Which is faster for membership testing (checking if item in X)?', options: ['List', 'Tuple', 'Set', 'String'], correct: 'Set', explanation: 'Set lookups are O(1) on average.' },
    { id: 'p6', difficulty: 'Hard', type: 'Code', text: 'What decorator is used to make a method a class method?', options: ['@staticmethod', '@classmethod', '@class', '@method'], correct: '@classmethod', explanation: '@classmethod passes the class as the first implicit argument.' }
  ],
  'SQL': [
    { id: 's1', difficulty: 'Easy', type: 'MCQ', text: 'Which statement is used to extract data from a database?', options: ['GET', 'OPEN', 'EXTRACT', 'SELECT'], correct: 'SELECT' },
    { id: 's2', difficulty: 'Medium', type: 'MCQ', text: 'Which operator is used to search for a specified pattern in a column?', options: ['LIKE', 'GET', 'MATCH', 'PATTERN'], correct: 'LIKE' },
    { id: 's3', difficulty: 'Hard', type: 'Scenario', text: 'Which JOIN returns all rows from both tables, joining records from the left and right side where available?', options: ['INNER JOIN', 'LEFT JOIN', 'FULL OUTER JOIN', 'CROSS JOIN'], correct: 'FULL OUTER JOIN' }
  ]
};

// Fallback questions for unknown skills
const getFallbackQuestions = (skillName) => [
  { id: 'f1', difficulty: 'Easy', type: 'MCQ', text: `What is a fundamental concept of ${skillName}?`, options: ['Concept A', 'Concept B', 'Concept C', 'Concept D'], correct: 'Concept A' },
  { id: 'f2', difficulty: 'Medium', type: 'MCQ', text: `How do you implement X in ${skillName}?`, options: ['Method X', 'Method Y', 'Method Z', 'Method W'], correct: 'Method X' },
  { id: 'f3', difficulty: 'Hard', type: 'Scenario', text: `Optimize the following ${skillName} scenario...`, options: ['Approach 1', 'Approach 2', 'Approach 3', 'Approach 4'], correct: 'Approach 1' }
];

export const getAvailableAssessments = async (req, res, next) => {
  try {
    const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [req.user.id]);
    if (profileRes.rows.length === 0) return sendError(res, 'Profile not found', 'NOT_FOUND', 404);
    
    // Suggest assessments for skills they want or need (missing target skills)
    const skillsRes = await query(`SELECT id, name FROM skills LIMIT 20`);
    
    // We just return a list of available skills to test
    sendSuccess(res, 'Available assessments', skillsRes.rows);
  } catch (error) {
    next(error);
  }
};

export const startAssessment = async (req, res, next) => {
  try {
    const { skill_id } = req.body;
    const skillRes = await query('SELECT name FROM skills WHERE id = $1', [skill_id]);
    if (skillRes.rows.length === 0) return sendError(res, 'Skill not found', 'NOT_FOUND', 404);
    
    const skillName = skillRes.rows[0].name;
    const bank = questionBank[skillName] || getFallbackQuestions(skillName);
    
    // Initial question is Easy
    const firstQ = bank.find(q => q.difficulty === 'Easy') || bank[0];
    
    // We return a session token or simply start stateless
    // For adaptive, frontend can submit answers and get the next question.
    // To keep it secure, backend should track session, but for this phase we can manage it via a single endpoint 
    // that accepts [history] and returns next_question.
    
    sendSuccess(res, 'Assessment started', {
      skill_id,
      skill_name: skillName,
      first_question: { id: firstQ.id, text: firstQ.text, type: firstQ.type, options: firstQ.options, difficulty: firstQ.difficulty }
    });
  } catch (error) {
    next(error);
  }
};

export const getNextQuestion = async (req, res, next) => {
  try {
    const { skill_name, history } = req.body; 
    // history: [{ id, answer, correct, difficulty }]
    
    const bank = questionBank[skill_name] || getFallbackQuestions(skill_name);
    
    if (history.length >= 5) {
      return sendSuccess(res, 'Assessment complete', { complete: true });
    }

    const lastQ = history[history.length - 1];
    let nextDifficulty = lastQ.difficulty;

    if (lastQ.correct) {
      if (lastQ.difficulty === 'Easy') nextDifficulty = 'Medium';
      else if (lastQ.difficulty === 'Medium') nextDifficulty = 'Hard';
    } else {
      if (lastQ.difficulty === 'Hard') nextDifficulty = 'Medium';
      else if (lastQ.difficulty === 'Medium') nextDifficulty = 'Easy';
    }

    const askedIds = new Set(history.map(h => h.id));
    let candidates = bank.filter(q => q.difficulty === nextDifficulty && !askedIds.has(q.id));
    
    if (candidates.length === 0) {
      candidates = bank.filter(q => !askedIds.has(q.id));
    }
    
    if (candidates.length === 0) {
      return sendSuccess(res, 'Assessment complete', { complete: true });
    }
    
    const nextQ = candidates[0];
    sendSuccess(res, 'Next question', {
      complete: false,
      question: { id: nextQ.id, text: nextQ.text, type: nextQ.type, options: nextQ.options, difficulty: nextQ.difficulty }
    });
  } catch (error) {
    next(error);
  }
};

export const submitAnswer = async (req, res, next) => {
  try {
    const { skill_name, question_id, answer } = req.body;
    const bank = questionBank[skill_name] || getFallbackQuestions(skill_name);
    
    const q = bank.find(q => q.id === question_id);
    if (!q) return sendError(res, 'Question not found', 'NOT_FOUND', 404);
    
    const correct = q.correct === answer;
    sendSuccess(res, 'Answer evaluated', { correct, explanation: q.explanation, correct_answer: q.correct });
  } catch (error) {
    next(error);
  }
};

export const completeAssessment = async (req, res, next) => {
  try {
    const { skill_id, history, time_taken_seconds } = req.body;
    const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [req.user.id]);
    if (profileRes.rows.length === 0) return sendError(res, 'Profile not found', 'NOT_FOUND', 404);
    const profileId = profileRes.rows[0].id;
    
    const total = history.length;
    const score = history.filter(h => h.correct).length;
    const scorePercentage = total === 0 ? 0 : Math.round((score / total) * 100);
    const passed = scorePercentage >= 60;
    
    // Calculate Proficiency based on highest difficulty answered correctly
    let proficiency = 'Beginner';
    if (passed) {
      const hardCorrect = history.some(h => h.correct && h.difficulty === 'Hard');
      const medCorrect = history.some(h => h.correct && h.difficulty === 'Medium');
      if (hardCorrect) proficiency = 'Advanced';
      else if (medCorrect) proficiency = 'Intermediate';
    }

    // Save attempt
    // In a real app we'd create assessments and questions first, but here we just store the attempt loosely.
    const attemptRes = await query(
      `INSERT INTO assessment_attempts 
       (student_profile_id, assessment_id, score, total_questions, passed, awarded_proficiency, answers, time_taken_seconds) 
       VALUES ($1, (SELECT id FROM assessments LIMIT 1), $2, $3, $4, $5, $6, $7) RETURNING id`,
      [profileId, scorePercentage, total, passed, proficiency, JSON.stringify(history), time_taken_seconds]
    );

    // If passed, update student skill profile
    if (passed) {
      await query(
        `INSERT INTO student_skills (student_profile_id, skill_id, proficiency_level) 
         VALUES ($1, $2, $3) 
         ON CONFLICT (student_profile_id, skill_id) 
         DO UPDATE SET proficiency_level = $3, updated_at = CURRENT_TIMESTAMP`,
        [profileId, skill_id, proficiency]
      );
    }
    
    sendSuccess(res, 'Assessment completed', {
      score: scorePercentage,
      passed,
      awarded_proficiency: passed ? proficiency : null
    });
  } catch (error) {
    // If assessment table is empty (we didn't seed), we can catch the null constraint
    // Quick fix: Ensure there is at least one dummy assessment row for foreign key
    if (error.code === '23502' || error.message.includes('null value in column "assessment_id"')) {
       await query("INSERT INTO assessments (skill_id, title) VALUES ($1, 'Auto-generated Assessment')", [req.body.skill_id]);
       return completeAssessment(req, res, next);
    }
    next(error);
  }
};
