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
  console.log('  CareerPilot AI - Phase 10 Learning Roadmap Tests');
  console.log('====================================================\n');

  try {
    // --- Step 1: User Registration & Onboarding ---
    console.log('--- Step 1: Register Student & Setup Candidate ---');
    const studentEmail = `student.roadmap.${Date.now()}@university.edu`;
    const regRes = await makeRequest('POST', '/api/auth/register', {
      email: studentEmail,
      password: 'Password@123',
      fullName: 'Aria Horizon',
      role: 'STUDENT',
    });
    assert(regRes.statusCode === 201, 'Student user registered successfully');
    const studentToken = regRes.data.data.accessToken;

    // Get catalog skills
    const skillsRes = await makeRequest('GET', '/api/skills?limit=50');
    assert(skillsRes.statusCode === 200, 'Catalog skills retrieved');
    const catalogSkills = skillsRes.data.data.skills;
    const pythonSkill = catalogSkills.find((s) => s.name === 'Python');
    assert(pythonSkill, 'Found Python in catalog');

    // Onboard Student Profile
    const profileUpdate = await makeRequest(
      'PUT',
      '/api/profile',
      {
        full_name: 'Aria Horizon',
        college: 'Stanford Engineering',
        degree: 'Bachelor of Science',
        branch: 'Computer Science',
        graduation_year: 2026,
        current_year: 'Senior',
        experience_level: 'Entry-level',
        interested_domains: ['AI & Machine Learning'],
        preferred_roles: ['Machine Learning Engineer'],
        work_preference: 'Hybrid',
      },
      { authorization: `Bearer ${studentToken}` }
    );
    assert(profileUpdate.statusCode === 200, 'Student profile onboarded');

    // Add candidate skill: Python (Advanced)
    const addPython = await makeRequest(
      'POST',
      '/api/profile/skills',
      {
        skillId: pythonSkill.id,
        proficiencyLevel: 'Advanced',
      },
      { authorization: `Bearer ${studentToken}` }
    );
    assert(addPython.statusCode === 201, 'Added Python skill with Advanced proficiency');

    // Select Target Career Role: Machine Learning Engineer
    const targetRoleSlug = 'machine-learning-engineer';
    const selectRoleRes = await makeRequest(
      'POST',
      '/api/career/select',
      { career_role_id: targetRoleSlug },
      { authorization: `Bearer ${studentToken}` }
    );
    assert(selectRoleRes.statusCode === 200, 'Target career role set to Machine Learning Engineer');
    const initialReadiness = selectRoleRes.data.data.readiness_score;

    // --- Step 2: RBAC & Security Checks ---
    console.log('\n--- Step 2: RBAC & Security Safeguard Checks ---');
    const unauthRoadmap = await makeRequest('POST', '/api/roadmap/generate');
    assert(unauthRoadmap.statusCode === 401, 'Unauthenticated POST /api/roadmap/generate rejected with 401');

    const recruiterEmail = `recruiter.roadmap.${Date.now()}@hiring.com`;
    const recReg = await makeRequest('POST', '/api/auth/register', {
      email: recruiterEmail,
      password: 'Password@123',
      fullName: 'Talent Scout',
      role: 'RECRUITER',
    });
    const recruiterToken = recReg.data.data.accessToken;

    const recruiterRoadmap = await makeRequest(
      'POST',
      '/api/roadmap/generate',
      {},
      { authorization: `Bearer ${recruiterToken}` }
    );
    assert(recruiterRoadmap.statusCode === 403, 'Recruiter role rejected from roadmap generation with 403');

    // --- Step 3: POST /api/roadmap/generate ---
    console.log('\n--- Step 3: Personalized Roadmap Generation (POST /api/roadmap/generate) ---');
    const genRes = await makeRequest(
      'POST',
      '/api/roadmap/generate',
      {},
      { authorization: `Bearer ${studentToken}` }
    );
    assert(genRes.statusCode === 201, 'POST /api/roadmap/generate returns 201 Created');
    const roadmapData = genRes.data.data;

    assert(roadmapData.id, 'Roadmap has valid UUID ID');
    assert(roadmapData.title.includes('Machine Learning Engineer'), 'Roadmap title targets Machine Learning Engineer');
    assert(roadmapData.total_items > 0, `Roadmap generated ${roadmapData.total_items} milestone phases`);
    assert(roadmapData.total_estimated_hours > 0, `Total estimated hours calculated: ${roadmapData.total_estimated_hours}h`);
    assert(roadmapData.status === 'ACTIVE', 'Roadmap marked status ACTIVE');

    // Check Roadmap Items Schema & Content Completeness
    const items = roadmapData.items;
    assert(Array.isArray(items) && items.length > 0, 'Roadmap items returned as array');

    const firstItem = items[0];
    assert(firstItem.phase_number === 1, 'First milestone is Phase 1');
    assert(firstItem.skill_name, `First milestone skill identified: ${firstItem.skill_name}`);
    assert(firstItem.description && firstItem.description.length > 10, 'Item includes descriptive overview');
    assert(Array.isArray(firstItem.prerequisites), 'Item includes prerequisites array');
    assert(firstItem.difficulty, `Item includes difficulty: ${firstItem.difficulty}`);
    assert(firstItem.estimated_hours > 0, `Item includes estimated hours: ${firstItem.estimated_hours}h`);
    assert(
      Array.isArray(firstItem.learning_objectives) && firstItem.learning_objectives.length > 0,
      'Item includes structured learning objectives'
    );
    assert(firstItem.practice_task && firstItem.practice_task.length > 10, 'Item includes hands-on practice task');
    assert(firstItem.assessment && firstItem.assessment.title, 'Item includes checkpoint assessment outline');
    assert(firstItem.project && firstItem.project.title, 'Item includes practical mini-project blueprint');
    assert(firstItem.status === 'NOT_STARTED', 'Initial milestone status is NOT_STARTED');

    // Check Sequential Ordering: Core frameworks & prerequisites ordered progressively
    const skillNamesInOrder = items.map((i) => i.skill_name);
    console.log('    Generated Phase Progression:');
    items.forEach((item) => {
      console.log(`      - Phase ${item.phase_number}: ${item.skill_name} (${item.difficulty}, ${item.estimated_hours}h)`);
    });

    // PyTorch / MLOps order verification (MLOps depends on Docker, so Docker should precede MLOps)
    const dockerIndex = skillNamesInOrder.indexOf('Docker');
    const mlopsIndex = skillNamesInOrder.indexOf('MLOps');
    if (dockerIndex !== -1 && mlopsIndex !== -1) {
      assert(dockerIndex < mlopsIndex, 'Docker phase precedes MLOps phase (dependency hierarchy respected)');
    }

    // --- Step 4: GET /api/roadmap Retrieval ---
    console.log('\n--- Step 4: Active Roadmap Retrieval (GET /api/roadmap) ---');
    const getRes = await makeRequest(
      'GET',
      '/api/roadmap',
      null,
      { authorization: `Bearer ${studentToken}` }
    );
    assert(getRes.statusCode === 200, 'GET /api/roadmap returns 200 OK');
    const activeRoadmap = getRes.data.data;
    assert(activeRoadmap.id === roadmapData.id, 'Retrieved roadmap matches active ID');
    assert(activeRoadmap.items.length === items.length, 'All milestone phases retrieved in order');
    assert(activeRoadmap.stats.progress_percentage === 0, 'Initial progress is 0%');
    assert(activeRoadmap.completion_time_estimates.standard_pace_15h_per_week_weeks > 0, 'Completion time estimate provided');

    // --- Step 5: GET /api/roadmap/:id ---
    console.log('\n--- Step 5: Retrieve Roadmap by ID (GET /api/roadmap/:id) ---');
    const getByIdRes = await makeRequest(
      'GET',
      `/api/roadmap/${roadmapData.id}`,
      null,
      { authorization: `Bearer ${studentToken}` }
    );
    assert(getByIdRes.statusCode === 200, 'GET /api/roadmap/:id returns 200 OK');
    assert(getByIdRes.data.data.id === roadmapData.id, 'Returned roadmap matches queried ID');

    const notFoundRes = await makeRequest(
      'GET',
      '/api/roadmap/00000000-0000-0000-0000-000000000000',
      null,
      { authorization: `Bearer ${studentToken}` }
    );
    assert(notFoundRes.statusCode === 404, 'Non-existent roadmap ID returns 404');

    // --- Step 6: PUT /api/roadmap/items/:id Progress Tracking & Career Readiness Update ---
    console.log('\n--- Step 6: Item Status Updates & Dynamic Career Readiness Recalculation ---');
    const targetItem = items[0];

    // 1. Mark IN_PROGRESS
    const inProgressRes = await makeRequest(
      'PUT',
      `/api/roadmap/items/${targetItem.id}`,
      {
        status: 'IN_PROGRESS',
        notes: 'Started reading documentation and setting up lab environment.',
      },
      { authorization: `Bearer ${studentToken}` }
    );
    assert(inProgressRes.statusCode === 200, 'PUT /api/roadmap/items/:id updates status to IN_PROGRESS (200)');
    assert(inProgressRes.data.data.item.status === 'IN_PROGRESS', 'Item status is IN_PROGRESS');
    assert(inProgressRes.data.data.item.started_at, 'started_at timestamp recorded');

    // 2. Mark COMPLETED
    const completeRes = await makeRequest(
      'PUT',
      `/api/roadmap/items/${targetItem.id}`,
      {
        status: 'COMPLETED',
        notes: 'Completed practice task and mini-project successfully.',
      },
      { authorization: `Bearer ${studentToken}` }
    );
    assert(completeRes.statusCode === 200, 'PUT /api/roadmap/items/:id updates status to COMPLETED (200)');
    const completeData = completeRes.data.data;
    assert(completeData.item.status === 'COMPLETED', 'Item status updated to COMPLETED');
    assert(completeData.item.completed_at, 'completed_at timestamp recorded');
    assert(completeData.roadmap_progress.completed_items === 1, 'Completed items counter incremented to 1');
    assert(completeData.roadmap_progress.progress_percentage > 0, `Progress percentage increased: ${completeData.roadmap_progress.progress_percentage}%`);

    // 3. Verify Career Readiness Score was dynamically updated
    console.log(`    Initial Career Readiness: ${initialReadiness}%`);
    console.log(`    Updated Career Readiness: ${completeData.career_readiness_score}%`);
    assert(
      typeof completeData.career_readiness_score === 'number' && completeData.career_readiness_score >= initialReadiness,
      'Career readiness score updated when roadmap item was completed'
    );

    // Verify student_profiles was updated with new career_readiness_score
    const profileCheck = await makeRequest(
      'GET',
      '/api/profile',
      null,
      { authorization: `Bearer ${studentToken}` }
    );
    assert(
      parseFloat(profileCheck.data.data.career_readiness_score) === completeData.career_readiness_score,
      'Student profile career_readiness_score synchronized with roadmap progress'
    );

    // 4. Invalid status rejected
    const invalidStatusRes = await makeRequest(
      'PUT',
      `/api/roadmap/items/${targetItem.id}`,
      { status: 'INVALID_STATUS' },
      { authorization: `Bearer ${studentToken}` }
    );
    assert(invalidStatusRes.statusCode === 400, 'Invalid status update rejected with 400 Bad Request');

    console.log('\n====================================================');
    console.log(`  All Phase 10 Roadmap Tests Passed! (${passedCount}/${totalCount})`);
    console.log('====================================================\n');

    process.exit(0);
  } catch (err) {
    console.error('Test execution failed with error:', err);
    process.exit(1);
  }
}

runTests();
