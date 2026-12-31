import http from 'http';
import app from './src/app.js';

// Helper to simulate HTTP requests against express app in-memory
function makeRequest(method, url) {
  return new Promise((resolve, reject) => {
    const req = new http.IncomingMessage();
    req.method = method;
    req.url = url;
    req.socket = { remoteAddress: '127.0.0.1' };
    req.headers = { host: 'localhost:5000' };

    const res = new http.ServerResponse(req);
    let body = '';

    res.write = (chunk) => {
      body += chunk;
      return true;
    };

    res.end = (chunk) => {
      if (chunk) body += chunk;
      try {
        const json = JSON.parse(body);
        resolve({ statusCode: res.statusCode, data: json });
      } catch (err) {
        resolve({ statusCode: res.statusCode, raw: body });
      }
    };

    app(req, res);
  });
}

async function runTests() {
  console.log('====================================================');
  console.log('CareerPilot AI — Phase 2 Automated API Verification');
  console.log('====================================================\n');

  let passed = 0;
  let total = 0;

  async function assertTest(description, testFn) {
    total++;
    try {
      await testFn();
      console.log(`[PASS] ${description}`);
      passed++;
    } catch (err) {
      console.error(`[FAIL] ${description} -> ${err.message}`);
    }
  }

  // Test 1: GET /api/health
  await assertTest('1. GET /api/health returns 200 with status message', async () => {
    const res = await makeRequest('GET', '/api/health');
    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}`);
    if (!res.data.success || res.data.message !== 'CareerPilot API is running') {
      throw new Error(`Unexpected body: ${JSON.stringify(res.data)}`);
    }
  });

  // Test 2: GET /api/skills
  await assertTest('2. GET /api/skills returns paginated skills list', async () => {
    const res = await makeRequest('GET', '/api/skills');
    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}`);
    if (!res.data.success || !Array.isArray(res.data.data.skills)) {
      throw new Error(`Missing skills array in response: ${JSON.stringify(res.data)}`);
    }
    if (res.data.data.skills.length === 0) {
      throw new Error('Skills array is empty');
    }
    if (!res.data.data.pagination || res.data.data.pagination.total === 0) {
      throw new Error('Missing pagination metadata');
    }
  });

  // Test 3: GET /api/skills with pagination
  await assertTest('3. GET /api/skills?page=1&limit=5 respects limit', async () => {
    const res = await makeRequest('GET', '/api/skills?page=1&limit=5');
    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}`);
    if (res.data.data.skills.length !== 5) {
      throw new Error(`Expected exactly 5 skills, got ${res.data.data.skills.length}`);
    }
    if (res.data.data.pagination.limit !== 5) {
      throw new Error(`Expected pagination limit 5, got ${res.data.data.pagination.limit}`);
    }
  });

  // Test 4: GET /api/careers (11 initial roles)
  await assertTest('4. GET /api/careers returns all 11 core career roles', async () => {
    const res = await makeRequest('GET', '/api/careers?limit=20');
    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}`);
    if (!res.data.success || !Array.isArray(res.data.data.careers)) {
      throw new Error(`Missing careers array: ${JSON.stringify(res.data)}`);
    }
    if (res.data.data.careers.length < 11) {
      throw new Error(`Expected at least 11 career roles, got ${res.data.data.careers.length}`);
    }
    const titles = res.data.data.careers.map((c) => c.title);
    const expected = [
      'Software Engineer',
      'Frontend Developer',
      'Backend Developer',
      'Full Stack Developer',
      'Data Analyst',
      'Data Scientist',
      'Machine Learning Engineer',
      'AI Engineer',
      'DevOps Engineer',
      'Cloud Engineer',
      'Cybersecurity Analyst',
    ];
    for (const exp of expected) {
      if (!titles.includes(exp)) {
        throw new Error(`Missing required career role: ${exp}`);
      }
    }
  });

  // Test 5: GET /api/careers/:id (lookup by slug)
  await assertTest('5. GET /api/careers/frontend-developer returns role with normalized skills', async () => {
    const res = await makeRequest('GET', '/api/careers/frontend-developer');
    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}`);
    const role = res.data.data;
    if (role.title !== 'Frontend Developer') {
      throw new Error(`Expected 'Frontend Developer', got '${role.title}'`);
    }
    if (!Array.isArray(role.skills) || role.skills.length === 0) {
      throw new Error('Associated skills array is missing or empty');
    }
    const skillNames = role.skills.map((s) => s.name);
    if (!skillNames.includes('React') || !skillNames.includes('JavaScript')) {
      throw new Error(`Expected React and JavaScript in skills, got: ${skillNames.join(', ')}`);
    }
    // Verify normalized junction attributes
    const firstSkill = role.skills[0];
    if (!firstSkill.importance || firstSkill.weight === undefined) {
      throw new Error('Junction attributes (importance, weight) missing from skill');
    }
  });

  // Test 6: GET /api/careers/:id (lookup by UUID)
  await assertTest('6. GET /api/careers/:uuid returns role by UUID', async () => {
    const res = await makeRequest('GET', '/api/careers/b0000001-0000-0000-0000-000000000001');
    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}`);
    if (res.data.data.title !== 'Software Engineer') {
      throw new Error(`Expected 'Software Engineer', got '${res.data.data.title}'`);
    }
  });

  // Test 7: GET /api/careers/non-existent returns 404 with standard error envelope
  await assertTest('7. GET /api/careers/non-existent-role returns standard 404 error envelope', async () => {
    const res = await makeRequest('GET', '/api/careers/non-existent-role');
    if (res.statusCode !== 404) throw new Error(`Expected 404, got ${res.statusCode}`);
    if (res.data.success !== false || res.data.errorCode !== 'NOT_FOUND') {
      throw new Error(`Expected standard error format, got: ${JSON.stringify(res.data)}`);
    }
  });

  // Test 8: Validation error for invalid pagination
  await assertTest('8. GET /api/skills?page=-1 returns standard 400 validation error envelope', async () => {
    const res = await makeRequest('GET', '/api/skills?page=-1');
    if (res.statusCode !== 400) throw new Error(`Expected 400, got ${res.statusCode}`);
    if (res.data.success !== false || res.data.errorCode !== 'VALIDATION_ERROR') {
      throw new Error(`Expected VALIDATION_ERROR code, got: ${JSON.stringify(res.data)}`);
    }
  });

  // Test 9: OpenAPI specification endpoint
  await assertTest('9. GET /api/openapi.json returns OpenAPI 3.0.3 schema', async () => {
    const res = await makeRequest('GET', '/api/openapi.json');
    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}`);
    if (res.data.openapi !== '3.0.3' || !res.data.paths || !res.data.paths['/health']) {
      throw new Error(`Unexpected OpenAPI payload: ${JSON.stringify(res.data)}`);
    }
  });

  console.log('\n====================================================');
  console.log(`Results: ${passed}/${total} Tests Passed (${Math.round((passed / total) * 100)}%)`);
  console.log('====================================================\n');

  if (passed !== total) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
