process.env.NODE_ENV = 'test';
import http from 'http';
import app from './src/app.js';
import { clearTestEmails, getLastTestEmail } from './src/services/emailService.js';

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
  console.log('  CareerPilot AI - Phase 14 Job Application Tracker');
  console.log('====================================================\n');

  try {
    // ----------------------------------------------------
    // Step 1: Register Candidate & Authenticate
    // ----------------------------------------------------
    console.log('--- Step 1: Register Student & Setup Candidate ---');
    const studentEmail = `tracker-student-${Date.now()}@test.com`;
    const regRes = await makeRequest('POST', '/api/auth/register', {
      email: studentEmail,
      password: 'Password@123',
      fullName: 'Jordan Lee',
      role: 'STUDENT',
    });
    assert(regRes.statusCode === 201, 'Student user registered successfully');
    const studentToken = regRes.data.data.accessToken;
    const studentHeaders = { authorization: `Bearer ${studentToken}` };

    // Update profile
    const profRes = await makeRequest(
      'PUT',
      '/api/profile',
      {
        full_name: 'Jordan Lee',
        target_career: 'Software Engineer',
        experience_level: 'Mid-level',
        work_preference: 'Hybrid',
      },
      studentHeaders
    );
    assert(profRes.statusCode === 200, 'Student profile initialized');

    // ----------------------------------------------------
    // Step 2: Create Applications across all Statuses
    // ----------------------------------------------------
    console.log('\n--- Step 2: Record Applications (POST /api/applications) ---');

    // 2.1 SAVED
    const savedRes = await makeRequest(
      'POST',
      '/api/applications',
      {
        company_name: 'OpenAI',
        role_title: 'Research Engineer, Reinforcement Learning',
        location: 'San Francisco, CA',
        salary_range: '$210,000 - $280,000',
        status: 'SAVED',
        deadline: '2026-12-15',
        notes: 'Target position for next quarter. Review paper on PPO.',
      },
      studentHeaders
    );
    assert(savedRes.statusCode === 201, 'Application created with SAVED status');
    assert(savedRes.data.data.status === 'SAVED', 'Status is SAVED');
    assert(savedRes.data.data.company_name === 'OpenAI', 'Company name is OpenAI');
    const savedId = savedRes.data.data.id;

    // 2.2 APPLIED
    const appliedRes = await makeRequest(
      'POST',
      '/api/applications',
      {
        company_name: 'Google',
        role_title: 'Senior Software Engineer, Search',
        location: 'Mountain View, CA',
        salary_range: '$180,000 - $240,000',
        status: 'APPLIED',
        applied_date: '2026-10-25',
        deadline: '2026-11-10',
        notes: 'Applied via employee referral from mentor.',
      },
      studentHeaders
    );
    assert(appliedRes.statusCode === 201, 'Application created with APPLIED status');
    assert(appliedRes.data.data.status === 'APPLIED', 'Status is APPLIED');
    const appliedId = appliedRes.data.data.id;

    // 2.3 ASSESSMENT
    const assessRes = await makeRequest(
      'POST',
      '/api/applications',
      {
        company_name: 'Stripe',
        role_title: 'Backend Platform Engineer',
        location: 'Remote',
        salary_range: '$170,000 - $215,000',
        status: 'ASSESSMENT',
        applied_date: '2026-10-18',
        deadline: '2026-11-05',
        notes: 'Take-home coding challenge: rate limiter implementation.',
      },
      studentHeaders
    );
    assert(assessRes.statusCode === 201, 'Application created with ASSESSMENT status');
    const assessId = assessRes.data.data.id;

    // 2.4 INTERVIEW
    const interviewRes = await makeRequest(
      'POST',
      '/api/applications',
      {
        company_name: 'Datadog',
        role_title: 'Distributed Systems Engineer',
        location: 'New York, NY',
        salary_range: '$175,000 - $225,000',
        status: 'INTERVIEW',
        applied_date: '2026-10-10',
        interview_date: '2026-11-04T15:00:00Z',
        notes: 'Round 2 Technical Architecture with Director of Engineering.',
      },
      studentHeaders
    );
    assert(interviewRes.statusCode === 201, 'Application created with INTERVIEW status');
    assert(interviewRes.data.data.interview_date !== null, 'Interview date recorded');
    const interviewId = interviewRes.data.data.id;

    // 2.5 OFFER
    const offerRes = await makeRequest(
      'POST',
      '/api/applications',
      {
        company_name: 'Netflix',
        role_title: 'Senior Cloud Platform Engineer',
        location: 'Los Gatos, CA',
        salary_range: '$220,000 - $275,000',
        status: 'OFFER',
        applied_date: '2026-09-28',
        deadline: '2026-11-08',
        notes: 'Received written offer! Reviewing equity grant and 401(k) matching.',
      },
      studentHeaders
    );
    assert(offerRes.statusCode === 201, 'Application created with OFFER status');
    assert(offerRes.data.data.status === 'OFFER', 'Status is OFFER');

    // 2.6 REJECTED
    const rejectedRes = await makeRequest(
      'POST',
      '/api/applications',
      {
        company_name: 'Meta',
        role_title: 'Production Engineer',
        location: 'Menlo Park, CA',
        salary_range: '$165,000 - $210,000',
        status: 'REJECTED',
        applied_date: '2026-10-01',
        notes: 'System design round was strong, but team required more C++ kernel experience.',
      },
      studentHeaders
    );
    assert(rejectedRes.statusCode === 201, 'Application created with REJECTED status');

    // ----------------------------------------------------
    // Step 3: Input Validation & Edge Cases
    // ----------------------------------------------------
    console.log('\n--- Step 3: Input Validation ---');

    // Missing company
    const missingCompRes = await makeRequest(
      'POST',
      '/api/applications',
      { role_title: 'Software Engineer' },
      studentHeaders
    );
    assert(missingCompRes.statusCode === 400, 'Missing company_name returns 400');

    // Missing role
    const missingRoleRes = await makeRequest(
      'POST',
      '/api/applications',
      { company_name: 'Microsoft' },
      studentHeaders
    );
    assert(missingRoleRes.statusCode === 400, 'Missing role_title returns 400');

    // Invalid status
    const invalidStatusRes = await makeRequest(
      'POST',
      '/api/applications',
      { company_name: 'Microsoft', role_title: 'Dev', status: 'IN_REVIEW' },
      studentHeaders
    );
    assert(invalidStatusRes.statusCode === 400, 'Invalid status returns 400 Bad Request');

    // ----------------------------------------------------
    // Step 4: List Applications & Statistics Calculation
    // ----------------------------------------------------
    console.log('\n--- Step 4: Pipeline Listing & Statistics (GET /api/applications) ---');
    const listRes = await makeRequest('GET', '/api/applications', null, studentHeaders);
    assert(listRes.statusCode === 200, 'GET /api/applications returns 200');
    const apps = listRes.data.data.applications;
    const stats = listRes.data.data.statistics;

    assert(Array.isArray(apps), 'Applications returned as array');
    assert(apps.length === 6, 'Total tracked applications equals 6');

    // Statistics Validation
    assert(stats.total_tracked === 6, `Total tracked count: ${stats.total_tracked}`);
    assert(stats.applications === 5, `Submitted applications count: ${stats.applications}`);
    assert(stats.interviews === 1, `Active interview count: ${stats.interviews}`);
    assert(stats.offers === 1, `Offers received: ${stats.offers}`);
    assert(stats.rejected === 1, `Rejections count: ${stats.rejected}`);
    assert(stats.saved === 1, `Saved count: ${stats.saved}`);
    assert(stats.assessment === 1, `Assessment count: ${stats.assessment}`);
    // Conversion rate: 1 offer / 5 submissions = 20.0%
    assert(stats.conversion_rate === 20.0, `Conversion rate accurately computed: ${stats.conversion_rate}%`);
    assert(stats.interview_rate === 40.0, `Interview stage rate accurately computed: ${stats.interview_rate}%`);

    // ----------------------------------------------------
    // Step 5: Search & Filtering
    // ----------------------------------------------------
    console.log('\n--- Step 5: Search & Filtering ---');

    // 5.1 Filter by Status
    const filterStatusRes = await makeRequest('GET', '/api/applications?status=INTERVIEW', null, studentHeaders);
    assert(filterStatusRes.statusCode === 200, 'Filter by status returns 200');
    assert(filterStatusRes.data.data.applications.length === 1, 'Returns exactly 1 INTERVIEW job');
    assert(filterStatusRes.data.data.applications[0].company_name === 'Datadog', 'Filtered job is Datadog');

    // 5.2 Multiple Status Filter
    const multiStatusRes = await makeRequest('GET', '/api/applications?status=INTERVIEW,OFFER', null, studentHeaders);
    assert(multiStatusRes.statusCode === 200, 'Filter by multiple statuses returns 200');
    assert(multiStatusRes.data.data.applications.length === 2, 'Returns 2 applications for INTERVIEW,OFFER');

    // 5.3 Filter by Company
    const compFilterRes = await makeRequest('GET', '/api/applications?company=Stripe', null, studentHeaders);
    assert(compFilterRes.statusCode === 200, 'Filter by company returns 200');
    assert(compFilterRes.data.data.applications.length === 1, 'Returns 1 Stripe application');

    // 5.4 Search Keyword
    const searchRes = await makeRequest('GET', '/api/applications?search=Search', null, studentHeaders);
    assert(searchRes.statusCode === 200, 'Search keyword returns 200');
    assert(searchRes.data.data.applications.some(a => a.company_name === 'Google'), 'Search matches Google Search role');

    // ----------------------------------------------------
    // Step 6: Sorting
    // ----------------------------------------------------
    console.log('\n--- Step 6: Sorting ---');

    // Sort by company_asc
    const sortCompRes = await makeRequest('GET', '/api/applications?sort=company_asc', null, studentHeaders);
    assert(sortCompRes.statusCode === 200, 'Sort by company_asc returns 200');
    const sortedComps = sortCompRes.data.data.applications.map(a => a.company_name);
    assert(sortedComps[0] === 'Datadog', 'First company alphabetically is Datadog');
    assert(sortedComps[sortedComps.length - 1] === 'Stripe', 'Last company alphabetically is Stripe');

    // ----------------------------------------------------
    // Step 7: Retrieve Single Application (GET /api/applications/:id)
    // ----------------------------------------------------
    console.log('\n--- Step 7: Application by ID (GET /api/applications/:id) ---');
    const detailRes = await makeRequest('GET', `/api/applications/${interviewId}`, null, studentHeaders);
    assert(detailRes.statusCode === 200, 'GET /api/applications/:id returns 200');
    assert(detailRes.data.data.id === interviewId, 'Application ID matches');
    assert(detailRes.data.data.company_name === 'Datadog', 'Company name matches');

    // 404 for non-existent ID
    const notFoundRes = await makeRequest('GET', '/api/applications/00000000-0000-0000-0000-000000000000', null, studentHeaders);
    assert(notFoundRes.statusCode === 404, 'Non-existent application ID returns 404');

    // ----------------------------------------------------
    // Step 8: Update Application (PUT /api/applications/:id)
    // ----------------------------------------------------
    console.log('\n--- Step 8: Update / Kanban Movement (PUT /api/applications/:id) ---');

    // Move Google from APPLIED to INTERVIEW
    const updateRes = await makeRequest(
      'PUT',
      `/api/applications/${appliedId}`,
      {
        status: 'INTERVIEW',
        interview_date: '2026-11-12T18:00:00Z',
        notes: 'Passed initial recruiter phone screen! Scheduled Technical Deep Dive.',
      },
      studentHeaders
    );
    assert(updateRes.statusCode === 200, 'PUT /api/applications/:id returns 200');
    assert(updateRes.data.data.status === 'INTERVIEW', 'Status updated to INTERVIEW');
    assert(updateRes.data.data.notes.includes('recruiter phone screen'), 'Notes updated');

    // Invalid status update should fail
    const badStatusUpdateRes = await makeRequest(
      'PUT',
      `/api/applications/${appliedId}`,
      { status: 'BOGUS_STATUS' },
      studentHeaders
    );
    assert(badStatusUpdateRes.statusCode === 400, 'Invalid status in update returns 400');

    // ----------------------------------------------------
    // Step 9: Delete Application (DELETE /api/applications/:id)
    // ----------------------------------------------------
    console.log('\n--- Step 9: Delete Application (DELETE /api/applications/:id) ---');
    const deleteRes = await makeRequest('DELETE', `/api/applications/${savedId}`, null, studentHeaders);
    assert(deleteRes.statusCode === 200, 'DELETE /api/applications/:id returns 200');
    assert(deleteRes.data.data.deleted === true, 'Response confirms deleted: true');

    // Verify subsequent GET returns 404
    const getDeletedRes = await makeRequest('GET', `/api/applications/${savedId}`, null, studentHeaders);
    assert(getDeletedRes.statusCode === 404, 'Deleted application returns 404');

    // Verify updated count in list
    const afterDeleteListRes = await makeRequest('GET', '/api/applications', null, studentHeaders);
    assert(afterDeleteListRes.data.data.applications.length === 5, 'Total applications decreased to 5');
    assert(afterDeleteListRes.data.data.statistics.saved === 0, 'Saved count updated to 0');

    // ----------------------------------------------------
    // Step 10: Standalone Stats Endpoint (GET /api/applications/stats)
    // ----------------------------------------------------
    console.log('\n--- Step 10: Standalone Stats Endpoint (GET /api/applications/stats) ---');
    const statsEndpointRes = await makeRequest('GET', '/api/applications/stats', null, studentHeaders);
    assert(statsEndpointRes.statusCode === 200, 'GET /api/applications/stats returns 200');
    assert(typeof statsEndpointRes.data.data.conversion_rate === 'number', 'Stats endpoint returns conversion_rate');
    assert(statsEndpointRes.data.data.applications === 5, 'Stats endpoint reports 5 applications');

    // ----------------------------------------------------
    // Step 11: Security & RBAC Boundaries
    // ----------------------------------------------------
    console.log('\n--- Step 11: Security & RBAC Safeguards ---');

    // Register recruiter
    const recEmail = `recruiter-tracker-${Date.now()}@agency.com`;
    const recRegRes = await makeRequest('POST', '/api/auth/register', {
      email: recEmail,
      password: 'Password@123',
      fullName: 'Vance Sterling',
      role: 'RECRUITER',
    });
    const recruiterToken = recRegRes.data.data.accessToken;
    const recruiterHeaders = { authorization: `Bearer ${recruiterToken}` };

    // Recruiter forbidden from accessing student application tracker
    const recruiterAccessRes = await makeRequest('GET', '/api/applications', null, recruiterHeaders);
    assert(recruiterAccessRes.statusCode === 403, 'Recruiter accessing student tracker returns 403 Forbidden');

    // Unauthenticated access blocked
    const unauthRes = await makeRequest('GET', '/api/applications');
    assert(unauthRes.statusCode === 401, 'Unauthenticated request returns 401 Unauthorized');

    // ----------------------------------------------------
    // Step 12: Application Confirmation Email Dispatch
    // ----------------------------------------------------
    console.log('\n--- Step 12: Application Confirmation Email Dispatch ---');
    clearTestEmails();

    // 12.1 SAVED status should NOT send an application submission email
    const savedOnlyRes = await makeRequest(
      'POST',
      '/api/applications',
      {
        company_name: 'Razorpay',
        role_title: 'Backend Engineer',
        location: 'Bengaluru, India',
        status: 'SAVED',
      },
      studentHeaders
    );
    assert(savedOnlyRes.statusCode === 201, 'SAVED application created');
    assert(getLastTestEmail() === null, 'SAVED application does not trigger submission email');

    // 12.2 APPLIED status with no applicant_email falls back to user account email
    const emailFallbackRes = await makeRequest(
      'POST',
      '/api/applications',
      {
        company_name: 'Atlassian',
        role_title: 'Software Engineer, Backend',
        location: 'Bengaluru, India',
        salary_range: '₹24L – ₹36L',
        status: 'APPLIED',
        cover_letter: 'Excited to build scalable distributed systems at Atlassian.',
      },
      studentHeaders
    );
    assert(emailFallbackRes.statusCode === 201, 'APPLIED application created (account email fallback)');
    assert(emailFallbackRes.data.data.email_notification?.sent === true, 'Confirmation email dispatched to account email');
    const fallbackMail = getLastTestEmail();
    assert(fallbackMail && fallbackMail.to === studentEmail, 'Fallback confirmation email addressed to logged-in user');
    assert(
      fallbackMail && fallbackMail.subject.includes('Atlassian') && fallbackMail.subject.includes('Software Engineer, Backend'),
      'Confirmation email subject includes company and role'
    );
    assert(
      fallbackMail && fallbackMail.html.includes('Atlassian') && fallbackMail.html.includes('Excited to build scalable distributed systems'),
      'Confirmation email body includes job details and cover note'
    );

    // 12.3 APPLIED status with explicit applicant_email sends to that email
    const explicitEmail = 'custom.applicant@example.com';
    const customEmailRes = await makeRequest(
      'POST',
      '/api/applications',
      {
        company_name: 'Flipkart',
        role_title: 'SDE-2',
        location: 'Bengaluru, India',
        work_mode: 'Hybrid',
        status: 'APPLIED',
        applicant_email: explicitEmail,
        applicant_name: 'Jordan Lee',
        resume_label: 'Jordan_Resume.pdf',
        match_score: 91,
        availability: '15 Days',
        relocation: 'Ready to Relocate',
        cover_letter: 'Looking forward to contributing to Flipkart commerce systems.',
      },
      studentHeaders
    );
    assert(customEmailRes.statusCode === 201, 'APPLIED application with explicit applicant_email created');
    assert(customEmailRes.data.data.email_notification?.recipient === explicitEmail, 'Response reports explicit recipient email');
    const explicitMail = getLastTestEmail();
    assert(explicitMail && explicitMail.to === explicitEmail, 'Confirmation email sent to explicit applicant_email');
    assert(explicitMail && explicitMail.html.includes('91% Match') && explicitMail.html.includes('Jordan_Resume.pdf'), 'Confirmation email includes match score and resume');

    // ----------------------------------------------------
    // Step 13: Stage Transition Email, .ics Calendar Invite & Notifications
    // ----------------------------------------------------
    console.log('\n--- Step 13: Stage Transition Email & .ics Invite ---');
    clearTestEmails();
    const customAppId = customEmailRes.data.data.id;
    const interviewIso = '2026-12-28T10:30:00.000Z';
    const stageUpdateRes = await makeRequest(
      'PUT',
      `/api/applications/${customAppId}`,
      {
        status: 'INTERVIEW',
        interview_date: interviewIso,
        applicant_email: explicitEmail,
        notes: 'Technical round with Flipkart platform engineering lead.',
      },
      studentHeaders
    );
    assert(stageUpdateRes.statusCode === 200, 'Application transitioned to INTERVIEW');
    assert(stageUpdateRes.data.data.email_notification?.sent === true, 'Stage transition email dispatched');
    assert(stageUpdateRes.data.data.email_notification?.has_calendar_invite === true, 'Interview .ics invite flag set');
    const stageMail = getLastTestEmail();
    assert(stageMail && stageMail.to === explicitEmail && stageMail.subject.includes('Interview Stage'), 'Interview stage email addressed properly');
    assert(
      stageMail &&
        Array.isArray(stageMail.attachments) &&
        stageMail.attachments.length === 1 &&
        stageMail.attachments[0].filename === 'interview-invite.ics' &&
        stageMail.attachments[0].content.includes('BEGIN:VCALENDAR'),
      'Interview email carries valid .ics calendar invite'
    );

    const notifListRes = await makeRequest('GET', '/api/notifications?limit=10', null, studentHeaders);
    assert(notifListRes.statusCode === 200, 'Notifications endpoint reachable');
    assert(
      Array.isArray(notifListRes.data.data.notifications) &&
        notifListRes.data.data.notifications.some((n) => n.title && n.title.includes('Flipkart')),
      'In-app notification recorded for application activity'
    );

    // ----------------------------------------------------
    // Step 14: AI Application Tailoring Endpoint
    // ----------------------------------------------------
    console.log('\n--- Step 14: AI Application Tailoring Endpoint ---');
    const tailorRes = await makeRequest(
      'POST',
      '/api/assistant/tailor-application',
      {
        company_name: 'Google',
        role_title: 'Software Engineer',
        matching_skills: [{ skill_name: 'TypeScript' }, { skill_name: 'Node.js' }],
        missing_skills: [{ skill_name: 'Kubernetes' }],
        tone: 'technical',
      },
      studentHeaders
    );
    assert(tailorRes.statusCode === 200, 'POST /api/assistant/tailor-application returns 200');
    assert(
      tailorRes.data.data.cover_pitch && tailorRes.data.data.cover_pitch.includes('Google'),
      'AI tailoring returns customized cover pitch'
    );
    assert(
      Array.isArray(tailorRes.data.data.resume_bullets) && tailorRes.data.data.resume_bullets.length >= 2,
      'AI tailoring returns resume emphasis bullets'
    );
    assert(
      Array.isArray(tailorRes.data.data.interview_prep_tips) && tailorRes.data.data.interview_prep_tips.length >= 1,
      'AI tailoring returns gap-closing interview prep tips'
    );

    console.log('\n====================================================');
    console.log(`  All Phase 14 Tests Passed Successfully! (${passedCount}/${totalCount})`);
    console.log('====================================================\n');
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
}

runTests();
