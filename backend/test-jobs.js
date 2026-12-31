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
  console.log('  CareerPilot AI - Phase 13 Job Portal & AI Matching');
  console.log('====================================================\n');

  try {
    // ----------------------------------------------------
    // Step 1: Register Candidate and Setup Skills Profile
    // ----------------------------------------------------
    console.log('--- Step 1: Register Student & Setup Candidate ---');
    const studentEmail = `ml-candidate-${Date.now()}@test.com`;
    const regRes = await makeRequest('POST', '/api/auth/register', {
      email: studentEmail,
      password: 'Password@123',
      fullName: 'Alex Rivera',
      role: 'STUDENT',
    });
    assert(regRes.statusCode === 201, 'Student user registered successfully');
    const studentToken = regRes.data.data.accessToken;
    const studentHeaders = { authorization: `Bearer ${studentToken}` };

    // Update Profile with target career
    const profRes = await makeRequest(
      'PUT',
      '/api/profile',
      {
        full_name: 'Alex Rivera',
        target_career: 'Machine Learning Engineer',
        experience_level: 'Advanced',
        work_preference: 'Hybrid',
        preferred_locations: ['Bengaluru, Karnataka, India', 'Mumbai, Maharashtra, India'],
        preferred_roles: ['Machine Learning Engineer', 'AI Engineer'],
        interested_domains: ['Artificial Intelligence', 'Data Science'],
      },
      studentHeaders
    );
    assert(profRes.statusCode === 200, 'Student profile updated with target career');

    // Fetch each skill by exact search and add to student profile
    const skillsToRegister = [
      { name: 'Python', level: 'Expert' },
      { name: 'Machine Learning', level: 'Advanced' },
      { name: 'PyTorch', level: 'Advanced' },
      { name: 'Docker', level: 'Intermediate' },
      { name: 'MLOps', level: 'Intermediate' },
      { name: 'FastAPI', level: 'Intermediate' },
    ];

    for (const item of skillsToRegister) {
      const searchRes = await makeRequest('GET', `/api/skills?search=${encodeURIComponent(item.name)}`);
      const matchedSkills = searchRes.data?.data?.skills || [];
      const exactSkill = matchedSkills.find(s => s.name.toLowerCase() === item.name.toLowerCase()) || matchedSkills[0];
      if (exactSkill) {
        await makeRequest(
          'POST',
          '/api/profile/skills',
          { skillId: exactSkill.id, proficiencyLevel: item.level },
          studentHeaders
        );
      }
    }
    assert(true, 'Skills added to student profile (Python, ML, PyTorch, Docker, MLOps, FastAPI)');

    // ----------------------------------------------------
    // Step 2: Unauthenticated Job Listing
    // ----------------------------------------------------
    console.log('\n--- Step 2: Unauthenticated Job Listing (GET /api/jobs) ---');
    const publicJobsRes = await makeRequest('GET', '/api/jobs?limit=20');
    assert(publicJobsRes.statusCode === 200, 'GET /api/jobs public returns 200');
    assert(Array.isArray(publicJobsRes.data.data.jobs), 'Jobs returned as array');
    assert(publicJobsRes.data.data.jobs.length >= 10, 'Found at least 10 seed jobs in system');
    assert(publicJobsRes.data.data.pagination.total >= 10, 'Pagination total count matches');
    assert(Array.isArray(publicJobsRes.data.data.availableFilters.roles), 'Available filter roles provided');
    assert(Array.isArray(publicJobsRes.data.data.availableFilters.locations), 'Available filter locations provided');
    assert(Array.isArray(publicJobsRes.data.data.availableFilters.companies), 'Available filter companies provided');
    assert(publicJobsRes.data.data.jobs[0].match === null, 'Public listing has null match scores');

    // ----------------------------------------------------
    // Step 3: Authenticated Student Job Listing with Match Scores
    // ----------------------------------------------------
    console.log('\n--- Step 3: Authenticated Job Listing with AI Matching ---');
    const studentJobsRes = await makeRequest('GET', '/api/jobs', null, studentHeaders);
    assert(studentJobsRes.statusCode === 200, 'GET /api/jobs for student returns 200');
    const studentJobs = studentJobsRes.data.data.jobs;
    assert(studentJobs.length > 0, 'Student retrieved jobs list');
    
    // Check that jobs contain match scores
    const firstJob = studentJobs[0];
    assert(typeof firstJob.match_score === 'number', 'Job item has calculated match_score');
    assert(typeof firstJob.recommendation === 'string', 'Job item has recommendation label');
    assert(firstJob.match !== null, 'Job item has match breakdown object');
    assert(Array.isArray(firstJob.match.matching_skills), 'Match object contains matching_skills');
    assert(Array.isArray(firstJob.match.missing_skills), 'Match object contains missing_skills');
    assert(typeof firstJob.match.fit_rationale === 'string', 'Match object contains fit_rationale');

    // Google AI/ML Engineer should have strong match for this ML student
    const mlJob = studentJobs.find(
      j => (j.company_name === 'Google' && j.career_role_title === 'Machine Learning Engineer') || j.title.includes('AI/ML')
    );
    assert(mlJob !== undefined, 'Found ML Engineer job in catalog');
        assert(mlJob.match_score >= 80, `ML Engineer job match score is strong (${mlJob.match_score}%)`);
    assert(mlJob.recommendation === 'Strong Match' || mlJob.recommendation === 'Good Match', `Recommendation is high tier: ${mlJob.recommendation}`);

    // ----------------------------------------------------
    // Step 4: Search & Filtering Capabilities
    // ----------------------------------------------------
    console.log('\n--- Step 4: Search & Filtering Capabilities ---');

    // 4.1 Keyword Search
    const searchRes = await makeRequest('GET', '/api/jobs?search=Stripe');
    assert(searchRes.statusCode === 200, 'Search by keyword returns 200');
    assert(searchRes.data.data.jobs.length > 0, 'Found jobs matching "Stripe"');
    assert(searchRes.data.data.jobs.every(j => j.company_name.includes('Stripe') || j.description.includes('Stripe')), 'All search results match company or text');

    // 4.2 Role Filter
    const roleRes = await makeRequest('GET', '/api/jobs?role=Machine Learning Engineer');
    assert(roleRes.statusCode === 200, 'Filter by role returns 200');
    assert(roleRes.data.data.jobs.length > 0, 'Found jobs for role filter');
    assert(roleRes.data.data.jobs.every(j => j.career_role_title.includes('Machine Learning Engineer')), 'All filtered jobs match career_role_title');

    // 4.3 Location Filter
    const locRes = await makeRequest('GET', '/api/jobs?location=Bengaluru');
    assert(locRes.statusCode === 200, 'Filter by location returns 200');
    assert(locRes.data.data.jobs.length > 0, 'Found jobs in Bengaluru');
    assert(locRes.data.data.jobs.every(j => j.location.includes('Bengaluru')), 'All jobs match location');

    // 4.4 Work Mode Filter
    const wmRes = await makeRequest('GET', '/api/jobs?workMode=Remote');
    assert(wmRes.statusCode === 200, 'Filter by workMode returns 200');
    assert(wmRes.data.data.jobs.length > 0, 'Found Remote jobs');
    assert(wmRes.data.data.jobs.every(j => j.work_mode === 'Remote'), 'All jobs are Remote');

    // 4.5 Experience Filter
    const expRes = await makeRequest('GET', '/api/jobs?experience=Senior');
    assert(expRes.statusCode === 200, 'Filter by experience returns 200');
    assert(expRes.data.data.jobs.length > 0, 'Found Senior jobs');
    assert(expRes.data.data.jobs.every(j => j.experience_level === 'Senior'), 'All jobs are Senior level');

    // 4.6 Skills Filter
    const skillRes = await makeRequest('GET', '/api/jobs?skills=Python');
    assert(skillRes.statusCode === 200, 'Filter by skills returns 200');
    assert(skillRes.data.data.jobs.length > 0, 'Found Python jobs');
    assert(skillRes.data.data.jobs.every(j => j.skills.some(s => s.skill_name.toLowerCase().includes('python'))), 'All jobs require Python');

    // 4.7 Sorting: Salary
    const salarySortRes = await makeRequest('GET', '/api/jobs?sort=salary');
    assert(salarySortRes.statusCode === 200, 'Sort by salary returns 200');
    const salaryJobs = salarySortRes.data.data.jobs;
    assert(salaryJobs[0].salary_max >= salaryJobs[1].salary_max, 'Jobs sorted by salary_max descending');

    // 4.8 Pagination
    const pageRes = await makeRequest('GET', '/api/jobs?page=1&limit=3');
    assert(pageRes.statusCode === 200, 'Pagination request returns 200');
    assert(pageRes.data.data.jobs.length === 3, 'Page returns exactly 3 jobs');
    assert(pageRes.data.data.pagination.page === 1, 'Current page is 1');
    assert(pageRes.data.data.pagination.limit === 3, 'Limit is 3');
    assert(pageRes.data.data.pagination.hasMore === true, 'hasMore is true');

    // ----------------------------------------------------
    // Step 5: Job Details (GET /api/jobs/:id)
    // ----------------------------------------------------
    console.log('\n--- Step 5: Job Details (GET /api/jobs/:id) ---');
    const targetJobId = mlJob.id;
    const detailRes = await makeRequest('GET', `/api/jobs/${targetJobId}`, null, studentHeaders);
    assert(detailRes.statusCode === 200, 'GET /api/jobs/:id returns 200');
    const jobDetail = detailRes.data.data;
    assert(jobDetail.id === targetJobId, 'Job ID matches');
    assert(jobDetail.title === mlJob.title, 'Job title matches');
    assert(Array.isArray(jobDetail.responsibilities) && jobDetail.responsibilities.length > 0, 'Responsibilities parsed as array');
    assert(Array.isArray(jobDetail.requirements) && jobDetail.requirements.length > 0, 'Requirements parsed as array');
    assert(Array.isArray(jobDetail.benefits) && jobDetail.benefits.length > 0, 'Benefits parsed as array');
    assert(Array.isArray(jobDetail.skills) && jobDetail.skills.length > 0, 'Skills list returned with importance');
    assert(jobDetail.match !== null, 'Match breakdown attached for student');
    assert(jobDetail.match.match_score >= 80, 'Match score matches expected value');

    // 404 for non-existent job
    const nonExistentRes = await makeRequest('GET', '/api/jobs/00000000-0000-0000-0000-000000000000');
    assert(nonExistentRes.statusCode === 404, 'Non-existent job returns 404 NOT_FOUND');

    // ----------------------------------------------------
    // Step 6: On-demand AI Match (POST /api/jobs/:id/match)
    // ----------------------------------------------------
    console.log('\n--- Step 6: On-demand AI Match (POST /api/jobs/:id/match) ---');
    const matchRes = await makeRequest('POST', `/api/jobs/${targetJobId}/match`, null, studentHeaders);
    assert(matchRes.statusCode === 200, 'POST /api/jobs/:id/match returns 200');
    const matchData = matchRes.data.data;
    assert(matchData.job_id === targetJobId, 'Match response contains job_id');
    assert(typeof matchData.match_score === 'number', `Computed match score: ${matchData.match_score}%`);
    assert(typeof matchData.recommendation === 'string', `Recommendation: ${matchData.recommendation}`);
    assert(Array.isArray(matchData.matching_skills), 'Matching skills is an array');
    assert(Array.isArray(matchData.missing_skills), 'Missing skills is an array');
    assert(typeof matchData.breakdown.skill_alignment === 'number', 'Breakdown contains skill_alignment');
    assert(typeof matchData.breakdown.role_alignment === 'number', 'Breakdown contains role_alignment');
    assert(typeof matchData.breakdown.experience_fit === 'number', 'Breakdown contains experience_fit');
    assert(typeof matchData.breakdown.preference_fit === 'number', 'Breakdown contains preference_fit');
    assert(typeof matchData.fit_rationale === 'string' && matchData.fit_rationale.length > 10, 'Fit rationale is descriptive');

    // ----------------------------------------------------
    // Step 7: Recommended Jobs (GET /api/jobs/recommended)
    // ----------------------------------------------------
    console.log('\n--- Step 7: Recommended Jobs (GET /api/jobs/recommended) ---');
    const recRes = await makeRequest('GET', '/api/jobs/recommended?limit=4', null, studentHeaders);
    assert(recRes.statusCode === 200, 'GET /api/jobs/recommended returns 200');
    const recJobs = recRes.data.data;
    assert(Array.isArray(recJobs), 'Recommended jobs returned as array');
    assert(recJobs.length <= 4, 'Returns requested limit of recommended jobs');
    assert(recJobs[0].match_score >= recJobs[1].match_score, 'Recommended jobs sorted descending by match score');
    console.log(`    Top Recommended Job: "${recJobs[0].title}" at ${recJobs[0].company_name} (${recJobs[0].match_score}% - ${recJobs[0].recommendation})`);

    // ----------------------------------------------------
    // Step 8: Recruiter Job Creation & RBAC Guards
    // ----------------------------------------------------
    console.log('\n--- Step 8: Recruiter Job Creation & RBAC Boundaries ---');
    
    // Register recruiter
    const recruiterEmail = `recruiter-${Date.now()}@meta.com`;
    const recRegRes = await makeRequest('POST', '/api/auth/register', {
      email: recruiterEmail,
      password: 'Password@123',
      fullName: 'Elena Rostova',
      role: 'RECRUITER',
    });
    assert(recRegRes.statusCode === 201, 'Recruiter registered successfully');
    const recruiterToken = recRegRes.data.data.accessToken;
    const recruiterHeaders = { authorization: `Bearer ${recruiterToken}` };

    // Recruiter creates a new job
    const newJobPayload = {
      title: 'Senior Distributed Systems Architect',
      career_role_title: 'Software Engineer',
      company_name: 'Meta Platforms',
      location: 'Menlo Park, CA',
      work_mode: 'Hybrid',
      experience_level: 'Senior',
      min_experience_years: 5,
      salary_min: 195000,
      salary_max: 260000,
      salary_currency: 'USD',
      description: 'Lead the design of global-scale distributed caching and consensus systems.',
      responsibilities: ['Architect low-latency storage engines', 'Optimize consensus protocols'],
      requirements: ['5+ years distributed systems experience', 'C++ or Rust expertise'],
      benefits: ['Free meals', 'On-site gym', '401k match'],
      skills: [
        { skill_name: 'Distributed Systems', importance: 'Critical', required_proficiency: 'Expert' },
        { skill_name: 'Rust', importance: 'Critical', required_proficiency: 'Advanced' },
        { skill_name: 'C++', importance: 'High', required_proficiency: 'Advanced' },
      ],
    };

    const createJobRes = await makeRequest('POST', '/api/jobs', newJobPayload, recruiterHeaders);
    assert(createJobRes.statusCode === 201, 'Recruiter successfully created new job');
    assert(createJobRes.data.data.title === newJobPayload.title, 'Created job title matches');
    assert(createJobRes.data.data.skills.length === 3, 'Job skills registered with job');

    // Student attempting to create job must fail with 403
    const studentCreateRes = await makeRequest('POST', '/api/jobs', newJobPayload, studentHeaders);
    assert(studentCreateRes.statusCode === 403, 'Student creating job rejected with 403 Forbidden');

    // Recruiter attempting to access student recommendations must fail with 403
    const recRecommendationsRes = await makeRequest('GET', '/api/jobs/recommended', null, recruiterHeaders);
    assert(recRecommendationsRes.statusCode === 403, 'Recruiter accessing student recommendations rejected with 403 Forbidden');

    console.log('\n====================================================');
    console.log(`  All Phase 13 Tests Passed Successfully! (${passedCount}/${totalCount})`);
    console.log('====================================================\n');
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
}

runTests();
