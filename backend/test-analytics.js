process.env.NODE_ENV = 'test';
import http from 'http';
import app from './src/app.js';
import { query } from './src/config/db.js';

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
  console.log('  CareerPilot AI - Phase 20 Career Analytics Tests ');
  console.log('====================================================\n');

  let studentToken = '';
  let studentUserId = '';
  let studentProfileId = '';

  try {
    // --- Step 1: Authentication & Setup ---
    console.log('--- Step 1: Student Registration & Authentication ---');
    const studentEmail = `student_analytics_${Date.now()}@careerpilot.ai`;
    const regRes = await makeRequest('POST', '/api/auth/register', {
      fullName: 'Sarah Chen',
      email: studentEmail,
      password: 'Password@123',
      role: 'STUDENT',
    });

    assert(
      regRes.statusCode === 201 && regRes.data?.data?.accessToken,
      'Student registered successfully',
      JSON.stringify(regRes.data)
    );
    studentToken = regRes.data.data.accessToken;
    studentUserId = regRes.data.data.user.id;

    // --- Step 2: Route Security & Auth Checks ---
    console.log('\n--- Step 2: Route Security & Auth Checks ---');
    const unauthRes = await makeRequest('GET', '/api/analytics');
    assert(
      unauthRes.statusCode === 401,
      'Unauthenticated request to GET /api/analytics rejected with 401'
    );

    // --- Step 3: Fetch Analytics for Initial Student Profile ---
    console.log('\n--- Step 3: Fetch Initial Analytics & Data Honesty ---');
    const initialAnalytics = await makeRequest('GET', '/api/analytics', null, {
      authorization: `Bearer ${studentToken}`,
    });

    assert(initialAnalytics.statusCode === 200, 'GET /api/analytics returns 200');
    const payload = initialAnalytics.data?.data;
    assert(Boolean(payload), 'Payload returned data object');
    assert(payload.summary.data_mode === 'ACTUAL_USER_DATA', 'Data mode is marked ACTUAL_USER_DATA');
    assert(payload.summary.student_name === 'Sarah Chen', 'Student name correctly matches');

    // Retrieve the student_profile id
    const profileRes = await query('SELECT id FROM student_profiles WHERE user_id = $1', [studentUserId]);
    studentProfileId = profileRes.rows[0].id;
    assert(Boolean(studentProfileId), 'Student profile identified: ' + studentProfileId);

    // --- Step 4: Verify All 8 Required Dimensions in Payload ---
    console.log('\n--- Step 4: Verify 8 Core Analytics Dimensions ---');

    // 1. Career Readiness Over Time
    assert(Boolean(payload.career_readiness), 'Dimension 1: Career readiness present');
    assert(payload.career_readiness.actual_history.length >= 1, 'Career readiness actual history recorded');
    assert(payload.career_readiness.actual_history[0].is_demo === false, 'Actual readiness points marked is_demo = false');
    assert(payload.career_readiness.benchmark_trajectory.length === 6, 'Benchmark trajectory provided with 6 milestones');
    assert(payload.career_readiness.benchmark_trajectory[0].is_demo === true, 'Benchmark points marked is_demo = true');

    // 2. Resume Score History
    assert(Boolean(payload.resume_scores), 'Dimension 2: Resume scores present');
    assert(Array.isArray(payload.resume_scores.actual_history), 'Resume actual history is array');

    // 3. Skill Progress
    assert(Boolean(payload.skill_progress), 'Dimension 3: Skill progress present');
    assert(Array.isArray(payload.skill_progress.proficiency_breakdown), 'Proficiency breakdown is array');
    assert(payload.skill_progress.is_demo === false, 'Skill progress marked is_demo = false');

    // 4. Learning Hours
    assert(Boolean(payload.learning_hours), 'Dimension 4: Learning hours present');
    assert(typeof payload.learning_hours.total_estimated_hours === 'number', 'Total estimated hours is number');
    assert(Array.isArray(payload.learning_hours.hours_by_skill), 'Hours by skill is array');

    // 5. Assessment Performance
    assert(Boolean(payload.assessment_performance), 'Dimension 5: Assessment performance present');
    assert(Array.isArray(payload.assessment_performance.assessments_by_skill), 'Assessments by skill is array');

    // 6. Applications Pipeline
    assert(Boolean(payload.applications_pipeline), 'Dimension 6: Applications pipeline present');
    assert(Array.isArray(payload.applications_pipeline.funnel), 'Applications funnel is array');
    assert(payload.applications_pipeline.conversion_rates !== undefined, 'Conversion rates computed');

    // 7. Mock Interview Performance
    assert(Boolean(payload.interview_performance), 'Dimension 7: Mock interview performance present');
    assert(Array.isArray(payload.interview_performance.rubric_radar), 'Rubric radar dataset is array');
    assert(payload.interview_performance.rubric_radar.length === 5, 'Rubric radar includes all 5 key dimensions');

    // 8. Job Match Distribution
    assert(Boolean(payload.job_match_distribution), 'Dimension 8: Job match distribution present');
    assert(Array.isArray(payload.job_match_distribution.distribution), 'Job match distribution is array');
    assert(payload.job_match_distribution.distribution.length === 5, '5 distribution fit tiers represented');

    // --- Step 5: Seed Real Assessment History to Verify Score Deltas & Actionable Insights ---
    console.log('\n--- Step 5: Test Real Data Delta & Actionable Insights ---');
    // Seed attempt 1 for SQL: 70%
    await query(
      `INSERT INTO skill_assessments 
       (id, student_profile_id, skill_id, skill_name, status, current_difficulty, score_percentage, total_questions, correct_answers, passed, proficiency_awarded, time_taken_seconds, difficulty_progression)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      ['sql-att-1', studentProfileId, 's-sql', 'SQL', 'COMPLETED', 'Medium', 70.00, 10, 7, true, 'Intermediate', 360, '[]']
    );
    await new Promise((r) => setTimeout(r, 25));

    // Seed attempt 2 for SQL: 88% (an 18% increase as specifically cited in prompt!)
    await query(
      `INSERT INTO skill_assessments 
       (id, student_profile_id, skill_id, skill_name, status, current_difficulty, score_percentage, total_questions, correct_answers, passed, proficiency_awarded, time_taken_seconds, difficulty_progression)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      ['sql-att-2', studentProfileId, 's-sql', 'SQL', 'COMPLETED', 'Hard', 88.00, 10, 9, true, 'Advanced', 310, '[]']
    );

    // Seed Python assessment: 85%
    await query(
      `INSERT INTO skill_assessments 
       (id, student_profile_id, skill_id, skill_name, status, current_difficulty, score_percentage, total_questions, correct_answers, passed, proficiency_awarded, time_taken_seconds, difficulty_progression)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      ['py-att-1', studentProfileId, 's-py', 'Python', 'COMPLETED', 'Medium', 85.00, 10, 8, true, 'Advanced', 420, '[]']
    );

    // Seed 2 Job Applications
    await query(
      `INSERT INTO job_applications (
        student_profile_id, job_id, company_name, role_title,
        location, salary_range, status, applied_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [studentProfileId, null, 'Google DeepMind', 'Machine Learning Engineer', 'Mountain View, CA', '$180k', 'INTERVIEW', new Date().toISOString().split('T')[0]]
    );
    await query(
      `INSERT INTO job_applications (
        student_profile_id, job_id, company_name, role_title,
        location, salary_range, status, applied_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [studentProfileId, null, 'Anthropic', 'AI Research Engineer', 'San Francisco, CA', '$190k', 'APPLIED', new Date().toISOString().split('T')[0]]
    );

    // Refetch Analytics after seeding real records
    const updatedAnalytics = await makeRequest('GET', '/api/analytics', null, {
      authorization: `Bearer ${studentToken}`,
    });

    assert(updatedAnalytics.statusCode === 200, 'GET /api/analytics after real data seeding returns 200');
    const updatedPayload = updatedAnalytics.data?.data;

    // Check Assessment Delta
    const sqlPerf = updatedPayload.assessment_performance.assessments_by_skill.find((s) => s.skill === 'SQL');
    assert(Boolean(sqlPerf), 'Found SQL assessment performance');
    assert(sqlPerf.score === 88, 'Latest SQL score is 88%');
    assert(sqlPerf.previous_score === 70, 'Previous SQL score was 70%');
    assert(sqlPerf.delta === 18, 'Calculated score increase is exactly +18%');
    assert(sqlPerf.delta_label === '+18%', 'Delta label formatted as +18%');

    // Check Actionable Insights generated from this real delta
    const insights = updatedPayload.actionable_insights || [];
    assert(insights.length >= 2, `Actionable insights generated (count: ${insights.length})`);

    const sqlInsight = insights.find(
      (ins) => ins.description.includes('SQL assessment score increased by 18%')
    );
    assert(
      Boolean(sqlInsight),
      'Exact actionable insight generated: "Your SQL assessment score increased by 18% this month (from 70% to 88%)."',
      JSON.stringify(insights.map((i) => i.description))
    );
    assert(sqlInsight.data_source === 'ACTUAL_USER_DATA', 'Insight explicitly tagged as ACTUAL_USER_DATA');

    // Check Application Funnel with 2 seeded applications
    assert(updatedPayload.applications_pipeline.total_applications === 2, 'Total applications counted: 2');
    assert(updatedPayload.applications_pipeline.by_status.INTERVIEW === 1, 'Interview status counted: 1');
    assert(updatedPayload.applications_pipeline.by_status.APPLIED === 1, 'Applied status counted: 1');
    assert(
      updatedPayload.applications_pipeline.conversion_rates.applied_to_interview === 50,
      'Applied to Interview conversion rate accurately computed as 50%'
    );

    // --- Step 6: Record Career Readiness Snapshot ---
    console.log('\n--- Step 6: Record Career Readiness Snapshot ---');
    const snapshotRes = await makeRequest(
      'POST',
      '/api/analytics/snapshot',
      {
        score: 78.5,
        milestone: 'Verified Advanced SQL & Python Proficiency',
        breakdown: { skills: 35, projects: 20, assessments: 20 },
      },
      { authorization: `Bearer ${studentToken}` }
    );

    assert(snapshotRes.statusCode === 201, 'POST /api/analytics/snapshot returns 201');
    assert(snapshotRes.data?.data?.score === 78.5, 'Recorded score matches 78.5%');

    // Check that GET /api/analytics includes the new actual snapshot
    const finalAnalytics = await makeRequest('GET', '/api/analytics', null, {
      authorization: `Bearer ${studentToken}`,
    });
    const finalHistory = finalAnalytics.data?.data?.career_readiness?.actual_history || [];
    const recordedSnapshot = finalHistory.find((h) => h.milestone === 'Verified Advanced SQL & Python Proficiency');
    assert(Boolean(recordedSnapshot), 'Newly recorded snapshot appears in actual_history');
    assert(recordedSnapshot.is_demo === false, 'Recorded snapshot strictly marked is_demo = false');

    console.log('\n====================================================');
    console.log(`  All Phase 20 Career Analytics Tests Passed! (${passedCount}/${totalCount})`);
    console.log('====================================================\n');
  } catch (err) {
    console.error('Fatal error during test run:', err);
    process.exit(1);
  }
}

runTests();
