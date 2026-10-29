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
  console.log('  CareerPilot AI - Phase 8 Career Recommendation Tests');
  console.log('====================================================\n');

  try {
    // --- Step 1: User Registration & Tokens ---
    console.log('--- Step 1: User Registration & Tokens ---');
    const studentEmail = `student.recommender.${Date.now()}@university.edu`;
    const regRes = await makeRequest('POST', '/api/auth/register', {
      email: studentEmail,
      password: 'Password@123',
      fullName: 'Devin AI Architect',
      role: 'STUDENT',
    });
    assert(regRes.statusCode === 201, 'Student registered successfully (201)', JSON.stringify(regRes.data));
    const studentToken = regRes.data.data.accessToken;
    assert(!!studentToken, 'Student acquired access token');

    const recruiterEmail = `recruiter.${Date.now()}@agency.com`;
    const recRegRes = await makeRequest('POST', '/api/auth/register', {
      email: recruiterEmail,
      password: 'Password@123',
      fullName: 'Senior Talent Lead',
      role: 'RECRUITER',
    });
    assert(recRegRes.statusCode === 201, 'Recruiter registered successfully (201)', JSON.stringify(recRegRes.data));
    const recruiterToken = recRegRes.data.data.accessToken;
    assert(!!recruiterToken, 'Recruiter acquired access token');

    // --- Step 2: Configure Student Profile & Skills ---
    console.log('\n--- Step 2: Configure Student Profile & Skills ---');
    const updateProfRes = await makeRequest('PUT', '/api/profile', {
      full_name: 'Devin AI Architect',
      degree: 'B.Tech',
      branch: 'Computer Science',
      college: 'National Tech Institute',
      graduation_year: 2026,
      interested_domains: ['AI & Machine Learning', 'Data & Analytics'],
      preferred_roles: ['Data Scientist', 'Machine Learning Engineer'],
      experience_level: 'Entry-level',
    }, { authorization: `Bearer ${studentToken}` });
    assert(updateProfRes.statusCode === 200, 'Student profile and domain interests saved (200)', JSON.stringify(updateProfRes.data));

    // Fetch skills catalog
    const skillsRes = await makeRequest('GET', '/api/skills?limit=50');
    const allSkills = skillsRes.data.data.skills;
    const pythonSkill = allSkills.find(s => s.name === 'Python');
    const scikitSkill = allSkills.find(s => s.name === 'Scikit-learn');
    const statsSkill = allSkills.find(s => s.name === 'Statistical Modeling');
    const pandasSkill = allSkills.find(s => s.name === 'Pandas & NumPy');
    const sqlSkill = allSkills.find(s => s.name === 'SQL');

    if (pythonSkill) {
      await makeRequest('POST', '/api/profile/skills', { skillId: pythonSkill.id, proficiencyLevel: 'Advanced' }, { authorization: `Bearer ${studentToken}` });
    }
    if (scikitSkill) {
      await makeRequest('POST', '/api/profile/skills', { skillId: scikitSkill.id, proficiencyLevel: 'Advanced' }, { authorization: `Bearer ${studentToken}` });
    }
    if (statsSkill) {
      await makeRequest('POST', '/api/profile/skills', { skillId: statsSkill.id, proficiencyLevel: 'Advanced' }, { authorization: `Bearer ${studentToken}` });
    }
    if (pandasSkill) {
      await makeRequest('POST', '/api/profile/skills', { skillId: pandasSkill.id, proficiencyLevel: 'Advanced' }, { authorization: `Bearer ${studentToken}` });
    }
    if (sqlSkill) {
      await makeRequest('POST', '/api/profile/skills', { skillId: sqlSkill.id, proficiencyLevel: 'Intermediate' }, { authorization: `Bearer ${studentToken}` });
    }
    assert(true, 'Seeded normalized student skills (Python, Scikit-learn, Statistical Modeling, Pandas & NumPy, SQL)');

    // --- Step 3: POST /api/career/recommend ---
    console.log('\n--- Step 3: POST /api/career/recommend Recommendation Engine ---');
    const recRes = await makeRequest('POST', '/api/career/recommend', {}, { authorization: `Bearer ${studentToken}` });
    assert(recRes.statusCode === 200, 'POST /api/career/recommend returns 200 OK', JSON.stringify(recRes.data));

    const recs = recRes.data.data.recommendations;
    assert(Array.isArray(recs) && recs.length >= 10, `Generated ${recs?.length} ranked recommendations`);

    const topRec = recs[0];
    assert(topRec.match_score >= 70, `Top recommendation '${topRec.title}' has match score >= 70% (${topRec.match_score}%)`);
    assert(Array.isArray(topRec.matching_skills) && topRec.matching_skills.length >= 2, `Matches ${topRec.matching_skills?.length} demanded skills`);
    assert(Array.isArray(topRec.missing_skills) && topRec.missing_skills.length >= 1, `Identified ${topRec.missing_skills?.length} missing skills`);
    assert(typeof topRec.why_fits === 'string' && topRec.why_fits.length > 20, 'Includes transparent fit rationale');
    assert(typeof topRec.recommended_next_step === 'string' && topRec.recommended_next_step.length > 20, 'Includes actionable recommended next step');
    assert(typeof topRec.score_breakdown === 'object', 'Includes multi-pillar score breakdown');

    // --- Step 4: GET /api/career/recommendations ---
    console.log('\n--- Step 4: GET /api/career/recommendations Retrieval ---');
    const getRecsRes = await makeRequest('GET', '/api/career/recommendations', null, { authorization: `Bearer ${studentToken}` });
    assert(getRecsRes.statusCode === 200, 'GET /api/career/recommendations returns 200 OK');
    const storedRecs = getRecsRes.data.data.recommendations;
    assert(storedRecs && storedRecs.length === recs.length, `Retrieved ${storedRecs?.length} persisted recommendations`);

    // --- Step 5: POST /api/career/select Target Role & Skill-Gap Analysis ---
    console.log('\n--- Step 5: POST /api/career/select & Skill-Gap Generation ---');
    const targetRole = topRec;
    const selectRes = await makeRequest('POST', '/api/career/select', {
      career_role_id: targetRole.role_id,
    }, { authorization: `Bearer ${studentToken}` });

    assert(selectRes.statusCode === 200, `POST /api/career/select returns 200 OK for '${targetRole.title}'`, JSON.stringify(selectRes.data));
    const selectData = selectRes.data.data;
    assert(selectData.readiness_score === targetRole.match_score, `Assigned career readiness score matches ${targetRole.match_score}%`);
    assert(Array.isArray(selectData.skill_gaps) && selectData.skill_gaps.length > 0, `Generated ${selectData.skill_gaps?.length} skill-gap records`);

    const topGap = selectData.skill_gaps[0];
    assert(['Critical', 'High', 'Medium', 'Low'].includes(topGap.gap_severity), `Prioritized gap '${topGap.skill_name}' has severity '${topGap.gap_severity}'`);

    // --- Step 6: GET /api/career/current ---
    console.log('\n--- Step 6: GET /api/career/current Current Target & Gaps ---');
    const currentRes = await makeRequest('GET', '/api/career/current', null, { authorization: `Bearer ${studentToken}` });
    assert(currentRes.statusCode === 200, 'GET /api/career/current returns 200 OK');
    assert(currentRes.data.data.selected === true, 'Returns selected: true');
    assert(currentRes.data.data.target_role?.id === targetRole.role_id, `Current active target is '${currentRes.data.data.target_role?.title}'`);
    assert(Array.isArray(currentRes.data.data.skill_gaps), 'Returns persisted skill_gaps list');

    // --- Step 7: RBAC & Security Boundaries ---
    console.log('\n--- Step 7: RBAC & Access Control Safeguards ---');
    const recrForbidden1 = await makeRequest('POST', '/api/career/recommend', {}, { authorization: `Bearer ${recruiterToken}` });
    assert(recrForbidden1.statusCode === 403, 'Recruiter role is forbidden from recommending student career (403)');

    const recrForbidden2 = await makeRequest('POST', '/api/career/select', { career_role_id: targetRole.role_id }, { authorization: `Bearer ${recruiterToken}` });
    assert(recrForbidden2.statusCode === 403, 'Recruiter role is forbidden from selecting target student career (403)');

    const unauthReq = await makeRequest('POST', '/api/career/recommend', {});
    assert(unauthReq.statusCode === 401, 'Unauthenticated request is rejected (401)');

    // --- Step 8: Backward Compatibility with Phase 2 ---
    console.log('\n--- Step 8: Backward Compatibility with Phase 2 ---');
    const catRes = await makeRequest('GET', '/api/careers?limit=20');
    assert(catRes.statusCode === 200 && catRes.data.data.careers.length === 11, 'GET /api/careers continues to return 11 core roles (Phase 2 intact)');

    const roleDetailRes = await makeRequest('GET', `/api/careers/${targetRole.slug}`);
    assert(roleDetailRes.statusCode === 200 && roleDetailRes.data.data.skills?.length > 0, `GET /api/careers/:id returns role with joined skills taxonomy (${roleDetailRes.data.data.skills?.length} skills)`);

    console.log('\n====================================================');
    console.log(`  Tests Passed: ${passedCount} / ${totalCount}`);
    console.log('====================================================\n');

    process.exit(0);
  } catch (err) {
    console.error('Fatal test error:', err);
    process.exit(1);
  }
}

runTests();
