process.env.NODE_ENV = 'test';
import http from 'http';
import app from './src/app.js';
import { query } from './src/config/db.js';
import { parseResumeText } from './src/utils/resumeParser.js';
import { calculateJobMatch } from './src/services/jobService.js';
import { resolveTargetCareerRole, computeSkillGaps } from './src/services/skillGapService.js';
import { calculateLocalRecommendations } from './src/services/careerRecommendationService.js';
import { uploadResumeFile } from './src/controllers/resume.controller.js';
import { uploadResume } from './src/middleware/upload.js';
import { SEED_CAREER_ROLES } from './src/config/seedData.js';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
const failures = [];

function assert(condition, name, details = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${name}`);
  } else {
    failedTests++;
    const errMsg = `  ✗ FAIL: ${name} ${details ? `(${details})` : ''}`;
    console.error(errMsg);
    failures.push({ name, details });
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
      const setCookie = res.getHeader('set-cookie');
      const responseHeaders = res.getHeaders ? res.getHeaders() : {};

      try {
        const json = JSON.parse(responseBody);
        resolve({
          statusCode: res.statusCode,
          data: json,
          headers: responseHeaders,
          setCookie,
        });
      } catch (err) {
        resolve({
          statusCode: res.statusCode,
          raw: responseBody,
          headers: responseHeaders,
          setCookie,
        });
      }
    };

    app(req, res);
  });
}

async function runSecurityAndTestingPass() {
  console.log('========================================================================');
  console.log('  CareerPilot AI — Comprehensive Security, API, & AI Testing Pass       ');
  console.log('========================================================================\n');

  const timestamp = Date.now();
  const testStudentEmail = `sec_student_${timestamp}@careerpilot.ai`;
  const testRecruiterEmail = `sec_recruiter_${timestamp}@careerpilot.ai`;
  const testPassword = 'Password123!';

  let studentToken = '';
  let studentUser = null;
  let recruiterToken = '';
  let recruiterUser = null;
  let adminToken = '';
  let createdJobId = '';
  let createdAppId = '';

  // ===========================================================================
  // SECTION 1: AUTHENTICATION & AUTHORIZATION
  // ===========================================================================
  console.log('--- SECTION 1: Authentication & Authorization ---');

  // 1.1 Register Student (HTTP 201)
  const regStudentRes = await makeRequest('POST', '/api/auth/register', {
    email: testStudentEmail,
    password: testPassword,
    fullName: 'Security Test Student',
    role: 'STUDENT',
  });
  assert(regStudentRes.statusCode === 201, 'Student registration returns HTTP 201 Created');
  assert(regStudentRes.data?.data?.user?.email === testStudentEmail, 'Registered user email matches input');
  studentToken = regStudentRes.data?.data?.accessToken;
  studentUser = regStudentRes.data?.data?.user;
  assert(Boolean(studentToken), 'Registration issues valid JWT accessToken');

  // 1.2 Register Recruiter (HTTP 201)
  const regRecruiterRes = await makeRequest('POST', '/api/auth/register', {
    email: testRecruiterEmail,
    password: testPassword,
    fullName: 'Security Test Recruiter',
    role: 'RECRUITER',
  });
  assert(regRecruiterRes.statusCode === 201, 'Recruiter registration returns HTTP 201 Created');
  recruiterToken = regRecruiterRes.data?.data?.accessToken;
  recruiterUser = regRecruiterRes.data?.data?.user;
  assert(Boolean(recruiterToken), 'Recruiter registration issues valid JWT accessToken');

  // 1.3 Login with Wrong Password (HTTP 401 Unauthorized)
  const badLoginRes = await makeRequest('POST', '/api/auth/login', {
    email: testStudentEmail,
    password: 'WrongPassword999!',
  });
  assert(badLoginRes.statusCode === 401, 'Login with incorrect password returns HTTP 401 Unauthorized');
  assert(badLoginRes.data?.errorCode === 'INVALID_CREDENTIALS', 'Returns errorCode INVALID_CREDENTIALS');

  // 1.4 Login with Valid Password (HTTP 200 OK)
  const goodLoginRes = await makeRequest('POST', '/api/auth/login', {
    email: testStudentEmail,
    password: testPassword,
  });
  assert(goodLoginRes.statusCode === 200, 'Login with valid credentials returns HTTP 200 OK');
  assert(Boolean(goodLoginRes.data?.data?.accessToken), 'Login returns fresh JWT accessToken');

  // 1.5 Access Protected Route with Valid Token (HTTP 200 OK)
  const validAccessRes = await makeRequest('GET', '/api/protected-test', null, {
    authorization: `Bearer ${studentToken}`,
  });
  assert(validAccessRes.statusCode === 200, 'Access protected route with valid JWT returns HTTP 200 OK');

  // 1.6 Access Protected Route Without Token (HTTP 401 Unauthorized)
  const noTokenRes = await makeRequest('GET', '/api/protected-test', null);
  assert(noTokenRes.statusCode === 401, 'Access protected route without token returns HTTP 401');

  // 1.7 Access Protected Route with Malformed Token (HTTP 401 Unauthorized)
  const malformedTokenRes = await makeRequest('GET', '/api/protected-test', null, {
    authorization: 'Bearer not-a-valid-jwt-token-string',
  });
  assert(malformedTokenRes.statusCode === 401, 'Access protected route with malformed token returns HTTP 401');

  // 1.8 Admin Login (Default Seed Admin)
  const adminLoginRes = await makeRequest('POST', '/api/auth/login', {
    email: 'admin@careerpilot.ai',
    password: 'Admin@12345',
  });
  assert(adminLoginRes.statusCode === 200, 'Default Seed Admin logged in successfully (HTTP 200)');
  adminToken = adminLoginRes.data?.data?.accessToken;

  // ===========================================================================
  // SECTION 2: ROLE-BASED ACCESS CONTROL (RBAC)
  // ===========================================================================
  console.log('\n--- SECTION 2: Role-Based Access Control (RBAC) ---');

  // 2.1 Student forbidden from Recruiter endpoint (HTTP 403 Forbidden)
  const studentRecruiterAccess = await makeRequest('GET', '/api/recruiter-only', null, {
    authorization: `Bearer ${studentToken}`,
  });
  assert(studentRecruiterAccess.statusCode === 403, 'Student accessing recruiter route returns HTTP 403 Forbidden');
  assert(studentRecruiterAccess.data?.errorCode === 'FORBIDDEN', 'Error code is FORBIDDEN');

  // 2.2 Student forbidden from Admin dashboard (HTTP 403 Forbidden)
  const studentAdminAccess = await makeRequest('GET', '/api/admin/dashboard', null, {
    authorization: `Bearer ${studentToken}`,
  });
  assert(studentAdminAccess.statusCode === 403, 'Student accessing admin dashboard returns HTTP 403 Forbidden');

  // 2.3 Recruiter forbidden from Admin dashboard (HTTP 403 Forbidden)
  const recruiterAdminAccess = await makeRequest('GET', '/api/admin/dashboard', null, {
    authorization: `Bearer ${recruiterToken}`,
  });
  assert(recruiterAdminAccess.statusCode === 403, 'Recruiter accessing admin dashboard returns HTTP 403 Forbidden');

  // 2.4 Recruiter allowed on Recruiter endpoint (HTTP 200 OK)
  const recruiterValidAccess = await makeRequest('GET', '/api/recruiter-only', null, {
    authorization: `Bearer ${recruiterToken}`,
  });
  assert(recruiterValidAccess.statusCode === 200, 'Recruiter accessing recruiter route returns HTTP 200 OK');

  // 2.5 Admin allowed on Admin dashboard (HTTP 200 OK)
  const adminValidAccess = await makeRequest('GET', '/api/admin/dashboard', null, {
    authorization: `Bearer ${adminToken}`,
  });
  assert(adminValidAccess.statusCode === 200, 'Admin accessing admin dashboard returns HTTP 200 OK');

  // ===========================================================================
  // SECTION 3: VALIDATION CHECKS (HTTP 400 BAD REQUEST)
  // ===========================================================================
  console.log('\n--- SECTION 3: Input Validation (HTTP 400 Bad Request) ---');

  // 3.1 Missing Email in Registration
  const missingEmailRes = await makeRequest('POST', '/api/auth/register', {
    password: testPassword,
    fullName: 'Missing Email User',
  });
  assert(missingEmailRes.statusCode === 400, 'Registration missing email returns HTTP 400 Bad Request');
  assert(missingEmailRes.data?.errorCode === 'VALIDATION_ERROR', 'ErrorCode is VALIDATION_ERROR');

  // 3.2 Malformed Email Format
  const badEmailRes = await makeRequest('POST', '/api/auth/register', {
    email: 'not-an-email-at-all',
    password: testPassword,
    fullName: 'Invalid Email User',
  });
  assert(badEmailRes.statusCode === 400, 'Registration with invalid email format returns HTTP 400');

  // 3.3 Weak Password
  const weakPasswordRes = await makeRequest('POST', '/api/auth/register', {
    email: `weak_${timestamp}@careerpilot.ai`,
    password: '123',
    fullName: 'Weak Password User',
  });
  assert(weakPasswordRes.statusCode === 400, 'Registration with weak password (< 8 chars) returns HTTP 400');

  // 3.4 Invalid Application Status
  const badStatusRes = await makeRequest(
    'POST',
    '/api/applications',
    {
      company_name: 'Acme Corp',
      role_title: 'Software Engineer',
      status: 'INVALID_STATUS_CODE',
    },
    { authorization: `Bearer ${studentToken}` }
  );
  assert(badStatusRes.statusCode === 400, 'Creating application with invalid status returns HTTP 400');

  // 3.5 Missing Required Fields for Job Application
  const missingFieldsApp = await makeRequest(
    'POST',
    '/api/applications',
    {
      notes: 'No company name or role title provided',
    },
    { authorization: `Bearer ${studentToken}` }
  );
  assert(missingFieldsApp.statusCode === 400, 'Creating application without company_name returns HTTP 400');

  // ===========================================================================
  // SECTION 4: RATE LIMITING & BRUTE-FORCE DEFENSE
  // ===========================================================================
  console.log('\n--- SECTION 4: Rate Limiting & Brute-Force Defense ---');

  // Test rate limiting on testLimiter endpoint (max 2 requests allowed)
  const rlReq1 = await makeRequest('GET', '/api/rate-limit-test');
  assert(rlReq1.statusCode === 200, 'Rate limiter test: Request 1 allowed (HTTP 200)');

  const rlReq2 = await makeRequest('GET', '/api/rate-limit-test');
  assert(rlReq2.statusCode === 200, 'Rate limiter test: Request 2 allowed (HTTP 200)');

  const rlReq3 = await makeRequest('GET', '/api/rate-limit-test');
  assert(rlReq3.statusCode === 429, 'Rate limiter test: Request 3 triggers rate limit (HTTP 429 Too Many Requests)');
  assert(
    rlReq3.data?.errorCode === 'TOO_MANY_REQUESTS' || rlReq3.data?.message?.includes('Rate limit'),
    'Rate limit error returns structured message'
  );

  // ===========================================================================
  // SECTION 5: FILE UPLOAD SECURITY
  // ===========================================================================
  console.log('\n--- SECTION 5: File Upload Security ---');

  // 5.1 Missing File Rejection
  const missingFileRes = await new Promise((resolve) => {
    const reqMock = { user: { id: studentUser.id, email: studentUser.email, role: 'STUDENT' } };
    const resMock = {
      statusCode: 200,
      status(code) { this.statusCode = code; return this; },
      json(payload) { resolve({ statusCode: this.statusCode, data: payload }); },
    };
    uploadResumeFile(reqMock, resMock, (err) => resolve({ statusCode: 500, error: err }));
  });
  assert(missingFileRes.statusCode === 400, 'Resume upload rejects missing file payload with HTTP 400 Bad Request');
  assert(missingFileRes.data?.errorCode === 'BAD_REQUEST', 'Returns BAD_REQUEST errorCode for missing file');

  // 5.2 Test File Filter for Prohibited Executables
  const rejectedExts = ['.exe', '.bat', '.js', '.sh', '.py'];
  let allBlocked = true;
  for (const ext of rejectedExts) {
    const fakeFile = { originalname: `malicious_script${ext}`, mimetype: 'application/octet-stream' };
    uploadResume.fileFilter({}, fakeFile, (err, accepted) => {
      if (!err || accepted) allBlocked = false;
    });
  }
  assert(allBlocked, 'File upload filter strictly prohibits executable and script extensions (.exe, .bat, .js, .sh, .py)');

  // 5.3 Test File Filter for Allowed Extensions
  let pdfAllowed = false;
  const validPdfFile = { originalname: 'resume.pdf', mimetype: 'application/pdf' };
  uploadResume.fileFilter({}, validPdfFile, (err, accepted) => {
    if (!err && accepted) pdfAllowed = true;
  });
  assert(pdfAllowed, 'File upload filter permits valid PDF resumes (.pdf / application/pdf)');

  let docxAllowed = false;
  const validDocxFile = {
    originalname: 'resume.docx',
    mimetype: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  };
  uploadResume.fileFilter({}, validDocxFile, (err, accepted) => {
    if (!err && accepted) docxAllowed = true;
  });
  assert(docxAllowed, 'File upload filter permits valid Word resumes (.docx)');

  // ===========================================================================
  // SECTION 6: DATABASE OPERATIONS & SQL INJECTION DEFENSE
  // ===========================================================================
  console.log('\n--- SECTION 6: Database Operations & SQL Injection Defense ---');

  // 6.1 SQL Injection string in Job Search
  const sqliJobRes = await makeRequest(
    'GET',
    `/api/jobs?keyword=${encodeURIComponent("' OR '1'='1 --")}`,
    null,
    { authorization: `Bearer ${studentToken}` }
  );
  assert(sqliJobRes.statusCode === 200, "SQL injection query \"' OR '1'='1 --\" safely handled without 500 error");
  assert(Array.isArray(sqliJobRes.data?.data?.jobs), 'Returns standard sanitized result jobs array');

  // 6.2 SQL Injection string in Drop Table attack
  const sqliDropRes = await makeRequest(
    'GET',
    `/api/jobs?keyword=${encodeURIComponent("'; DROP TABLE users; --")}`,
    null,
    { authorization: `Bearer ${studentToken}` }
  );
  assert(sqliDropRes.statusCode === 200, "SQL drop table payload \"'; DROP TABLE users; --\" safely sanitized");

  // 6.3 Verify users table still intact after injection attempt
  const usersCheck = await query('SELECT * FROM users');
  assert(usersCheck.rows.length >= 3, 'Database tables preserved intact (SQL injection strictly prevented)');

  // 6.4 Application CRUD Operations
  // Create (POST)
  const createAppRes = await makeRequest(
    'POST',
    '/api/applications',
    {
      company_name: 'Security Shield Inc',
      role_title: 'Security Operations Engineer',
      status: 'APPLIED',
      notes: 'Applied via company portal',
    },
    { authorization: `Bearer ${studentToken}` }
  );
  assert(createAppRes.statusCode === 201, 'POST /api/applications creates new record with HTTP 201 Created');
  createdAppId = createAppRes.data?.data?.id;
  assert(Boolean(createdAppId), 'Application record assigned unique ID');

  // Read (GET /:id)
  const getAppRes = await makeRequest('GET', `/api/applications/${createdAppId}`, null, {
    authorization: `Bearer ${studentToken}`,
  });
  assert(getAppRes.statusCode === 200, 'GET /api/applications/:id retrieves created application (HTTP 200)');
  assert(getAppRes.data?.data?.company_name === 'Security Shield Inc', 'Retrieved company name matches');

  // Update (PUT /:id)
  const updateAppRes = await makeRequest(
    'PUT',
    `/api/applications/${createdAppId}`,
    { status: 'INTERVIEW', notes: 'Passed preliminary screening' },
    { authorization: `Bearer ${studentToken}` }
  );
  assert(updateAppRes.statusCode === 200, 'PUT /api/applications/:id updates status to INTERVIEW (HTTP 200)');
  assert(updateAppRes.data?.data?.status === 'INTERVIEW', 'Application status updated to INTERVIEW');

  // Delete (DELETE /:id)
  const deleteAppRes = await makeRequest('DELETE', `/api/applications/${createdAppId}`, null, {
    authorization: `Bearer ${studentToken}`,
  });
  assert(deleteAppRes.statusCode === 200, 'DELETE /api/applications/:id deletes record (HTTP 200)');

  // Verify deletion (GET /:id -> HTTP 404)
  const getDeletedAppRes = await makeRequest('GET', `/api/applications/${createdAppId}`, null, {
    authorization: `Bearer ${studentToken}`,
  });
  assert(getDeletedAppRes.statusCode === 404, 'Deleted application returns HTTP 404 Not Found');

  // ===========================================================================
  // SECTION 7: JOB MATCHING & SEMANTIC SCORING
  // ===========================================================================
  console.log('\n--- SECTION 7: Job Matching & Semantic Scoring Engine ---');

  // 7.1 Setup student profile and target role
  await query(
    `INSERT INTO student_profiles (user_id, full_name, target_career, experience_level, work_preference)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (user_id) DO UPDATE 
     SET target_career = $3, experience_level = $4, work_preference = $5`,
    [studentUser.id, 'Security Test Student', 'Machine Learning Engineer', 'Intermediate', 'Remote']
  );

  // 7.2 Recruiter creates job with skills
  const createJobRes = await makeRequest(
    'POST',
    '/api/recruiter/jobs',
    {
      title: 'Senior Machine Learning Scientist',
      department: 'AI Research',
      location: 'Remote',
      work_mode: 'Remote',
      job_type: 'Full-time',
      experience_level: 'Mid-level',
      salary_min: 140000,
      salary_max: 180000,
      description: 'Lead generative AI model training and evaluation in distributed cloud clusters.',
      skills: [
        { skill_name: 'Python', importance: 'Critical', required_proficiency: 'Advanced' },
        { skill_name: 'PyTorch', importance: 'Critical', required_proficiency: 'Advanced' },
        { skill_name: 'Docker', importance: 'High', required_proficiency: 'Intermediate' },
      ],
    },
    { authorization: `Bearer ${recruiterToken}` }
  );
  assert(createJobRes.statusCode === 201, 'Recruiter creates job with HTTP 201 Created');
  createdJobId = createJobRes.data?.data?.id || createJobRes.data?.data?.job?.id;
  assert(Boolean(createdJobId), 'Created job assigned unique UUID');

  // 7.3 Run Semantic Match
  const matchRes = await makeRequest('POST', `/api/jobs/${createdJobId}/match`, null, {
    authorization: `Bearer ${studentToken}`,
  });
  assert(matchRes.statusCode === 200, 'POST /api/jobs/:id/match returns HTTP 200 OK');
  assert(typeof matchRes.data?.data?.match_score === 'number', 'Match score is numeric');
  assert(Array.isArray(matchRes.data?.data?.matching_skills), 'Returns matching_skills array');
  assert(Array.isArray(matchRes.data?.data?.missing_skills), 'Returns missing_skills array');
  assert(typeof matchRes.data?.data?.recommendation === 'string', 'Returns explainable recommendation label');

  // ===========================================================================
  // SECTION 8: HTTP STATUS CODES EXPLICIT COVERAGE
  // ===========================================================================
  console.log('\n--- SECTION 8: Explicit HTTP Status Codes Coverage ---');

  // 8.1 HTTP 200 OK
  const test200 = await makeRequest('GET', '/api/skills');
  assert(test200.statusCode === 200, 'HTTP 200 OK verified on GET /api/skills');

  // 8.2 HTTP 201 Created
  const uniqueEmail = `code201_${timestamp}@careerpilot.ai`;
  const test201 = await makeRequest('POST', '/api/auth/register', {
    email: uniqueEmail,
    password: testPassword,
    fullName: 'Code 201 User',
  });
  assert(test201.statusCode === 201, 'HTTP 201 Created verified on POST /api/auth/register');

  // 8.3 HTTP 400 Bad Request
  const test400 = await makeRequest('POST', '/api/auth/login', {});
  assert(test400.statusCode === 400, 'HTTP 400 Bad Request verified on validation failure');

  // 8.4 HTTP 401 Unauthorized
  const test401 = await makeRequest('GET', '/api/protected-test');
  assert(test401.statusCode === 401, 'HTTP 401 Unauthorized verified on unauthenticated access');

  // 8.5 HTTP 403 Forbidden
  const test403 = await makeRequest('GET', '/api/admin/dashboard', null, {
    authorization: `Bearer ${studentToken}`,
  });
  assert(test403.statusCode === 403, 'HTTP 403 Forbidden verified on role violation');

  // 8.6 HTTP 404 Not Found
  const test404 = await makeRequest('GET', '/api/non-existent-endpoint-xyz');
  assert(test404.statusCode === 404, 'HTTP 404 Not Found verified on non-existent route');

  // 8.7 HTTP 409 Conflict (Duplicate Registration)
  const test409 = await makeRequest('POST', '/api/auth/register', {
    email: testStudentEmail, // duplicate
    password: testPassword,
    fullName: 'Duplicate User',
  });
  assert(test409.statusCode === 409, 'HTTP 409 Conflict verified on duplicate email registration');
  assert(test409.data?.errorCode === 'DUPLICATE_EMAIL', 'Returns DUPLICATE_EMAIL errorCode');

  // 8.8 HTTP 429 Too Many Requests
  const test429 = await makeRequest('GET', '/api/rate-limit-test');
  assert(test429.statusCode === 429, 'HTTP 429 Too Many Requests verified via rate limiting middleware');

  // 8.9 HTTP 500 Internal Server Error
  const test500 = await makeRequest('GET', '/api/error-test');
  assert(test500.statusCode === 500, 'HTTP 500 Internal Server Error verified via centralized errorHandler');
  assert(test500.data?.errorCode === 'INTERNAL_SERVER_ERROR', '500 error response returns INTERNAL_SERVER_ERROR');

  // ===========================================================================
  // SECTION 9: AI EDGE CASES & ROBUSTNESS
  // ===========================================================================
  console.log('\n--- SECTION 9: AI Edge Cases & Robustness ---');

  // 9.1 Invalid Resume Text
  const emptyResumeParsed = parseResumeText('');
  assert(
    emptyResumeParsed.name === '' && emptyResumeParsed.skills.length === 0,
    'AI Resume: Empty string handled safely without throwing exceptions'
  );

  const nullResumeParsed = parseResumeText(null);
  assert(
    nullResumeParsed.email === '' && Array.isArray(nullResumeParsed.education),
    'AI Resume: Null input handled safely with standardized empty schema'
  );

  // 9.2 Missing Profile
  let missingProfileCaught = false;
  try {
    const studentContext = { profile: null, skills: new Map() };
    const matchOnMissing = calculateJobMatch(studentContext, { title: 'Test Job' }, []);
    if (matchOnMissing === null) missingProfileCaught = true;
  } catch (err) {
    missingProfileCaught = false;
  }
  assert(missingProfileCaught, 'Job Match AI: Safely returns null without throwing when student profile is missing');

  // 9.3 Empty Skills on Student Profile
  const emptySkillsContext = {
    profile: {
      target_career: 'Software Engineer',
      experience_level: 'Entry-level',
      work_preference: 'Remote',
      preferred_roles: ['Software Engineer'],
    },
    skills: new Map(), // Student has 0 skills
  };
  const matchWithEmptySkills = calculateJobMatch(
    emptySkillsContext,
    { title: 'Software Engineer', career_role_title: 'Software Engineer', experience_level: 'Entry-level' },
    [
      { skill_name: 'Python', required_proficiency: 'Intermediate', importance: 'Critical' },
      { skill_name: 'SQL', required_proficiency: 'Intermediate', importance: 'High' },
    ]
  );
  assert(
    matchWithEmptySkills !== null && typeof matchWithEmptySkills.match_score === 'number',
    'Job Match AI: Handles student with 0 skills safely (no divide-by-zero)'
  );
  assert(
    matchWithEmptySkills.missing_skills.length === 2 && matchWithEmptySkills.matching_skills.length === 0,
    'Job Match AI: Accurately identifies 100% missing skills when student skills are empty'
  );

  // Career recommendation engine with empty candidate skills
  const emptyRecInput = {
    profile: { id: 'test-empty', target_career: 'Backend Developer' },
    skills: [],
    interests: { preferred_roles: ['Backend Developer'], interested_domains: ['Web Development'] },
  };
  const emptyRecs = calculateLocalRecommendations(emptyRecInput, SEED_CAREER_ROLES.slice(0, 3));
  assert(
    Array.isArray(emptyRecs) && emptyRecs.length > 0,
    'Career Recommender AI: Produces valid recommendations when candidate skills list is empty'
  );

  // 9.4 Unknown Career Role
  const unknownRoleResult = await resolveTargetCareerRole(
    { id: 'test-profile-unknown', target_career: 'Unknown Role 12345' },
    'completely-unknown-role-slug-9999'
  );
  assert(
    unknownRoleResult && unknownRoleResult.title,
    'Skill Gap AI: Unknown career role safely falls back to canonical benchmark role'
  );

  const unknownGaps = await computeSkillGaps(
    studentUser.id,
    'completely-unknown-role-slug-9999'
  );
  assert(
    unknownGaps && (typeof unknownGaps.overall_match === 'number' || typeof unknownGaps.stats?.readiness_score === 'number'),
    'Skill Gap AI: Computes valid skill readiness score for resolved role'
  );

  // 9.5 Malformed Job Description
  const malformedJob = {
    title: null,
    career_role_title: null,
    description: null, // null description
    experience_level: null,
    work_mode: null,
    location: null,
  };
  let malformedHandled = false;
  try {
    const malformedMatch = calculateJobMatch(emptySkillsContext, malformedJob, []);
    if (malformedMatch && typeof malformedMatch.match_score === 'number') {
      malformedHandled = true;
    }
  } catch (err) {
    malformedHandled = false;
  }
  assert(malformedHandled, 'Job Match AI: Safely handles job with null/undefined description and attributes');

  // ===========================================================================
  // SECTION 10: SECURITY HEADERS, SECRETS & XSS DEFENSE
  // ===========================================================================
  console.log('\n--- SECTION 10: Security Headers, Secrets & XSS Defense ---');

  // 10.1 Helmet Security Headers
  const helmetCheck = await makeRequest('GET', '/api/health');
  assert(
    helmetCheck.headers['x-content-type-options'] === 'nosniff',
    'Helmet: X-Content-Type-Options: nosniff header present'
  );
  assert(
    helmetCheck.headers['cross-origin-resource-policy'] === 'cross-origin',
    'Helmet: Cross-Origin-Resource-Policy header configured'
  );

  // 10.2 CORS Headers
  const corsCheck = await makeRequest('GET', '/api/health', null, {
    origin: 'http://localhost:5173',
  });
  assert(
    corsCheck.headers['access-control-allow-origin'] === 'http://localhost:5173',
    'CORS: Access-Control-Allow-Origin header reflects allowed client origin'
  );
  assert(
    corsCheck.headers['access-control-allow-credentials'] === 'true',
    'CORS: Access-Control-Allow-Credentials: true configured'
  );

  // 10.3 Secrets Protection (Password hashes never leaked)
  const meRes = await makeRequest('GET', '/api/auth/me', null, {
    authorization: `Bearer ${studentToken}`,
  });
  assert(
    meRes.data?.data?.user?.password === undefined && meRes.data?.data?.user?.password_hash === undefined,
    'Secrets: User profile endpoints strictly omit password and password_hash'
  );

  const loginSecretsCheck = goodLoginRes.data?.data?.user;
  assert(
    loginSecretsCheck?.password === undefined && loginSecretsCheck?.password_hash === undefined,
    'Secrets: Login response strictly omits password and password_hash'
  );

  const adminUsersCheck = await makeRequest('GET', '/api/admin/users', null, {
    authorization: `Bearer ${adminToken}`,
  });
  const usersList = adminUsersCheck.data?.data?.users || [];
  const anyLeakedPassword = usersList.some((u) => u.password !== undefined || u.password_hash !== undefined);
  assert(!anyLeakedPassword, 'Secrets: Admin user management API strictly omits password hashes');

  // 10.4 XSS / Script Injection in user input
  const xssName = '<script>alert("xss")</script> Jane Doe';
  const xssRegisterRes = await makeRequest('POST', '/api/auth/register', {
    email: `xss_${timestamp}@careerpilot.ai`,
    password: testPassword,
    fullName: xssName,
  });
  assert(xssRegisterRes.statusCode === 201, 'XSS script tag in user input processed safely as raw string');
  assert(xssRegisterRes.data?.data?.user?.fullName === xssName, 'Stored and retrieved string without executing');

  // ===========================================================================
  // SUMMARY REPORT
  // ===========================================================================
  console.log('\n========================================================================');
  console.log('  Comprehensive Security, Testing, & AI Verification Summary            ');
  console.log('========================================================================');
  console.log(`  Total Tests Run : ${totalTests}`);
  console.log(`  Passed          : ${passedTests}`);
  console.log(`  Failed          : ${failedTests}`);
  console.log(`  Success Rate    : ${Math.round((passedTests / totalTests) * 100)}%`);

  if (failures.length > 0) {
    console.log('\n  Failures:');
    failures.forEach((f) => console.log(`    - ${f.name} ${f.details ? `(${f.details})` : ''}`));
    process.exit(1);
  } else {
    console.log('\n  🎉 ALL SECURITY, API, AI, AND BACKEND TESTS PASSED WITH ZERO ERRORS!');
    console.log('========================================================================\n');
  }
}

runSecurityAndTestingPass().catch((err) => {
  console.error('Fatal test execution error:', err);
  process.exit(1);
});
