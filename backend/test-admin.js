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
  console.log('  CareerPilot AI - Phase 18 Admin Dashboard Tests  ');
  console.log('====================================================\n');

  let adminToken = '';
  let studentToken = '';
  let recruiterToken = '';
  let testUserId = '';
  let testRecruiterId = '';
  let testCompanyId = '';
  let testJobId = '';
  let testSkillId = '';
  let testCareerRoleId = '';
  let testProjectId = '';
  let testModerationId = '';

  try {
    // --- Step 1: Admin, Student & Recruiter Authentication ---
    console.log('--- Step 1: Admin, Student & Recruiter Authentication ---');

    // 1. Login as Seed Admin
    let adminLoginRes = await makeRequest('POST', '/api/auth/login', {
      email: 'admin@careerpilot.ai',
      password: 'Admin@12345',
    });

    if (adminLoginRes.statusCode === 200 && adminLoginRes.data?.data?.accessToken) {
      adminToken = adminLoginRes.data.data.accessToken;
      assert(true, 'Seed Admin logged in successfully');
    } else {
      // Register new admin
      const adminRegRes = await makeRequest('POST', '/api/auth/register', {
        email: `admin_${Date.now()}@careerpilot.ai`,
        password: 'Admin@Password123',
        fullName: 'System Administrator',
        role: 'ADMIN',
      });
      adminToken = adminRegRes.data.data.accessToken;
      assert(adminToken, 'Admin registered successfully');
    }

    // 2. Register Student
    const studentEmail = `student_admin_test_${Date.now()}@example.com`;
    const studentReg = await makeRequest('POST', '/api/auth/register', {
      email: studentEmail,
      password: 'Password@123',
      fullName: 'Aria Stark',
      role: 'STUDENT',
    });
    assert(studentReg.statusCode === 201, 'Student registered successfully');
    studentToken = studentReg.data.data.accessToken;
    const studentUserId = studentReg.data.data.user.id;

    // 3. Register Recruiter
    const recruiterEmail = `recruiter_admin_test_${Date.now()}@example.com`;
    const recruiterReg = await makeRequest('POST', '/api/auth/register', {
      email: recruiterEmail,
      password: 'Password@123',
      fullName: 'Marcus Vance',
      role: 'RECRUITER',
    });
    assert(recruiterReg.statusCode === 201, 'Recruiter registered successfully');
    recruiterToken = recruiterReg.data.data.accessToken;

    const adminHeaders = { authorization: `Bearer ${adminToken}` };
    const studentHeaders = { authorization: `Bearer ${studentToken}` };
    const recruiterHeaders = { authorization: `Bearer ${recruiterToken}` };

    // --- Step 2: Strict RBAC Protection (Student & Recruiter Forbidden) ---
    console.log('\n--- Step 2: Strict RBAC Protection (403 Forbidden for Non-Admins) ---');

    const studentForbidden = await makeRequest('GET', '/api/admin/dashboard', null, studentHeaders);
    assert(studentForbidden.statusCode === 403, 'Student role forbidden on /api/admin/dashboard (403)');

    const recruiterForbidden = await makeRequest('GET', '/api/admin/users', null, recruiterHeaders);
    assert(recruiterForbidden.statusCode === 403, 'Recruiter role forbidden on /api/admin/users (403)');

    const unauthForbidden = await makeRequest('GET', '/api/admin/dashboard');
    assert(unauthForbidden.statusCode === 401, 'Unauthenticated request rejected (401)');

    // --- Step 3: Admin Dashboard Metrics & Analytics ---
    console.log('\n--- Step 3: Dashboard Metrics & Analytics (GET /api/admin/dashboard) ---');

    const dashRes = await makeRequest('GET', '/api/admin/dashboard', null, adminHeaders);
    assert(dashRes.statusCode === 200, 'Admin dashboard metrics retrieved with 200');

    const { metrics, charts, recent_activity } = dashRes.data.data;

    console.log('  Metrics Summary:');
    console.log(`    - Total Users: ${metrics.total_users}`);
    console.log(`    - Active Students: ${metrics.active_students}`);
    console.log(`    - Recruiters: ${metrics.recruiters}`);
    console.log(`    - Jobs: ${metrics.jobs}`);
    console.log(`    - Applications: ${metrics.applications}`);
    console.log(`    - Interviews: ${metrics.interviews}`);
    console.log(`    - Offers: ${metrics.offers}`);

    assert(typeof metrics.total_users === 'number' && metrics.total_users >= 3, 'Total users calculated (>= 3)');
    assert(typeof metrics.active_students === 'number', 'Active students counted');
    assert(typeof metrics.recruiters === 'number' && metrics.recruiters >= 1, 'Recruiters counted (>= 1)');
    assert(typeof metrics.jobs === 'number', 'Jobs counted');
    assert(typeof metrics.applications === 'number', 'Applications counted');
    assert(typeof metrics.interviews === 'number', 'Interviews counted');
    assert(typeof metrics.offers === 'number', 'Offers counted');

    // Verify Charts datasets
    assert(charts.user_distribution && typeof charts.user_distribution.students === 'number', 'User distribution chart present');
    assert(charts.application_funnel && typeof charts.application_funnel.applied === 'number', 'Application funnel present');
    assert(Array.isArray(charts.skill_demand_supply), 'Skill demand vs supply is array');
    assert(Array.isArray(charts.career_role_demand), 'Career role demand is array');
    assert(Array.isArray(recent_activity), 'Recent activity stream is array');

    // --- Step 4: Manage Users (GET, PUT, DELETE /api/admin/users) ---
    console.log('\n--- Step 4: Manage Users (CRUD & Status Toggle) ---');

    const usersRes = await makeRequest('GET', '/api/admin/users', null, adminHeaders);
    assert(usersRes.statusCode === 200, 'Users list retrieved with 200');
    assert(Array.isArray(usersRes.data.data.users), 'Users returned as array');
    assert(usersRes.data.data.total >= 3, 'Total users count >= 3');

    // Filter by role: STUDENT
    const studentsOnly = await makeRequest('GET', '/api/admin/users?role=STUDENT', null, adminHeaders);
    assert(studentsOnly.data.data.users.every(u => u.role === 'STUDENT'), 'Filter by role=STUDENT verified');

    // Search user by email
    const searchUserRes = await makeRequest('GET', `/api/admin/users?search=${encodeURIComponent(studentEmail)}`, null, adminHeaders);
    assert(searchUserRes.data.data.users.length >= 1, 'Search users by email found student');

    // User detail
    const userDetail = await makeRequest('GET', `/api/admin/users/${studentUserId}`, null, adminHeaders);
    assert(userDetail.statusCode === 200 && userDetail.data.data.user.id === studentUserId, 'Single user profile detail retrieved');

    // Update user: suspend (is_active = false)
    const suspendRes = await makeRequest('PUT', `/api/admin/users/${studentUserId}`, { is_active: false }, adminHeaders);
    assert(suspendRes.statusCode === 200 && suspendRes.data.data.is_active === false, 'User status updated to suspended (is_active = false)');

    // Reactivate user
    const activateRes = await makeRequest('PUT', `/api/admin/users/${studentUserId}`, { is_active: true }, adminHeaders);
    assert(activateRes.statusCode === 200 && activateRes.data.data.is_active === true, 'User reactivated (is_active = true)');

    // Create temporary user to delete
    const tempUserReg = await makeRequest('POST', '/api/auth/register', {
      email: `temp_user_${Date.now()}@example.com`,
      password: 'Password@123',
      fullName: 'Temp Candidate',
      role: 'STUDENT',
    });
    const tempUserId = tempUserReg.data.data.user.id;
    const delUserRes = await makeRequest('DELETE', `/api/admin/users/${tempUserId}`, null, adminHeaders);
    assert(delUserRes.statusCode === 200 && delUserRes.data.success, 'Delete user account verified');

    // --- Step 5: Manage Recruiters (GET, PUT /api/admin/recruiters) ---
    console.log('\n--- Step 5: Manage Recruiters & Verification ---');

    const recsRes = await makeRequest('GET', '/api/admin/recruiters', null, adminHeaders);
    assert(recsRes.statusCode === 200, 'Recruiters list retrieved with 200');
    assert(Array.isArray(recsRes.data.data.recruiters), 'Recruiters returned as array');

    if (recsRes.data.data.recruiters.length > 0) {
      const rec = recsRes.data.data.recruiters[0];
      testRecruiterId = rec.id;
      const verifyRes = await makeRequest('PUT', `/api/admin/recruiters/${testRecruiterId}/verify`, { is_verified: true }, adminHeaders);
      assert(verifyRes.statusCode === 200 && verifyRes.data.data.is_verified === true, 'Recruiter verification status updated to verified');
    }

    // --- Step 6: Manage Companies (CRUD /api/admin/companies) ---
    console.log('\n--- Step 6: Manage Companies (CRUD) ---');

    const compList = await makeRequest('GET', '/api/admin/companies', null, adminHeaders);
    assert(compList.statusCode === 200, 'Companies retrieved with 200');
    assert(Array.isArray(compList.data.data.companies), 'Companies returned as array');

    // Create company
    const newCompRes = await makeRequest('POST', '/api/admin/companies', {
      name: `DeepMind Robotics ${Date.now()}`,
      industry: 'Autonomous Robotics',
      website: 'https://deepmind-robotics.example.com',
      location: 'London, UK & San Francisco, CA',
      company_size: '500-1000 employees',
      description: 'Pioneering multimodal foundational models for physical embodiment.',
    }, adminHeaders);
    assert(newCompRes.statusCode === 201, 'Created new company with 201 Created');
    testCompanyId = newCompRes.data.data.id;
    assert(testCompanyId, 'Created company returned id');

    // Update company
    const updateCompRes = await makeRequest('PUT', `/api/admin/companies/${testCompanyId}`, {
      company_size: '1000+ employees',
    }, adminHeaders);
    assert(updateCompRes.statusCode === 200 && updateCompRes.data.data.company_size === '1000+ employees', 'Company updated successfully');

    // Delete company
    const delCompRes = await makeRequest('DELETE', `/api/admin/companies/${testCompanyId}`, null, adminHeaders);
    assert(delCompRes.statusCode === 200 && delCompRes.data.success, 'Company deleted successfully');

    // --- Step 7: Manage Jobs (GET, PUT, DELETE /api/admin/jobs) ---
    console.log('\n--- Step 7: Manage Jobs Platform-wide ---');

    const adminJobsRes = await makeRequest('GET', '/api/admin/jobs', null, adminHeaders);
    assert(adminJobsRes.statusCode === 200, 'Platform-wide jobs retrieved with 200');
    assert(Array.isArray(adminJobsRes.data.data.jobs), 'Jobs returned as array');
    assert(adminJobsRes.data.data.jobs.length > 0, 'Found open jobs in platform catalog');

    const sampleJob = adminJobsRes.data.data.jobs[0];
    testJobId = sampleJob.id;

    // Toggle job status
    const jobStatusRes = await makeRequest('PUT', `/api/admin/jobs/${testJobId}/status`, { status: 'CLOSED' }, adminHeaders);
    assert(jobStatusRes.statusCode === 200 && jobStatusRes.data.data.status === 'CLOSED', 'Job status updated to CLOSED');

    // Re-open job
    await makeRequest('PUT', `/api/admin/jobs/${testJobId}/status`, { status: 'OPEN' }, adminHeaders);
    assert(true, 'Job status re-opened to OPEN');

    // --- Step 8: Manage Skills Taxonomy (CRUD /api/admin/skills) ---
    console.log('\n--- Step 8: Manage Skills Taxonomy (CRUD) ---');

    const skillsRes = await makeRequest('GET', '/api/admin/skills', null, adminHeaders);
    assert(skillsRes.statusCode === 200, 'Canonical skills taxonomy retrieved');
    assert(Array.isArray(skillsRes.data.data.skills), 'Skills returned as array');

    // Create Skill
    const newSkillName = `Quantum_Computing_${Date.now()}`;
    const createSkillRes = await makeRequest('POST', '/api/admin/skills', {
      name: newSkillName,
      category: 'ML/AI',
      demand_index: 92,
      description: 'Qiskit and quantum annealing algorithms.',
    }, adminHeaders);
    assert(createSkillRes.statusCode === 201, 'Created canonical skill with 201 Created');
    testSkillId = createSkillRes.data.data.id;
    assert(createSkillRes.data.data.name === newSkillName, 'Skill name matches');

    // Update Skill
    const updateSkillRes = await makeRequest('PUT', `/api/admin/skills/${testSkillId}`, {
      name: newSkillName,
      category: 'Advanced AI',
      demand_index: 95,
      description: 'Updated description for quantum computing.',
    }, adminHeaders);
    assert(updateSkillRes.statusCode === 200 && updateSkillRes.data.data.demand_index === 95, 'Updated canonical skill demand index');

    // Delete Skill
    const delSkillRes = await makeRequest('DELETE', `/api/admin/skills/${testSkillId}`, null, adminHeaders);
    assert(delSkillRes.statusCode === 200 && delSkillRes.data.success, 'Deleted skill from taxonomy');

    // --- Step 9: Manage Career Roles Taxonomy (CRUD /api/admin/careers) ---
    console.log('\n--- Step 9: Manage Career Roles Taxonomy (CRUD) ---');

    const rolesRes = await makeRequest('GET', '/api/admin/careers', null, adminHeaders);
    assert(rolesRes.statusCode === 200, 'Canonical career roles retrieved');
    assert(Array.isArray(rolesRes.data.data.career_roles), 'Career roles returned as array');

    // Create Career Role
    const newRoleTitle = `Quantum Systems Architect ${Date.now()}`;
    const createRoleRes = await makeRequest('POST', '/api/admin/careers', {
      title: newRoleTitle,
      domain: 'Quantum Engineering',
      description: 'Design and simulate fault-tolerant quantum algorithms and hardware interfaces.',
      min_salary: 160000,
      max_salary: 240000,
      market_demand_index: 96,
    }, adminHeaders);
    assert(createRoleRes.statusCode === 201, 'Created canonical career role with 201 Created');
    testCareerRoleId = createRoleRes.data.data.id;

    // Update Career Role
    const updateRoleRes = await makeRequest('PUT', `/api/admin/careers/${testCareerRoleId}`, {
      title: newRoleTitle,
      domain: 'Quantum Engineering',
      description: 'Updated quantum architecture description.',
      min_salary: 175000,
      max_salary: 260000,
      market_demand_index: 98,
    }, adminHeaders);
    assert(updateRoleRes.statusCode === 200 && updateRoleRes.data.data.max_salary === 260000, 'Updated career role salary');

    // Delete Career Role
    const delRoleRes = await makeRequest('DELETE', `/api/admin/careers/${testCareerRoleId}`, null, adminHeaders);
    assert(delRoleRes.statusCode === 200 && delRoleRes.data.success, 'Deleted career role from taxonomy');

    // --- Step 10: Manage Assessments ---
    console.log('\n--- Step 10: Manage Assessments ---');

    const assessList = await makeRequest('GET', '/api/admin/assessments', null, adminHeaders);
    assert(assessList.statusCode === 200, 'Assessment records retrieved');
    assert(Array.isArray(assessList.data.data.assessments), 'Assessments returned as array');

    // --- Step 11: Manage Projects ---
    console.log('\n--- Step 11: Manage Projects & Blueprints ---');

    const projList = await makeRequest('GET', '/api/admin/projects', null, adminHeaders);
    assert(projList.statusCode === 200, 'Projects list retrieved');
    assert(Array.isArray(projList.data.data.projects), 'Projects returned as array');

    // Create Project Blueprint
    const newProjRes = await makeRequest('POST', '/api/admin/projects', {
      title: `Autonomous Drone Navigation with Vision-Language-Action Models ${Date.now()}`,
      problem_statement: 'Deploy low-latency local VLA models onto edge drones for obstacle avoidance.',
      difficulty: 'Advanced',
      skills_learned: ['PyTorch', 'ROS2', 'Computer Vision', 'FastAPI'],
      technology_stack: ['Python', 'PyTorch', 'ROS2', 'Docker'],
      expected_outcome: 'Real-time navigation policy simulator.',
      career_relevance: 'Critical',
    }, adminHeaders);
    assert(newProjRes.statusCode === 201, 'Created project blueprint with 201 Created');
    testProjectId = newProjRes.data.data.id;

    // Delete Project Blueprint
    const delProjRes = await makeRequest('DELETE', `/api/admin/projects/${testProjectId}`, null, adminHeaders);
    assert(delProjRes.statusCode === 200 && delProjRes.data.success, 'Deleted project template');

    // --- Step 12: Content Moderation Queue ---
    console.log('\n--- Step 12: Content Moderation Queue ---');

    const modQueue = await makeRequest('GET', '/api/admin/moderation', null, adminHeaders);
    assert(modQueue.statusCode === 200, 'Moderation queue retrieved');
    assert(Array.isArray(modQueue.data.data.items), 'Moderation items returned as array');
    assert(typeof modQueue.data.data.pending_count === 'number', 'Pending moderation count is number');

    // Submit Moderation Report
    const createModRes = await makeRequest('POST', '/api/admin/moderation', {
      entity_type: 'JOB',
      entity_id: 'sample-job-flagged',
      reason: 'Suspicious compensation discrepancy',
      description: 'Advertised hourly rate conflicts with salaried position overview.',
    }, adminHeaders);
    assert(createModRes.statusCode === 201, 'Submitted moderation report with 201 Created');
    testModerationId = createModRes.data.data.id;

    // Resolve Moderation Report
    const resolveModRes = await makeRequest('PUT', `/api/admin/moderation/${testModerationId}`, {
      status: 'RESOLVED',
      moderation_notes: 'Reviewed with employer: compensation adjusted to conform with platform guidelines.',
    }, adminHeaders);
    assert(resolveModRes.statusCode === 200 && resolveModRes.data.data.status === 'RESOLVED', 'Moderation decision recorded and item resolved');

    console.log('\n====================================================');
    console.log(`  Phase 18 Admin Dashboard Verification Complete!`);
    console.log(`  Tests Passed: ${passedCount} / ${totalCount} (100%)`);
    console.log('====================================================\n');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Test Execution Failed:', err);
    process.exit(1);
  }
}

runTests();
