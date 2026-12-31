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
  console.log('  CareerPilot AI - Phase 16 AI Career Assistant');
  console.log('====================================================\n');

  try {
    // ----------------------------------------------------
    // Step 1: Register Candidate & Recruiter
    // ----------------------------------------------------
    console.log('--- Step 1: Register Candidate & Recruiter ---');
    const studentEmail = `assistant-student-${Date.now()}@test.com`;
    const regRes = await makeRequest('POST', '/api/auth/register', {
      email: studentEmail,
      password: 'Password@123',
      fullName: 'Maya Lin',
      role: 'STUDENT',
    });
    assert(regRes.statusCode === 201, 'Student user registered successfully');
    const studentToken = regRes.data.data.accessToken;
    const studentHeaders = { authorization: `Bearer ${studentToken}` };

    const recEmail = `assistant-recruiter-${Date.now()}@test.com`;
    const recReg = await makeRequest('POST', '/api/auth/register', {
      email: recEmail,
      password: 'Password@123',
      fullName: 'Tom Recruiter',
      role: 'RECRUITER',
    });
    assert(recReg.statusCode === 201, 'Recruiter user registered successfully');
    const recruiterToken = recReg.data.data.accessToken;
    const recruiterHeaders = { authorization: `Bearer ${recruiterToken}` };

    // Update profile
    const profRes = await makeRequest(
      'PUT',
      '/api/profile',
      {
        full_name: 'Maya Lin',
        target_career: 'Machine Learning Engineer',
        experience_level: 'Intermediate',
        preferred_roles: ['Machine Learning Engineer', 'Data Scientist'],
      },
      studentHeaders
    );
    assert(profRes.statusCode === 200, 'Student profile initialized with target career');

    // Add skills to student profile
    const skillList = ['Python', 'Machine Learning', 'PyTorch'];
    for (const sName of skillList) {
      // Find skill ID first
      const searchRes = await makeRequest('GET', `/api/skills?search=${sName}`);
      const skillId = searchRes.data?.data?.skills?.[0]?.id;
      if (skillId) {
        await makeRequest(
          'POST',
          '/api/profile/skills',
          {
            skillId,
            proficiencyLevel: 'Intermediate',
          },
          studentHeaders
        );
      }
    }

    // ----------------------------------------------------
    // Step 2: Context Snapshot (GET /api/assistant/context)
    // ----------------------------------------------------
    console.log('\n--- Step 2: Retrieve Full Student Context (GET /api/assistant/context) ---');
    const contextRes = await makeRequest('GET', '/api/assistant/context', null, studentHeaders);
    assert(contextRes.statusCode === 200, 'Context summary retrieved');
    assert(contextRes.data.data.student !== undefined, 'Student metadata included');
    assert(contextRes.data.data.student.target_career === 'Machine Learning Engineer', 'Target career is Machine Learning Engineer');
    assert(typeof contextRes.data.data.student.career_readiness === 'number', 'Career readiness calculated');
    assert(Array.isArray(contextRes.data.data.skills), 'Skills array included');
    assert(Array.isArray(contextRes.data.data.skill_gaps), 'Skill gaps array included');

    // ----------------------------------------------------
    // Step 3: Create Conversation Thread
    // ----------------------------------------------------
    console.log('\n--- Step 3: Create Conversation (POST /api/assistant/conversations) ---');
    const convRes = await makeRequest(
      'POST',
      '/api/assistant/conversations',
      { title: 'Career Strategy Consultation' },
      studentHeaders
    );
    assert(convRes.statusCode === 201, 'Conversation created with 201');
    assert(convRes.data.data.id !== undefined, 'Conversation returned unique ID');
    assert(convRes.data.data.title === 'Career Strategy Consultation', 'Conversation title matches');
    const convId = convRes.data.data.id;

    // ----------------------------------------------------
    // Step 4: Test Specific Required Queries
    // ----------------------------------------------------
    console.log('\n--- Step 4: Test Context-Aware Prompts (POST /conversations/:id/messages) ---');

    // Query 1: "What should I learn next?"
    const q1Res = await makeRequest(
      'POST',
      `/api/assistant/conversations/${convId}/messages`,
      { message: 'What should I learn next?' },
      studentHeaders
    );
    assert(q1Res.statusCode === 200, 'Query 1 ("What should I learn next?") processed');
    const msg1 = q1Res.data.data.assistant_message;
    assert(msg1.sender === 'assistant', 'Response sender is assistant');
    assert(msg1.message.includes('Machine Learning Engineer') || msg1.message.includes('Docker') || msg1.message.includes('learning priority'), 'Response references target role or learning priority');
    assert(msg1.metadata.intent === 'LEARN_NEXT', 'Intent accurately classified as LEARN_NEXT');
    assert(Array.isArray(msg1.metadata.suggested_prompts) && msg1.metadata.suggested_prompts.length > 0, 'Follow-up prompt suggestions provided');

    // Query 2: "Why is my career readiness low?"
    const q2Res = await makeRequest(
      'POST',
      `/api/assistant/conversations/${convId}/messages`,
      { message: 'Why is my career readiness low?' },
      studentHeaders
    );
    assert(q2Res.statusCode === 200, 'Query 2 ("Why is my career readiness low?") processed');
    const msg2 = q2Res.data.data.assistant_message;
    assert(msg2.metadata.intent === 'CAREER_READINESS', 'Intent accurately classified as CAREER_READINESS');
    assert(msg2.message.includes('%'), 'Response explicitly quotes readiness percentage');
    assert(msg2.message.includes('Score Factor Breakdown') || msg2.message.includes('Critical Skill Gaps'), 'Detailed score breakdown provided');

    // Query 3: "Which projects should I build?"
    const q3Res = await makeRequest(
      'POST',
      `/api/assistant/conversations/${convId}/messages`,
      { message: 'Which projects should I build to stand out?' },
      studentHeaders
    );
    assert(q3Res.statusCode === 200, 'Query 3 ("Which projects should I build?") processed');
    const msg3 = q3Res.data.data.assistant_message;
    assert(msg3.metadata.intent === 'PROJECT_RECOMMENDATION', 'Intent classified as PROJECT_RECOMMENDATION');
    assert(msg3.message.includes('Project') || msg3.message.includes('Problem Statement') || msg3.message.includes('Tech Stack'), 'Project details and tech stack recommended');

    // Query 4: "Am I ready for ML internships?"
    const q4Res = await makeRequest(
      'POST',
      `/api/assistant/conversations/${convId}/messages`,
      { message: 'Am I ready for ML internships?' },
      studentHeaders
    );
    assert(q4Res.statusCode === 200, 'Query 4 ("Am I ready for ML internships?") processed');
    const msg4 = q4Res.data.data.assistant_message;
    assert(msg4.metadata.intent === 'ROLE_READINESS', 'Intent classified as ROLE_READINESS');
    assert(msg4.message.includes('Candidacy Audit') || msg4.message.includes('Readiness Score'), 'Role candidacy audit provided');

    // Query 5: "Help me prepare for SQL interviews."
    const q5Res = await makeRequest(
      'POST',
      `/api/assistant/conversations/${convId}/messages`,
      { message: 'Help me prepare for SQL interviews.' },
      studentHeaders
    );
    assert(q5Res.statusCode === 200, 'Query 5 ("Help me prepare for SQL interviews.") processed');
    const msg5 = q5Res.data.data.assistant_message;
    assert(msg5.metadata.intent === 'INTERVIEW_PREP', 'Intent classified as INTERVIEW_PREP');
    assert(msg5.message.includes('Window Functions') || msg5.message.includes('Indexing') || msg5.message.includes('ACID'), 'Technical SQL concepts covered in interview advice');

    // Query 6: "How can I improve my resume?"
    const q6Res = await makeRequest(
      'POST',
      `/api/assistant/conversations/${convId}/messages`,
      { message: 'How can I improve my resume for recruiters?' },
      studentHeaders
    );
    assert(q6Res.statusCode === 200, 'Query 6 ("How can I improve my resume?") processed');
    const msg6 = q6Res.data.data.assistant_message;
    assert(msg6.metadata.intent === 'RESUME_IMPROVEMENT', 'Intent classified as RESUME_IMPROVEMENT');
    assert(msg6.message.includes('Resume') || msg6.message.includes('ATS') || msg6.message.includes('Quantify'), 'Resume improvement tips provided');

    // Query 7: Role Prep Brief for a Job
    const prepRes = await makeRequest(
      'POST',
      '/api/assistant/job-prep',
      {
        company_name: 'Google',
        role_title: 'ML Engineer',
        matching_skills: ['Python'],
        missing_skills: ['PyTorch', 'Kubernetes'],
      },
      studentHeaders
    );
    assert(prepRes.statusCode === 200, 'POST /api/assistant/job-prep generates role prep brief (200)');
    assert(Array.isArray(prepRes.data?.data?.topics_to_revise) && prepRes.data.data.topics_to_revise.length >= 1, 'Role prep includes topics to revise');
    assert(Array.isArray(prepRes.data?.data?.practice_questions) && prepRes.data.data.practice_questions.length >= 1, 'Role prep includes practice questions');

    // ----------------------------------------------------
    // Step 5: Conversation History Retrieval
    // ----------------------------------------------------
    console.log('\n--- Step 5: Retrieve Conversation by ID (GET /conversations/:id) ---');
    const threadRes = await makeRequest('GET', `/api/assistant/conversations/${convId}`, null, studentHeaders);
    assert(threadRes.statusCode === 200, 'Conversation thread retrieved');
    assert(Array.isArray(threadRes.data.data.messages), 'Messages returned as array');
    assert(threadRes.data.data.messages.length === 12, 'All 6 user and 6 assistant messages stored in order (12 total)');

    const listRes = await makeRequest('GET', '/api/assistant/conversations', null, studentHeaders);
    assert(listRes.statusCode === 200, 'Conversation list retrieved');
    assert(Array.isArray(listRes.data.data), 'Conversations list is array');
    assert(listRes.data.data.length >= 1, 'At least 1 conversation in list');

    // ----------------------------------------------------
    // Step 6: Error Handling & Security (RBAC)
    // ----------------------------------------------------
    console.log('\n--- Step 6: Error Handling & RBAC Protection ---');

    // 6.1 Empty message returns 400
    const emptyMsgRes = await makeRequest(
      'POST',
      `/api/assistant/conversations/${convId}/messages`,
      { message: '   ' },
      studentHeaders
    );
    assert(emptyMsgRes.statusCode === 400, 'Empty message rejected with 400 Validation Error');

    // 6.2 Non-existent conversation returns 404
    const notFoundRes = await makeRequest(
      'GET',
      '/api/assistant/conversations/00000000-0000-0000-0000-000000000000',
      null,
      studentHeaders
    );
    assert(notFoundRes.statusCode === 404, 'Non-existent conversation returns 404');

    // 6.3 Recruiter cannot access student career assistant
    const recForbidden = await makeRequest('GET', '/api/assistant/context', null, recruiterHeaders);
    assert(recForbidden.statusCode === 403, 'Recruiter role is forbidden on student assistant (403)');

    // ----------------------------------------------------
    // Step 7: Delete Conversation
    // ----------------------------------------------------
    console.log('\n--- Step 7: Delete Conversation (DELETE /conversations/:id) ---');
    const delRes = await makeRequest('DELETE', `/api/assistant/conversations/${convId}`, null, studentHeaders);
    assert(delRes.statusCode === 200, 'Conversation deleted successfully');

    // Confirm it is gone
    const verifyDel = await makeRequest('GET', `/api/assistant/conversations/${convId}`, null, studentHeaders);
    assert(verifyDel.statusCode === 404, 'Deleted conversation returns 404');

    console.log('\n====================================================');
    console.log(`  Phase 16 Verification Complete: ${passedCount}/${totalCount} tests passed!`);
    console.log('====================================================\n');
  } catch (error) {
    console.error('Test execution failed:', error);
    process.exit(1);
  }
}

runTests();
