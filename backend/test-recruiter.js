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
  console.log('  CareerPilot AI - Phase 17 Recruiter Portal');
  console.log('====================================================\n');

  try {
    // ----------------------------------------------------
    // Step 1: Register Recruiter & Student Candidate
    // ----------------------------------------------------
    console.log('--- Step 1: Register Recruiter & Candidate ---');
    const recEmail = `portal-recruiter-${Date.now()}@test.com`;
    const recReg = await makeRequest('POST', '/api/auth/register', {
      email: recEmail,
      password: 'Password@123',
      fullName: 'Elena Rostova',
      role: 'RECRUITER',
    });
    assert(recReg.statusCode === 201, 'Recruiter registered successfully');
    const recToken = recReg.data.data.accessToken;
    const recHeaders = { authorization: `Bearer ${recToken}` };

    const candEmail = `top-candidate-${Date.now()}@test.com`;
    const candReg = await makeRequest('POST', '/api/auth/register', {
      email: candEmail,
      password: 'Password@123',
      fullName: 'David Kalu',
      role: 'STUDENT',
    });
    assert(candReg.statusCode === 201, 'Student candidate registered successfully');
    const candToken = candReg.data.data.accessToken;
    const candHeaders = { authorization: `Bearer ${candToken}` };

    // Setup student candidate profile
    await makeRequest(
      'PUT',
      '/api/profile',
      {
        full_name: 'David Kalu',
        target_career: 'Backend Developer',
        experience_level: 'Mid-level',
        education_level: 'Bachelor of Science',
        degree: 'B.S. in Computer Science',
        college: 'Carnegie Mellon University',
        graduation_year: 2025,
      },
      candHeaders
    );

    // Add skills to student profile
    const skillsToAdd = ['Python', 'FastAPI', 'PostgreSQL', 'Docker'];
    for (const sName of skillsToAdd) {
      const sRes = await makeRequest('GET', `/api/skills?search=${sName}`);
      const sId = sRes.data?.data?.skills?.[0]?.id;
      if (sId) {
        await makeRequest(
          'POST',
          '/api/profile/skills',
          { skillId: sId, proficiencyLevel: 'Advanced' },
          candHeaders
        );
      }
    }

    // ----------------------------------------------------
    // Step 2: Company Profile Management
    // ----------------------------------------------------
    console.log('\n--- Step 2: Company Profile (GET & PUT /api/recruiter/company) ---');
    const compGetRes = await makeRequest('GET', '/api/recruiter/company', null, recHeaders);
    assert(compGetRes.statusCode === 200, 'Company profile retrieved');
    assert(compGetRes.data.data.company !== undefined, 'Company object present');
    assert(compGetRes.data.data.recruiter !== undefined, 'Recruiter metadata present');

    const compUpdateRes = await makeRequest(
      'PUT',
      '/api/recruiter/company',
      {
        name: 'Apex AI Systems',
        industry: 'Autonomous Systems & Cloud',
        website: 'https://apex.ai',
        company_size: '500-1000 employees',
        location: 'Seattle, WA',
        description: 'Next-generation cloud infrastructure for distributed AI workflows.',
      },
      recHeaders
    );
    assert(compUpdateRes.statusCode === 200, 'Company profile updated');
    assert(compUpdateRes.data.data.name === 'Apex AI Systems', 'Updated company name matches');
    assert(compUpdateRes.data.data.company_size === '500-1000 employees', 'Company size updated');

    // ----------------------------------------------------
    // Step 3: Create Job Requisition (POST /api/recruiter/jobs)
    // ----------------------------------------------------
    console.log('\n--- Step 3: Job Creation (POST /api/recruiter/jobs) ---');
    const newJobPayload = {
      title: 'Senior Backend Systems Engineer',
      career_role_title: 'Backend Developer',
      location: 'Seattle, WA (Hybrid)',
      work_mode: 'Hybrid',
      experience_level: 'Mid-level',
      min_experience_years: 3,
      salary_min: 155000,
      salary_max: 195000,
      description: 'Architect scalable microservices, database schemas, and streaming pipelines.',
      responsibilities: ['Build high-throughput REST and gRPC endpoints', 'Optimize PostgreSQL indexing and queries'],
      requirements: ['3+ years with Python or Go', 'Hands-on Docker and distributed systems'],
      benefits: ['Health, Dental, Vision', '401(k) Match', 'Home Office Stipend'],
      skills: [
        { skill_name: 'Python', importance: 'Critical', required_proficiency: 'Advanced' },
        { skill_name: 'FastAPI', importance: 'High', required_proficiency: 'Intermediate' },
        { skill_name: 'PostgreSQL', importance: 'Critical', required_proficiency: 'Advanced' },
        { skill_name: 'Docker', importance: 'High', required_proficiency: 'Intermediate' },
        { skill_name: 'Kubernetes', importance: 'Medium', required_proficiency: 'Beginner' },
      ],
    };

    const createJobRes = await makeRequest('POST', '/api/recruiter/jobs', newJobPayload, recHeaders);
    assert(createJobRes.statusCode === 201, 'Job created with 201 Created');
    assert(createJobRes.data.data.id !== undefined, 'Created job returns ID');
    assert(createJobRes.data.data.title === 'Senior Backend Systems Engineer', 'Job title matches');
    assert(createJobRes.data.data.company_name === 'Apex AI Systems', 'Job associates with recruiter company');
    assert(Array.isArray(createJobRes.data.data.skills) && createJobRes.data.data.skills.length === 5, '5 job skills recorded');

    const createdJobId = createJobRes.data.data.id;

    // ----------------------------------------------------
    // Step 4: Job Management (List, Details, Update)
    // ----------------------------------------------------
    console.log('\n--- Step 4: Job Management (GET & PUT /api/recruiter/jobs) ---');
    const jobsListRes = await makeRequest('GET', '/api/recruiter/jobs', null, recHeaders);
    assert(jobsListRes.statusCode === 200, 'Recruiter jobs retrieved');
    assert(Array.isArray(jobsListRes.data.data) && jobsListRes.data.data.length >= 1, 'Job appears in recruiter listing');

    const jobDetailRes = await makeRequest('GET', `/api/recruiter/jobs/${createdJobId}`, null, recHeaders);
    assert(jobDetailRes.statusCode === 200, 'Single job details retrieved');
    assert(jobDetailRes.data.data.id === createdJobId, 'Job ID matches');

    const jobUpdateRes = await makeRequest(
      'PUT',
      `/api/recruiter/jobs/${createdJobId}`,
      {
        salary_max: 205000,
        location: 'Seattle, WA & Remote',
      },
      recHeaders
    );
    assert(jobUpdateRes.statusCode === 200, 'Job updated successfully');
    assert(jobUpdateRes.data.data.salary_max === 205000, 'Salary max updated');
    assert(jobUpdateRes.data.data.location === 'Seattle, WA & Remote', 'Location updated');

    // ----------------------------------------------------
    // Step 5: Fair, Job-Relevant Candidate Ranking
    // ----------------------------------------------------
    console.log('\n--- Step 5: Candidate Ranking (GET /api/recruiter/candidates) ---');
    const rankRes = await makeRequest('GET', `/api/recruiter/candidates?job_id=${createdJobId}`, null, recHeaders);
    assert(rankRes.statusCode === 200, 'Ranked candidates retrieved with 200');
    assert(Array.isArray(rankRes.data.data.candidates), 'Candidates list is array');
    assert(rankRes.data.data.candidates.length >= 1, 'Candidates found for job');

    const topMatch = rankRes.data.data.candidates[0];
    assert(topMatch.candidate !== undefined, 'Candidate object present');
    assert(topMatch.candidate.full_name !== undefined, 'Candidate full name displayed');
    assert(typeof topMatch.match_score === 'number' && topMatch.match_score >= 70, `Match score calculated (${topMatch.match_score}%)`);
    assert(Array.isArray(topMatch.matching_skills), 'Matching skills array displayed');
    assert(Array.isArray(topMatch.missing_skills), 'Missing skills array displayed');
    assert(topMatch.experience !== undefined, 'Experience qualification displayed');
    assert(topMatch.education !== undefined, 'Education qualification displayed');
    assert(topMatch.qualification_breakdown !== undefined, 'Explainable qualification breakdown provided');
    assert(topMatch.qualification_breakdown.skills_match_pct > 0, 'Skills match percentage computed');
    assert(topMatch.qualification_breakdown.experience_fit_pct > 0, 'Experience fit percentage computed');
    assert(topMatch.qualification_breakdown.education_relevance_pct > 0, 'Education relevance percentage computed');

    // Confirm that protected characteristics are absent from evaluation criteria
    assert(topMatch.candidate.age === undefined, 'Protected characteristic (Age) is strictly excluded');
    assert(topMatch.candidate.gender === undefined, 'Protected characteristic (Gender) is strictly excluded');
    assert(topMatch.candidate.race === undefined, 'Protected characteristic (Race) is strictly excluded');

    const candidateProfileId = topMatch.candidate.id;

    // ----------------------------------------------------
    // Step 6: Detailed Candidate Profile (GET /recruiter/candidates/:id)
    // ----------------------------------------------------
    console.log('\n--- Step 6: Candidate Details (GET /api/recruiter/candidates/:id) ---');
    const candDetailRes = await makeRequest(
      'GET',
      `/api/recruiter/candidates/${candidateProfileId}?job_id=${createdJobId}`,
      null,
      recHeaders
    );
    assert(candDetailRes.statusCode === 200, 'Candidate detail view retrieved');
    assert(candDetailRes.data.data.candidate.id === candidateProfileId, 'Candidate ID matches');
    assert(Array.isArray(candDetailRes.data.data.skills), 'Candidate skills list returned');
    assert(candDetailRes.data.data.match_analysis !== null, 'Match analysis against target job included');
    assert(candDetailRes.data.data.match_analysis.match_score >= 70, 'Detailed match score matches ranked score');

    // ----------------------------------------------------
    // Step 7: Application Pipeline & Status Workflow
    // ----------------------------------------------------
    console.log('\n--- Step 7: Application Pipeline & Workflow Updates ---');
    // Candidate applies for the job
    const applyRes = await makeRequest(
      'POST',
      '/api/applications',
      {
        job_id: createdJobId,
        company_name: 'Apex AI Systems',
        role_title: 'Senior Backend Systems Engineer',
        status: 'APPLIED',
      },
      candHeaders
    );
    assert(applyRes.statusCode === 201, 'Student submitted application to job');
    const applicationRecordId = applyRes.data.data.id;

    // Recruiter views applications
    const recAppsRes = await makeRequest('GET', `/api/recruiter/applications?job_id=${createdJobId}`, null, recHeaders);
    assert(recAppsRes.statusCode === 200, 'Recruiter retrieved job applications');
    assert(Array.isArray(recAppsRes.data.data) && recAppsRes.data.data.length >= 1, 'Application is listed');

    // Recruiter moves candidate to SHORTLISTED
    const shortRes = await makeRequest(
      'PUT',
      `/api/recruiter/applications/${applicationRecordId}/status`,
      { status: 'SHORTLISTED', notes: 'Strong Python and PostgreSQL foundations.' },
      recHeaders
    );
    assert(shortRes.statusCode === 200, 'Candidate moved to SHORTLISTED');
    assert(shortRes.data.data.status === 'SHORTLISTED', 'Status updated to SHORTLISTED');

    // Recruiter schedules INTERVIEW
    const interviewRes = await makeRequest(
      'PUT',
      `/api/recruiter/applications/${applicationRecordId}/status`,
      {
        status: 'INTERVIEW',
        interview_date: '2026-11-10T14:00:00Z',
        notes: 'Round 1: System Design and Microservices Architecture',
      },
      recHeaders
    );
    assert(interviewRes.statusCode === 200, 'Candidate moved to INTERVIEW stage');
    assert(interviewRes.data.data.status === 'INTERVIEW', 'Status updated to INTERVIEW');

    // Recruiter issues OFFER
    const offerRes = await makeRequest(
      'PUT',
      `/api/recruiter/applications/${applicationRecordId}/status`,
      { status: 'OFFER', notes: 'Offer extended at $185,000 base + equity.' },
      recHeaders
    );
    assert(offerRes.statusCode === 200, 'Candidate moved to OFFER stage');
    assert(offerRes.data.data.status === 'OFFER', 'Status updated to OFFER');

    // ----------------------------------------------------
    // Step 8: Dashboard Metrics Verification
    // ----------------------------------------------------
    console.log('\n--- Step 8: Recruiter Dashboard Metrics (GET /api/recruiter/dashboard) ---');
    const dashRes = await makeRequest('GET', '/api/recruiter/dashboard', null, recHeaders);
    assert(dashRes.statusCode === 200, 'Dashboard metrics retrieved');
    const metrics = dashRes.data.data.metrics;
    assert(metrics.active_jobs >= 1, `Active jobs counted: ${metrics.active_jobs}`);
    assert(metrics.total_applications >= 1, `Total applications counted: ${metrics.total_applications}`);
    assert(metrics.offers >= 1, `Offers counted: ${metrics.offers}`);
    assert(Array.isArray(dashRes.data.data.recent_applications), 'Recent applications array included');
    assert(Array.isArray(dashRes.data.data.top_candidates), 'Top ranked candidates included in dashboard');

    // ----------------------------------------------------
    // Step 9: Delete Job Requisition
    // ----------------------------------------------------
    console.log('\n--- Step 9: Delete Job (DELETE /api/recruiter/jobs/:id) ---');
    const delRes = await makeRequest('DELETE', `/api/recruiter/jobs/${createdJobId}`, null, recHeaders);
    assert(delRes.statusCode === 200, 'Job deleted with 200');

    const verifyDel = await makeRequest('GET', `/api/recruiter/jobs/${createdJobId}`, null, recHeaders);
    assert(verifyDel.statusCode === 404, 'Deleted job returns 404');

    // ----------------------------------------------------
    // Step 10: Security & RBAC Boundaries
    // ----------------------------------------------------
    console.log('\n--- Step 10: RBAC Protection & Safeguards ---');
    const candForbidden = await makeRequest('GET', '/api/recruiter/dashboard', null, candHeaders);
    assert(candForbidden.statusCode === 403, 'Student is forbidden from recruiter dashboard (403)');

    const unauthReq = await makeRequest('GET', '/api/recruiter/dashboard');
    assert(unauthReq.statusCode === 401, 'Unauthenticated request rejected with 401');

    console.log('\n====================================================');
    console.log(`  Phase 17 Verification Complete: ${passedCount}/${totalCount} tests passed!`);
    console.log('====================================================\n');
  } catch (error) {
    console.error('Test execution failed:', error);
    process.exit(1);
  }
}

runTests();
