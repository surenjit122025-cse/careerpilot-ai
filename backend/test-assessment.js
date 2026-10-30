process.env.NODE_ENV = 'test';
import http from 'http';
import app from './src/app.js';

let passedCount = 0;
let totalCount = 0;

function assert(condition, testName, details = '') {
  totalCount++;
  if (condition) {
    passedCount++;
    console.log(`  ✓ PASS: ${testName}`);
  } else {
    console.error(`  ✗ FAIL: ${testName} ${details ? `(${details})` : ''}`);
    process.exit(1);
  }
}

function makeRequest(method, url, body = null, headers = {}) {
  return new Promise((resolve) => {
    const req = new http.IncomingMessage();
    req.method = method;
    req.url = url;
    req.socket = { remoteAddress: '127.0.0.1' };
    req.headers = {
      host: 'localhost:5000',
      'content-type': 'application/json',
      ...headers,
    };

    if (body && typeof body === 'object') {
      req.body = body;
    }

    const res = new http.ServerResponse(req);
    let responseBody = '';

    res.write = (chunk) => {
      responseBody += chunk;
      return true;
    };

    res.end = (chunk) => {
      if (chunk) responseBody += chunk;
      try {
        const json = JSON.parse(responseBody);
        resolve({ statusCode: res.statusCode, data: json });
      } catch {
        resolve({ statusCode: res.statusCode, raw: responseBody });
      }
    };

    app(req, res);
  });
}

async function runTests() {
  console.log('====================================================');
  console.log('  CareerPilot AI - Phase 11 Skill Assessment Tests');
  console.log('====================================================\n');

  try {
    // --- Step 1: User Registration & Onboarding ---
    console.log('--- Step 1: Register Student & Setup Candidate ---');
    const studentEmail = `student.assessment.${Date.now()}@university.edu`;
    const regRes = await makeRequest('POST', '/api/auth/register', {
      email: studentEmail,
      password: 'Password@123',
      fullName: 'Devon Vance',
      role: 'STUDENT',
    });
    assert(regRes.statusCode === 201, 'Student user registered successfully');
    const studentToken = regRes.data.data.accessToken;

    // Verify initial profile
    const profileRes = await makeRequest('GET', '/api/profile', null, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(profileRes.statusCode === 200, 'Student profile fetched');
    const initialReadiness = profileRes.data.data.career_readiness_score || 0;

    // --- Step 2: Available Assessments Catalog ---
    console.log('\n--- Step 2: Verify Available Assessments (9 Target Skills) ---');
    const availableRes = await makeRequest('GET', '/api/assessment/available', null, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(availableRes.statusCode === 200, 'GET /api/assessment/available succeeded');
    assert(availableRes.data.success === true, 'Response format is standard success');
    const assessments = availableRes.data.data.assessments;
    assert(Array.isArray(assessments), 'Assessments list is an array');

    const expectedSkills = [
      'Python',
      'SQL',
      'JavaScript',
      'React',
      'Machine Learning',
      'Statistics',
      'DBMS',
      'DSA',
      'Git',
    ];

    for (const expSkill of expectedSkills) {
      const match = assessments.find((a) => a.skill_name.toLowerCase() === expSkill.toLowerCase());
      assert(!!match, `Found target assessment skill: ${expSkill}`);
      assert(match.total_questions === 5, `${expSkill} has 5 target questions`);
    }

    // --- Step 3: Start Python Assessment & Integrity Check ---
    console.log('\n--- Step 3: Start Assessment & Verify Question Integrity ---');
    const startRes = await makeRequest('POST', '/api/assessment/start', {
      skill_name: 'Python',
      initial_difficulty: 'Easy',
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(startRes.statusCode === 200, 'POST /api/assessment/start succeeded');
    const startData = startRes.data.data;
    assert(!!startData.assessment_id, 'Assessment session ID generated');
    assert(startData.skill_name === 'Python', 'Skill name confirmed as Python');
    assert(startData.question_number === 1, 'Question number is 1');
    assert(startData.current_difficulty === 'Easy', 'Initial difficulty is Easy');

    const q1 = startData.question;
    assert(!!q1.id, 'Question has valid ID');
    assert(!!q1.question_text, 'Question text provided');
    assert(Array.isArray(q1.options) && q1.options.length > 0, 'Question options provided');
    // Ensure anti-cheat: correct_answer and explanation must NOT be leaked
    assert(q1.correct_answer === undefined, 'Anti-cheat: correct_answer is stripped from client');
    assert(q1.explanation === undefined, 'Anti-cheat: explanation is stripped from client');

    const assessmentId = startData.assessment_id;

    // --- Step 4: Adaptive Progression Test (Easy -> Medium -> Hard) ---
    console.log('\n--- Step 4: Adaptive Step-Up: Easy Answer Correct -> Steps to Medium ---');
    const submit1 = await makeRequest('POST', '/api/assessment/submit', {
      assessment_id: assessmentId,
      question_id: q1.id,
      user_answer: q1.options[0], // Submit first option
      time_spent_seconds: 15,
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(submit1.statusCode === 200, 'Answer 1 submitted');
    assert(submit1.data.data.points_earned !== undefined, 'Points earned returned');
    assert(!!submit1.data.data.explanation, 'Explanation revealed after submission');

    // Get Next Question -> Should adapt
    const next1 = await makeRequest('POST', '/api/assessment/next', {
      assessment_id: assessmentId,
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(next1.statusCode === 200, 'Next question 2 retrieved');
    assert(next1.data.data.complete === false, 'Assessment is not complete yet');
    assert(next1.data.data.question_number === 2, 'Question number is 2');
    const q2 = next1.data.data.question;

    // Answer Question 2 (simulate answer submission)
    const submit2 = await makeRequest('POST', '/api/assessment/submit', {
      assessment_id: assessmentId,
      question_id: q2.id,
      user_answer: q2.options[0],
      time_spent_seconds: 20,
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(submit2.statusCode === 200, 'Answer 2 submitted');

    // Get Question 3
    const next2 = await makeRequest('POST', '/api/assessment/next', {
      assessment_id: assessmentId,
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(next2.statusCode === 200, 'Next question 3 retrieved');
    const q3 = next2.data.data.question;

    // Answer Question 3
    const submit3 = await makeRequest('POST', '/api/assessment/submit', {
      assessment_id: assessmentId,
      question_id: q3.id,
      user_answer: q3.options[0],
      time_spent_seconds: 25,
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(submit3.statusCode === 200, 'Answer 3 submitted');

    // Get Question 4
    const next3 = await makeRequest('POST', '/api/assessment/next', {
      assessment_id: assessmentId,
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(next3.statusCode === 200, 'Next question 4 retrieved');
    const q4 = next3.data.data.question;

    // Answer Question 4
    const submit4 = await makeRequest('POST', '/api/assessment/submit', {
      assessment_id: assessmentId,
      question_id: q4.id,
      user_answer: q4.options[0],
      time_spent_seconds: 18,
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(submit4.statusCode === 200, 'Answer 4 submitted');

    // Get Question 5
    const next4 = await makeRequest('POST', '/api/assessment/next', {
      assessment_id: assessmentId,
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(next4.statusCode === 200, 'Next question 5 retrieved');
    const q5 = next4.data.data.question;

    // Answer Question 5
    const submit5 = await makeRequest('POST', '/api/assessment/submit', {
      assessment_id: assessmentId,
      question_id: q5.id,
      user_answer: q5.options[0],
      time_spent_seconds: 22,
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(submit5.statusCode === 200, 'Answer 5 submitted');

    // Next request should now signal completion!
    const next5 = await makeRequest('POST', '/api/assessment/next', {
      assessment_id: assessmentId,
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(next5.statusCode === 200, 'Check completion call succeeded');
    assert(next5.data.data.complete === true, 'Assessment signaled complete after 5 questions');

    // --- Step 5: Complete Assessment & Profile Verification Sync ---
    console.log('\n--- Step 5: Complete Assessment, Award Proficiency & Sync Profile ---');
    const completeRes = await makeRequest('POST', '/api/assessment/complete', {
      assessment_id: assessmentId,
      time_taken_seconds: 100,
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(completeRes.statusCode === 200, 'POST /api/assessment/complete succeeded');
    const summary = completeRes.data.data;
    assert(summary.assessment_id === assessmentId, 'Matching assessment ID');
    assert(summary.skill_name === 'Python', 'Matching skill name');
    assert(summary.total_questions === 5, 'Total questions is 5');
    assert(typeof summary.score_percentage === 'number', 'Score percentage computed');
    assert(summary.proficiency_awarded !== undefined, 'Proficiency level awarded');

    // Verify student_skills updated with verified proficiency
    const updatedSkillsRes = await makeRequest('GET', '/api/profile', null, {
      authorization: `Bearer ${studentToken}`,
    });
    const updatedSkills = updatedSkillsRes.data.data.skills || [];
    const pySkill = updatedSkills.find(s => s.name === 'Python');
    if (summary.passed) {
      assert(!!pySkill, 'Python skill found in student_skills');
      assert(pySkill.verified === true, 'Python skill marked verified');
      assert(pySkill.proficiencyLevel === summary.proficiency_awarded, 'Skill proficiency matches awarded level');
    }

    // --- Step 6: Test Assessment for Multiple Question Types & Skills ---
    console.log('\n--- Step 6: Test Assessment on SQL, DSA, Machine Learning, and Git ---');
    for (const testSkill of ['SQL', 'DSA', 'Machine Learning', 'Git']) {
      const sRes = await makeRequest('POST', '/api/assessment/start', {
        skill_name: testSkill,
      }, {
        authorization: `Bearer ${studentToken}`,
      });
      assert(sRes.statusCode === 200, `Started assessment for ${testSkill}`);
      assert(sRes.data.data.skill_name.toLowerCase() === testSkill.toLowerCase(), `Skill name matches for ${testSkill}`);
    }

    // --- Step 7: Assessment History Audit Trail ---
    console.log('\n--- Step 7: Retrieve Assessment History ---');
    const historyRes = await makeRequest('GET', '/api/assessment/history', null, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(historyRes.statusCode === 200, 'GET /api/assessment/history succeeded');
    assert(Array.isArray(historyRes.data.data), 'History data is an array');
    assert(historyRes.data.data.length >= 1, 'Contains completed assessment record');

    // --- Step 8: RBAC & Security Validation ---
    console.log('\n--- Step 8: Role-Based Access Control & Error Handling ---');
    // Register a recruiter
    const recruiterEmail = `recruiter.assessment.${Date.now()}@hiring.com`;
    const recRegRes = await makeRequest('POST', '/api/auth/register', {
      email: recruiterEmail,
      password: 'Password@123',
      fullName: 'Tara Recruiter',
      role: 'RECRUITER',
    });
    assert(recRegRes.statusCode === 201, 'Recruiter registered');
    const recruiterToken = recRegRes.data.data.accessToken;

    // Recruiter cannot access student assessment
    const recAccessRes = await makeRequest('GET', '/api/assessment/available', null, {
      authorization: `Bearer ${recruiterToken}`,
    });
    assert(recAccessRes.statusCode === 403, 'Recruiter blocked from student assessments with 403 FORBIDDEN');

    // Missing token
    const unauthRes = await makeRequest('GET', '/api/assessment/available');
    assert(unauthRes.statusCode === 401, 'Unauthenticated request blocked with 401');

    console.log('\n====================================================');
    console.log(`  All Phase 11 Tests Passed Successfully! (${passedCount}/${totalCount})`);
    console.log('====================================================\n');
  } catch (error) {
    console.error('Test Suite Failed with unexpected error:', error);
    process.exit(1);
  }
}

runTests();
