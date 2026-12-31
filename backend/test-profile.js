process.env.NODE_ENV = 'test';
import http from 'http';
import app from './src/app.js';
import { SEED_SKILLS } from './src/config/seedData.js';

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

    if (body) {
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
      const setCookie = res.getHeader('set-cookie');
      try {
        const json = JSON.parse(responseBody);
        resolve({ statusCode: res.statusCode, data: json, setCookie });
      } catch (err) {
        resolve({ statusCode: res.statusCode, raw: responseBody, setCookie });
      }
    };

    app(req, res);
  });
}

let passedCount = 0;
let totalCount = 0;

function assert(condition, testName, details = '') {
  totalCount++;
  if (condition) {
    console.log(`  ✓ PASS: ${testName}`);
    passedCount++;
  } else {
    console.error(`  ✗ FAIL: ${testName} ${details ? `(${details})` : ''}`);
  }
}

async function runProfileTests() {
  console.log('\n======================================================');
  console.log('  CareerPilot AI — Phase 4 Profile & Onboarding Tests');
  console.log('======================================================\n');

  try {
    // 1. Unauthenticated profile access
    console.log('--- Test Suite 1: Authentication & Authorization Safeguards ---');
    const unauthRes = await makeRequest('GET', '/api/profile');
    assert(unauthRes.statusCode === 401, 'Unauthenticated GET /api/profile returns 401 Unauthorized');

    // 2. Register Student
    const studentEmail = `student_${Date.now()}@university.edu`;
    const regRes = await makeRequest('POST', '/api/auth/register', {
      email: studentEmail,
      password: 'Password@123',
      fullName: 'Alex Chen',
      role: 'STUDENT',
    });
    assert(regRes.statusCode === 201, 'Register student candidate succeeds (201)');
    const studentToken = regRes.data?.data?.accessToken;

    // 3. Register Recruiter
    const recruiterEmail = `recruiter_${Date.now()}@techhire.io`;
    const recRegRes = await makeRequest('POST', '/api/auth/register', {
      email: recruiterEmail,
      password: 'Password@123',
      fullName: 'Sarah Recruiter',
      role: 'RECRUITER',
      companyName: 'Acme AI Corp',
    });
    assert(recRegRes.statusCode === 201, 'Register recruiter succeeds (201)');
    const recruiterToken = recRegRes.data?.data?.accessToken;

    // 4. Recruiter denied student profile access
    const recProfileRes = await makeRequest('GET', '/api/profile', null, {
      authorization: `Bearer ${recruiterToken}`,
    });
    assert(recProfileRes.statusCode === 403, 'Recruiter accessing student profile returns 403 Forbidden');

    console.log('\n--- Test Suite 2: Student Profile Retrieval & Updates ---');
    // 5. Initial GET /api/profile
    const initProfile = await makeRequest('GET', '/api/profile', null, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(initProfile.statusCode === 200, 'GET /api/profile succeeds (200)');
    assert(initProfile.data?.data?.full_name === 'Alex Chen', 'Initial profile returns registered student name');
    assert(Array.isArray(initProfile.data?.data?.skills), 'Initial profile includes skills array');

    // 6. Complete Profile Update (Onboarding Steps 1, 2, 3)
    const updatePayload = {
      fullName: 'Alexander Chen',
      location: 'San Francisco, CA',
      college: 'UC Berkeley',
      degree: 'B.S.',
      branch: 'Computer Science',
      graduationYear: 2026,
      currentYear: 'Senior / 4th Year',
      experienceLevel: 'Student / Fresher',
      interestedDomains: ['Artificial Intelligence', 'Full Stack Engineering'],
      preferredRoles: ['Full Stack Developer', 'AI Engineer'],
      preferredLocations: ['San Francisco, CA', 'Remote'],
      workPreference: 'Hybrid',
      onboardingCompleted: true,
    };

    const updateRes = await makeRequest('PUT', '/api/profile', updatePayload, {
      authorization: `Bearer ${studentToken}`,
    });

    assert(updateRes.statusCode === 200, 'PUT /api/profile updates profile data successfully (200)');
    assert(updateRes.data?.data?.college === 'UC Berkeley', 'College field updated to UC Berkeley');
    assert(updateRes.data?.data?.degree === 'B.S.', 'Degree field updated to B.S.');
    assert(updateRes.data?.data?.onboarding_completed === true, 'onboarding_completed is set to true');
    assert(Array.isArray(updateRes.data?.data?.interested_domains), 'interested_domains returned as array');

    console.log('\n--- Test Suite 3: Normalized Student Skills CRUD ---');
    // Pick two canonical skills
    const jsSkill = SEED_SKILLS.find(s => s.name === 'JavaScript');
    const pythonSkill = SEED_SKILLS.find(s => s.name === 'Python');

    // 7. Add Skill 1 (JavaScript - Advanced)
    const addSkill1 = await makeRequest('POST', '/api/profile/skills', {
      skillId: jsSkill.id,
      proficiencyLevel: 'Advanced',
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(addSkill1.statusCode === 201, 'POST /api/profile/skills adds skill (201 Created)');
    assert(addSkill1.data?.data?.name === 'JavaScript', 'Added skill has name JavaScript');
    assert(addSkill1.data?.data?.proficiencyLevel === 'Advanced', 'Proficiency level is Advanced');
    const jsSkillEntryId = addSkill1.data?.data?.id;

    // 8. Prevent Duplicate Skill
    const duplicateAdd = await makeRequest('POST', '/api/profile/skills', {
      skillId: jsSkill.id,
      proficiencyLevel: 'Intermediate',
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(duplicateAdd.statusCode === 409, 'Duplicate skill addition rejected with 409 Conflict');

    // 9. Invalid Skill ID
    const invalidSkill = await makeRequest('POST', '/api/profile/skills', {
      skillId: '99999999-9999-9999-9999-999999999999',
      proficiencyLevel: 'Beginner',
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(invalidSkill.statusCode === 400, 'Invalid skill ID rejected with 400 Bad Request');

    // 10. Add Skill 2 (Python - Intermediate)
    const addSkill2 = await makeRequest('POST', '/api/profile/skills', {
      skillId: pythonSkill.id,
      proficiencyLevel: 'Intermediate',
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(addSkill2.statusCode === 201, 'Add second skill (Python) succeeds (201)');
    const pythonSkillEntryId = addSkill2.data?.data?.id;

    // 11. Profile includes both added skills
    const profileAfterSkills = await makeRequest('GET', '/api/profile', null, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(profileAfterSkills.data?.data?.skills?.length === 2, 'Profile returns 2 added skills in skills array');

    // 12. Update Skill Proficiency (PUT /api/profile/skills/:id)
    const updateSkillRes = await makeRequest('PUT', `/api/profile/skills/${pythonSkillEntryId}`, {
      proficiencyLevel: 'Expert',
    }, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(updateSkillRes.statusCode === 200, 'PUT /api/profile/skills/:id updates proficiency to Expert (200)');
    assert(updateSkillRes.data?.data?.proficiencyLevel === 'Expert', 'Proficiency level updated to Expert');

    // 13. Delete Skill (DELETE /api/profile/skills/:id)
    const deleteSkillRes = await makeRequest('DELETE', `/api/profile/skills/${jsSkillEntryId}`, null, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(deleteSkillRes.statusCode === 200, 'DELETE /api/profile/skills/:id deletes skill (200)');

    // 14. Verify Skill removed
    const profileAfterDelete = await makeRequest('GET', '/api/profile', null, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(profileAfterDelete.data?.data?.skills?.length === 1, 'Profile now contains 1 skill after deletion');
    assert(profileAfterDelete.data?.data?.skills?.[0]?.name === 'Python', 'Remaining skill is Python');

    // 14b. Public Shareable Portfolio (Unauthenticated GET /api/profile/public/:id)
    const studentProfileId = profileAfterDelete.data?.data?.id;
    const publicRes = await makeRequest('GET', `/api/profile/public/${studentProfileId}`);
    assert(publicRes.statusCode === 200, 'Unauthenticated GET /api/profile/public/:id returns 200 OK');
    assert(publicRes.data?.data?.full_name === 'Alexander Chen', 'Public portfolio exposes student name');
    assert(publicRes.data?.data?.skills?.[0]?.name === 'Python', 'Public portfolio includes logged skills');
    assert(publicRes.data?.data?.email === undefined, 'Public portfolio does NOT leak student email');
    assert(publicRes.data?.data?.user_id === undefined, 'Public portfolio does NOT leak internal user_id');

    const missingPublicRes = await makeRequest('GET', '/api/profile/public/00000000-0000-0000-0000-000000000000');
    assert(missingPublicRes.statusCode === 404, 'Unknown public portfolio ID returns 404 Not Found');

    // 15. Profile Picture Upload & Removal (POST/DELETE /api/profile/avatar)
    const server = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    try {
      const { port } = server.address();
      const baseUrl = `http://127.0.0.1:${port}`;

      // 15a. Reject non-image upload
      const badForm = new FormData();
      badForm.append('avatar', new Blob(['not an image'], { type: 'text/plain' }), 'malware.txt');
      const badUpload = await fetch(`${baseUrl}/api/profile/avatar`, {
        method: 'POST',
        headers: { authorization: `Bearer ${studentToken}` },
        body: badForm,
      });
      assert(badUpload.status === 400, 'Rejects non-image avatar upload with 400');

      // 15b. Upload valid 1x1 PNG avatar
      const pngBytes = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        'base64'
      );
      const goodForm = new FormData();
      goodForm.append('avatar', new Blob([pngBytes], { type: 'image/png' }), 'avatar.png');
      const uploadRes = await fetch(`${baseUrl}/api/profile/avatar`, {
        method: 'POST',
        headers: { authorization: `Bearer ${studentToken}` },
        body: goodForm,
      });
      const uploadJson = await uploadRes.json();
      assert(uploadRes.status === 200, 'POST /api/profile/avatar uploads valid PNG (200)');
      const uploadedUrl = uploadJson?.data?.avatar_url;
      assert(
        typeof uploadedUrl === 'string' && uploadedUrl.startsWith('/uploads/avatars/'),
        'Avatar URL points to /uploads/avatars/'
      );

      // 15c. Verify static image fetch + /api/auth/me exposes avatarUrl
      const imgFetch = await fetch(`${baseUrl}${uploadedUrl}`);
      assert(imgFetch.status === 200, 'Uploaded avatar image is statically served (200)');

      const meRes = await makeRequest('GET', '/api/auth/me', null, {
        authorization: `Bearer ${studentToken}`,
      });
      assert(meRes.data?.data?.user?.avatarUrl === uploadedUrl, 'GET /api/auth/me exposes updated avatarUrl');

      // 15d. Delete avatar cleans up profile & file
      const removeRes = await makeRequest('DELETE', '/api/profile/avatar', null, {
        authorization: `Bearer ${studentToken}`,
      });
      assert(removeRes.statusCode === 200, 'DELETE /api/profile/avatar removes avatar (200)');
      assert(removeRes.data?.data?.avatar_url === null, 'Avatar URL cleared to null');
    } finally {
      server.closeAllConnections?.();
      await new Promise((resolve) => server.close(resolve));
    }

    console.log('\n======================================================');
    console.log(`  Tests Passed: ${passedCount} / ${totalCount}`);
    console.log('======================================================\n');

    if (passedCount === totalCount) {
      console.log('🎉 ALL PHASE 4 BACKEND & PROFILE TESTS PASSED PERFECTLY!\n');
    } else {
      console.error(`❌ ${totalCount - passedCount} TESTS FAILED.`);
      process.exitCode = 1;
    }
  } catch (error) {
    console.error('Fatal test error:', error);
    process.exit(1);
  }
}

runProfileTests();
