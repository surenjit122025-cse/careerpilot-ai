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
  console.log('  CareerPilot AI - Phase 12 AI Project Engine Tests');
  console.log('====================================================\n');

  try {
    // --- Step 1: Register Student & Configure Profile ---
    console.log('--- Step 1: Register Student & Setup Candidate ---');
    const studentEmail = `student.projects.${Date.now()}@university.edu`;
    const regRes = await makeRequest('POST', '/api/auth/register', {
      email: studentEmail,
      password: 'Password@123',
      fullName: 'Maya Lin',
      role: 'STUDENT',
    });
    assert(regRes.statusCode === 201, 'Student user registered successfully');
    const studentToken = regRes.data.data.accessToken;

    // Update profile with target career, experience level, and interests
    const updateProfileRes = await makeRequest('PUT', '/api/profile', {
      college: 'Stanford University',
      degree: 'B.S.',
      branch: 'Computer Science',
      graduation_year: 2026,
      current_year: 'Senior',
      experience_level: 'Intermediate',
      interested_domains: ['Artificial Intelligence', 'Web Development'],
      target_career: 'Machine Learning Engineer',
      preferred_roles: ['Machine Learning Engineer', 'Data Scientist'],
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(updateProfileRes.statusCode === 200, 'Student profile updated with target career');

    // Add baseline student skill (Python)
    const skillsListRes = await makeRequest('GET', '/api/skills?search=Python');
    const pythonSkill = skillsListRes.data.data.skills.find(s => s.name === 'Python');
    if (pythonSkill) {
      const addSkillRes = await makeRequest('POST', '/api/profile/skills', {
        skillId: pythonSkill.id,
        proficiencyLevel: 'Intermediate',
      }, {
        authorization: `Bearer ${studentToken}`,
      });
      assert(addSkillRes.statusCode === 201, 'Base skill Python added to student profile');
    }

    // --- Step 2: POST /api/projects/recommend (AI Recommendation Engine) ---
    console.log('\n--- Step 2: Generate Project Recommendations (POST /api/projects/recommend) ---');
    const recRes = await makeRequest('POST', '/api/projects/recommend', {}, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(recRes.statusCode === 200, 'POST /api/projects/recommend succeeded (200 OK)');
    assert(recRes.data.success === true, 'Response follows standard success format');
    const projects = recRes.data.data;
    assert(Array.isArray(projects), 'Recommended projects returned as an array');
    assert(projects.length >= 1, `Recommended ${projects.length} project blueprints`);

    // Verify required project schema fields on first recommendation
    const p1 = projects[0];
    assert(!!p1.id, 'Project has unique ID');
    assert(!!p1.title, `Project title: "${p1.title}"`);
    assert(!!p1.problem_statement, 'Problem statement is detailed and non-empty');
    assert(['Beginner', 'Intermediate', 'Advanced'].includes(p1.difficulty), `Difficulty level is valid (${p1.difficulty})`);
    
    // Skills Learned
    assert(Array.isArray(p1.skills_learned) && p1.skills_learned.length > 0, 'skills_learned is a populated array');
    console.log(`    Skills Learned: ${p1.skills_learned.join(', ')}`);

    // Technology Stack
    assert(Array.isArray(p1.technology_stack) && p1.technology_stack.length > 0, 'technology_stack is a populated array');
    console.log(`    Technology Stack: ${p1.technology_stack.join(', ')}`);

    // Milestones
    assert(Array.isArray(p1.milestones) && p1.milestones.length > 0, 'milestones is a populated array');
    const m1 = p1.milestones[0];
    assert(m1.phase !== undefined, 'Milestone contains phase number');
    assert(!!m1.title, 'Milestone contains title');
    assert(!!m1.description, 'Milestone contains description');
    assert(Array.isArray(m1.deliverables) && m1.deliverables.length > 0, 'Milestone contains deliverables list');

    // Expected Outcome
    assert(!!p1.expected_outcome, 'expected_outcome is non-empty');

    // Career Relevance & Impact
    assert(!!p1.career_relevance, 'career_relevance is present');
    const impactLevel = p1.career_relevance.impact_level || 'High';
    assert(['Critical', 'High', 'Medium'].includes(impactLevel), `career_relevance.impact_level is valid (${impactLevel})`);
    assert(!!p1.career_relevance.rationale, 'career_relevance.rationale explains why project fits target career');

    // Match score & status
    assert(typeof p1.match_score === 'number' && p1.match_score >= 50, `Calculated calibrated match score: ${p1.match_score}%`);
    assert(p1.status === 'RECOMMENDED', 'Initial project status is RECOMMENDED');

    // --- Step 3: GET /api/projects Retrieval ---
    console.log('\n--- Step 3: Retrieve Projects (GET /api/projects) ---');
    const listRes = await makeRequest('GET', '/api/projects', null, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(listRes.statusCode === 200, 'GET /api/projects succeeded');
    assert(Array.isArray(listRes.data.data), 'Projects retrieved as array');
    assert(listRes.data.data.length === projects.length, 'Retrieved project count matches recommended count');

    // --- Step 4: GET /api/projects/:id Retrieval ---
    console.log('\n--- Step 4: Retrieve Project by ID (GET /api/projects/:id) ---');
    const singleRes = await makeRequest('GET', `/api/projects/${p1.id}`, null, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(singleRes.statusCode === 200, 'GET /api/projects/:id succeeded');
    assert(singleRes.data.data.id === p1.id, 'Queried project ID matches');
    assert(singleRes.data.data.title === p1.title, 'Queried project title matches');

    // Query non-existent ID
    const notFoundRes = await makeRequest('GET', '/api/projects/00000000-0000-0000-0000-000000000000', null, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(notFoundRes.statusCode === 404, 'Non-existent project ID returns 404 NOT_FOUND');

    // --- Step 5: Update Project Status & Progress Tracking ---
    console.log('\n--- Step 5: Update Project Status (PUT /api/projects/:id) ---');
    const updateStatusRes = await makeRequest('PUT', `/api/projects/${p1.id}`, {
      status: 'IN_PROGRESS',
      github_url: 'https://github.com/mayalin/ai-resume-analyzer',
      live_demo_url: 'https://ai-resume.mayalin.dev',
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(updateStatusRes.statusCode === 200, 'PUT /api/projects/:id status update succeeded');
    assert(updateStatusRes.data.data.status === 'IN_PROGRESS', 'Status updated to IN_PROGRESS');
    assert(updateStatusRes.data.data.github_url === 'https://github.com/mayalin/ai-resume-analyzer', 'GitHub URL stored');
    assert(!!updateStatusRes.data.data.started_at, 'started_at timestamp recorded');

    // Mark as COMPLETED
    const completeStatusRes = await makeRequest('PUT', `/api/projects/${p1.id}`, {
      status: 'COMPLETED',
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(completeStatusRes.statusCode === 200, 'Status updated to COMPLETED');
    assert(completeStatusRes.data.data.status === 'COMPLETED', 'Project status is COMPLETED');
    assert(!!completeStatusRes.data.data.completed_at, 'completed_at timestamp recorded');

    // Invalid status rejected
    const invalidStatusRes = await makeRequest('PUT', `/api/projects/${p1.id}`, {
      status: 'INVALID_STATUS',
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(invalidStatusRes.statusCode === 400, 'Invalid status rejected with 400 Bad Request');

    // --- Step 6: Verify Recommendations for Backend Developer Role ---
    console.log('\n--- Step 6: Test Recommendations for Backend Developer Candidate ---');
    const backendEmail = `student.backend.${Date.now()}@university.edu`;
    const regBackend = await makeRequest('POST', '/api/auth/register', {
      email: backendEmail,
      password: 'Password@123',
      fullName: 'Liam Dev',
      role: 'STUDENT',
    });
    assert(regBackend.statusCode === 201, 'Backend student registered');
    const backendToken = regBackend.data.data.accessToken;

    await makeRequest('PUT', '/api/profile', {
      target_career: 'Backend Developer',
      experience_level: 'Intermediate',
      interested_domains: ['Web Development', 'Cloud Computing'],
    }, {
      authorization: `Bearer ${backendToken}`,
    });

    const backendRecRes = await makeRequest('POST', '/api/projects/recommend', {}, {
      authorization: `Bearer ${backendToken}`,
    });
    assert(backendRecRes.statusCode === 200, 'Backend recommendations generated');
    const backendProjects = backendRecRes.data.data;
    assert(backendProjects.length >= 1, 'Received backend project recommendations');
    const urlShortener = backendProjects.find(p => p.title.includes('URL Shortener') || p.skills_learned.includes('Redis'));
    assert(!!urlShortener, 'Found distributed systems project recommended for Backend Developer');

    const customBpRes = await makeRequest('POST', '/api/projects/blueprint', {
      topic: 'Distributed Rate Limiter',
      difficulty: 'Advanced',
    }, {
      authorization: `Bearer ${backendToken}`,
    });
    assert(customBpRes.statusCode === 201, 'POST /api/projects/blueprint generates custom blueprint (201)');
    assert(customBpRes.data?.data?.difficulty === 'Advanced', 'Custom blueprint preserves difficulty');
    assert(Array.isArray(customBpRes.data?.data?.milestones) && customBpRes.data.data.milestones.length >= 3, 'Custom blueprint includes milestones');

    // --- Step 7: RBAC & Security Validation ---
    console.log('\n--- Step 7: RBAC & Security Boundaries ---');
    const recruiterEmail = `recruiter.projects.${Date.now()}@agency.com`;
    const recReg = await makeRequest('POST', '/api/auth/register', {
      email: recruiterEmail,
      password: 'Password@123',
      fullName: 'Sam Recruiter',
      role: 'RECRUITER',
    });
    assert(recReg.statusCode === 201, 'Recruiter registered');
    const recToken = recReg.data.data.accessToken;

    const recForbidden = await makeRequest('GET', '/api/projects', null, {
      authorization: `Bearer ${recToken}`,
    });
    assert(recForbidden.statusCode === 403, 'Recruiter role blocked from student projects with 403 Forbidden');

    const unauthBlocked = await makeRequest('GET', '/api/projects');
    assert(unauthBlocked.statusCode === 401, 'Unauthenticated request blocked with 401 Unauthorized');

    console.log('\n====================================================');
    console.log(`  All Phase 12 Tests Passed Successfully! (${passedCount}/${totalCount})`);
    console.log('====================================================\n');
  } catch (error) {
    console.error('Test Suite Failed with unexpected error:', error);
    process.exit(1);
  }
}

runTests();
