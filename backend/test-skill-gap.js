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
  console.log('  CareerPilot AI - Phase 9 Skill Gap Analysis Tests');
  console.log('====================================================\n');

  try {
    // --- Step 1: User Registration & Student Setup ---
    console.log('--- Step 1: Register Student & Setup Candidate Skills ---');
    const studentEmail = `student.gap.${Date.now()}@university.edu`;
    const regRes = await makeRequest('POST', '/api/auth/register', {
      email: studentEmail,
      password: 'Password@123',
      fullName: 'Aria Data Architect',
      role: 'STUDENT',
    });
    assert(regRes.statusCode === 201, 'Student user registered successfully');
    const studentToken = regRes.data.data.accessToken;

    // Fetch existing skills from catalog
    const skillsRes = await makeRequest('GET', '/api/skills?limit=50');
    assert(skillsRes.statusCode === 200, 'Catalog skills retrieved');
    const catalogSkills = skillsRes.data.data.skills;
    const pythonSkill = catalogSkills.find((s) => s.name === 'Python');
    const pandasSkill = catalogSkills.find((s) => s.name === 'Pandas & NumPy');
    assert(pythonSkill && pandasSkill, 'Found Python and Pandas & NumPy in catalog');

    // Onboard Student Profile
    const profileUpdate = await makeRequest(
      'PUT',
      '/api/profile',
      {
        full_name: 'Aria Data Architect',
        college: 'MIT School of Computing',
        degree: 'Bachelor of Technology',
        branch: 'Computer Science & AI',
        graduation_year: 2026,
        current_year: 'Senior',
        experience_level: 'Entry-level',
        interested_domains: ['AI & Machine Learning', 'Data & Analytics'],
        preferred_roles: ['Machine Learning Engineer', 'Data Scientist'],
        work_preference: 'Hybrid',
      },
      { authorization: `Bearer ${studentToken}` }
    );
    assert(profileUpdate.statusCode === 200, 'Student profile onboarded');

    // Add student skills: Python (Advanced) and Pandas & NumPy (Intermediate)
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

    const addPandas = await makeRequest(
      'POST',
      '/api/profile/skills',
      {
        skillId: pandasSkill.id,
        proficiencyLevel: 'Intermediate',
      },
      { authorization: `Bearer ${studentToken}` }
    );
    assert(addPandas.statusCode === 201, 'Added Pandas & NumPy skill with Intermediate proficiency');

    // Select Target Career Role: Machine Learning Engineer
    const targetRoleSlug = 'machine-learning-engineer';
    const selectRoleRes = await makeRequest(
      'POST',
      '/api/career/select',
      { career_role_id: targetRoleSlug },
      { authorization: `Bearer ${studentToken}` }
    );
    assert(selectRoleRes.statusCode === 200, 'Target career role set to Machine Learning Engineer');

    // --- Step 2: RBAC and Security Checks ---
    console.log('\n--- Step 2: Security & RBAC Guard Checks ---');
    const unauthGaps = await makeRequest('GET', '/api/skills/gaps');
    assert(unauthGaps.statusCode === 401, 'Unauthenticated GET /api/skills/gaps rejected with 401');

    const recruiterEmail = `recruiter.${Date.now()}@hiring.com`;
    const recReg = await makeRequest('POST', '/api/auth/register', {
      email: recruiterEmail,
      password: 'Password@123',
      fullName: 'Tech Recruiter',
      role: 'RECRUITER',
    });
    const recruiterToken = recReg.data.data.accessToken;

    const recruiterGaps = await makeRequest(
      'GET',
      '/api/skills/gaps',
      null,
      { authorization: `Bearer ${recruiterToken}` }
    );
    assert(recruiterGaps.statusCode === 403, 'Recruiter role rejected from student skill gap route with 403');

    // --- Step 3: GET /api/skills/gaps ---
    console.log('\n--- Step 3: Skill Gap Analysis Engine (GET /api/skills/gaps) ---');
    const gapRes = await makeRequest(
      'GET',
      '/api/skills/gaps',
      null,
      { authorization: `Bearer ${studentToken}` }
    );
    assert(gapRes.statusCode === 200, 'GET /api/skills/gaps returns 200 OK');
    const gapData = gapRes.data.data;

    // Verify Target Role
    assert(
      gapData.target_role.slug === 'machine-learning-engineer',
      'Target role identified as Machine Learning Engineer',
      gapData.target_role.slug
    );

    // Verify Overall Match Percentage
    assert(
      typeof gapData.overall_match === 'number' && gapData.overall_match >= 0 && gapData.overall_match <= 100,
      'Overall skill match percentage calculated correctly',
      `Match: ${gapData.overall_match}%`
    );

    // Verify Stats
    assert(gapData.stats.total_required > 0, 'Required skills count > 0');
    assert(gapData.stats.matched_count > 0, 'Matched skills count > 0');
    assert(gapData.stats.gap_count > 0, 'Missing/Gap skills count > 0');

    // Verify Grouped Gaps: Critical (🔴), High (🟠), Medium (🟡), Matched (🟢)
    const { critical, high, medium, matched } = gapData.grouped_gaps;
    assert(Array.isArray(critical), 'Critical gaps array present');
    assert(Array.isArray(high), 'High gaps array present');
    assert(Array.isArray(medium), 'Medium gaps array present');
    assert(Array.isArray(matched), 'Matched skills array present');

    // Candidate has Advanced Python, ML Engineer requires Advanced Python -> Must be in matched
    const matchedNames = matched.map((s) => s.skill_name);
    assert(matchedNames.includes('Python'), 'Python correctly identified in MATCHED (🟢) group');

    // PyTorch is Critical and candidate has not added PyTorch -> Must be in Critical (🔴)
    const criticalNames = critical.map((s) => s.skill_name);
    assert(criticalNames.includes('PyTorch'), 'PyTorch correctly identified in CRITICAL (🔴) gaps');

    // Docker and MLOps are High importance -> Must be in High (🟠)
    const highNames = high.map((s) => s.skill_name);
    assert(
      highNames.includes('Docker') || highNames.includes('MLOps') || highNames.includes('FastAPI'),
      'Docker / MLOps correctly identified in HIGH (🟠) gaps'
    );

    // Verify Prioritized Missing Skills (1..N order)
    const prioritized = gapData.prioritized_missing_skills;
    assert(prioritized.length > 0, 'Prioritized missing skills list generated');
    assert(prioritized[0].priority_rank === 1, 'First prioritized item has rank 1');
    assert(prioritized[0].gap_severity === 'Critical', 'First prioritized item is Critical severity');
    assert(prioritized[0].why_recommended && prioritized[0].why_recommended.length > 10, 'Item contains industry rationale explanation');
    assert(prioritized[0].action_advice && prioritized[0].action_advice.length > 10, 'Item contains actionable advice');

    // Verify Comparison Matrix
    const matrix = gapData.comparison_matrix;
    assert(Array.isArray(matrix) && matrix.length >= 5, 'Comparison matrix contains all required skills');
    const pythonMatrix = matrix.find((m) => m.skill_name === 'Python');
    assert(
      pythonMatrix && pythonMatrix.current_proficiency === 'Advanced' && pythonMatrix.status === 'MATCHED',
      'Comparison matrix accurately reflects current vs required proficiency for Python'
    );

    // --- Step 4: Role-Switching in Skill Gaps ---
    console.log('\n--- Step 4: Dynamic Querying for Other Roles ---');
    const dataScientistRole = catalogSkills; // we can query with role slug
    const dsGapRes = await makeRequest(
      'GET',
      '/api/skills/gaps?career_role_id=data-scientist',
      null,
      { authorization: `Bearer ${studentToken}` }
    );
    assert(dsGapRes.statusCode === 200, 'GET /api/skills/gaps?career_role_id=data-scientist returns 200');
    assert(
      dsGapRes.data.data.target_role.slug === 'data-scientist',
      'Target role switched dynamically to Data Scientist'
    );

    // --- Step 5: Interactive Skill Graph Engine (GET /api/skills/graph) ---
    console.log('\n--- Step 5: Skill Graph Engine (GET /api/skills/graph) ---');
    const graphRes = await makeRequest(
      'GET',
      '/api/skills/graph',
      null,
      { authorization: `Bearer ${studentToken}` }
    );
    assert(graphRes.statusCode === 200, 'GET /api/skills/graph returns 200 OK');
    const graphData = graphRes.data.data;

    assert(Array.isArray(graphData.nodes) && graphData.nodes.length > 0, 'Graph nodes array present');
    assert(Array.isArray(graphData.edges) && graphData.edges.length > 0, 'Graph edges array present');

    // Check Layers: Level 0 (Career), Level 1 (Core), Level 2 (Advanced), Level 3 (Prerequisites)
    const { level_0, level_1, level_2, level_3 } = graphData.layers;
    assert(level_0.length === 1, 'Layer 0 contains exactly 1 Career Root Node');
    assert(level_1.length > 0, 'Layer 1 contains Core Skill nodes');
    assert(level_3.length > 0, 'Layer 3 contains Prerequisite nodes');

    // Check Graph Node Attributes
    const rootNode = level_0[0];
    assert(rootNode.type === 'career' && rootNode.level === 0, 'Root node is of type career at level 0');

    // Check Directed Edges
    const coreEdges = graphData.edges.filter((e) => e.relationship_type === 'requires_core');
    const prereqEdges = graphData.edges.filter((e) => e.relationship_type === 'prerequisite_for');
    assert(coreEdges.length > 0, 'Edges exist from Career -> Core Skills (requires_core)');
    assert(prereqEdges.length > 0, 'Edges exist from Prerequisites -> Skills (prerequisite_for)');

    // Summary checks
    assert(graphData.summary.total_nodes === graphData.nodes.length, 'Summary matches total nodes');
    assert(graphData.summary.total_edges === graphData.edges.length, 'Summary matches total edges');

    console.log('\n====================================================');
    console.log(`  All Phase 9 Skill Gap Analysis Tests Passed! (${passedCount}/${totalCount})`);
    console.log('====================================================\n');

    process.exit(0);
  } catch (err) {
    console.error('Test execution failed with error:', err);
    process.exit(1);
  }
}

runTests();
