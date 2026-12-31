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
  console.log('  CareerPilot AI - Phase 15 AI Mock Interview System');
  console.log('====================================================\n');

  try {
    // ----------------------------------------------------
    // Step 1: Candidate Registration & Authentication
    // ----------------------------------------------------
    console.log('--- Step 1: Register Candidate & Recruiter ---');
    const studentEmail = `candidate-interview-${Date.now()}@test.com`;
    const regRes = await makeRequest('POST', '/api/auth/register', {
      email: studentEmail,
      password: 'Password@123',
      fullName: 'Alex Vance',
      role: 'STUDENT',
    });
    assert(regRes.statusCode === 201, 'Student user registered successfully');
    const studentToken = regRes.data.data.accessToken;
    const studentHeaders = { authorization: `Bearer ${studentToken}` };

    // Register recruiter to test RBAC protection
    const recEmail = `recruiter-interview-${Date.now()}@test.com`;
    const recReg = await makeRequest('POST', '/api/auth/register', {
      email: recEmail,
      password: 'Password@123',
      fullName: 'Sarah Recruiter',
      role: 'RECRUITER',
    });
    assert(recReg.statusCode === 201, 'Recruiter user registered successfully');
    const recruiterToken = recReg.data.data.accessToken;
    const recruiterHeaders = { authorization: `Bearer ${recruiterToken}` };

    // Update student profile with target career
    const profRes = await makeRequest(
      'PUT',
      '/api/profile',
      {
        full_name: 'Alex Vance',
        target_career: 'Machine Learning Engineer',
        experience_level: 'Intermediate',
        preferred_roles: ['Machine Learning Engineer', 'Software Engineer'],
      },
      studentHeaders
    );
    assert(profRes.statusCode === 200, 'Student profile initialized with target career');

    // ----------------------------------------------------
    // Step 2: Start Mock Interview Sessions across Types
    // ----------------------------------------------------
    console.log('\n--- Step 2: Start Mock Interview (POST /api/interviews/start) ---');

    // 2.1 Start Technical Interview
    const techStartRes = await makeRequest(
      'POST',
      '/api/interviews/start',
      {
        role_title: 'Machine Learning Engineer',
        experience_level: 'Intermediate',
        interview_type: 'Technical',
        total_questions: 3,
      },
      studentHeaders
    );
    assert(techStartRes.statusCode === 201, 'Technical interview session initiated');
    assert(techStartRes.data.data.interview_id !== undefined, 'Interview session returns unique ID');
    assert(techStartRes.data.data.interview_type === 'Technical', 'Interview type is Technical');
    assert(techStartRes.data.data.total_questions === 3, 'Total questions set to 3');
    assert(techStartRes.data.data.current_question_index === 0, 'Current question index starts at 0');
    assert(techStartRes.data.data.current_question !== undefined, 'First question payload included');
    assert(typeof techStartRes.data.data.current_question.question === 'string', 'Question prompt is string');
    assert(Array.isArray(techStartRes.data.data.current_question.hints), 'Hints array provided');

    const techInterviewId = techStartRes.data.data.interview_id;

    // 2.2 Start System Design Interview
    const sysStartRes = await makeRequest(
      'POST',
      '/api/interviews',
      {
        role_title: 'Software Engineer',
        experience_level: 'Advanced',
        interview_type: 'System Design',
        total_questions: 3,
      },
      studentHeaders
    );
    assert(sysStartRes.statusCode === 201, 'System Design interview session initiated via POST /api/interviews');
    assert(sysStartRes.data.data.interview_type === 'System Design', 'Interview type is System Design');
    const sysInterviewId = sysStartRes.data.data.interview_id;

    // 2.3 Start Behavioral Interview
    const behStartRes = await makeRequest(
      'POST',
      '/api/interviews/start',
      {
        role_title: 'Software Engineer',
        experience_level: 'Intermediate',
        interview_type: 'Behavioral',
        total_questions: 3,
      },
      studentHeaders
    );
    assert(behStartRes.statusCode === 201, 'Behavioral interview session initiated');
    assert(behStartRes.data.data.interview_type === 'Behavioral', 'Interview type is Behavioral');

    // ----------------------------------------------------
    // Step 3: Question-by-Question Flow & 7-Dimension Rubric
    // ----------------------------------------------------
    console.log('\n--- Step 3: Submit Answers & Evaluate 7 Dimensions (POST /api/interviews/:id/answer) ---');

    // Question 1: Comprehensive High-Scoring Answer
    const q1Answer = `
      To detect data drift and concept drift in a production machine learning pipeline, I establish continuous feature distribution monitoring.
      First, we monitor input covariates using statistical tests like the Kolmogorov-Smirnov test (KS-test) for continuous numerical features and Chi-square tests or Population Stability Index (PSI) for categorical data.
      Second, when ground truth labels arrive, we measure concept drift by tracking performance metrics such as precision, recall, and log-loss against benchmark baselines.
      If drift thresholds exceed a PSI of 0.25, automated re-training triggers execute via our CI/CD pipeline using Evidently AI and Prometheus alerts.
      We evaluate trade-offs between batch drift detection and streaming drift counters to optimize monitoring latency and compute cost.
    `;

    const ans1Res = await makeRequest(
      'POST',
      `/api/interviews/${techInterviewId}/answer`,
      {
        question_index: 0,
        answer: q1Answer,
        duration_seconds: 95,
      },
      studentHeaders
    );

    assert(ans1Res.statusCode === 200, 'Answer 1 submitted and evaluated');
    assert(ans1Res.data.data.is_completed === false, 'Interview is not completed after Q1');
    assert(ans1Res.data.data.current_question_index === 1, 'Current question index advanced to 1');
    assert(ans1Res.data.data.next_question !== undefined, 'Next question payload provided');

    // Inspect 7-Dimension Evaluation Breakdown
    const eval1 = ans1Res.data.data.evaluation;
    assert(eval1.score >= 70, `Evaluation score is high (${eval1.score}/100)`);
    assert(typeof eval1.dimension_scores === 'object', 'Dimension scores object returned');
    assert(eval1.dimension_scores.technical_accuracy >= 65, 'Technical accuracy evaluated');
    assert(eval1.dimension_scores.communication >= 65, 'Communication evaluated');
    assert(eval1.dimension_scores.completeness >= 65, 'Completeness evaluated');
    assert(eval1.dimension_scores.clarity >= 65, 'Clarity evaluated');
    assert(eval1.dimension_scores.relevance >= 65, 'Relevance evaluated');
    assert(eval1.dimension_scores.problem_solving >= 60, 'Problem solving evaluated');
    assert(eval1.dimension_scores.confidence >= 65, 'Confidence evaluated');
    assert(Array.isArray(eval1.strengths) && eval1.strengths.length > 0, 'Strengths provided');
    assert(Array.isArray(eval1.weaknesses), 'Weaknesses provided');
    assert(typeof eval1.actionable_feedback === 'string', 'Actionable feedback generated');
    assert(eval1.matched_concepts.length > 0, 'Concept coverage verified');

    // Question 2: Intermediate Answer
    const q2Answer = `
      The vanishing gradient problem occurs in deep neural networks due to the chain rule of calculus during backpropagation, where multiplying small partial derivatives across many layers decays gradients exponentially.
      Architectures like ResNet solve this using residual identity skip connections that allow gradients to flow back directly without continuous attenuation.
      Transformers use layer normalization and residual connections alongside careful initialization and gradient clipping to stabilize training.
    `;

    const ans2Res = await makeRequest(
      'POST',
      `/api/interviews/${techInterviewId}/answer`,
      {
        question_index: 1,
        answer: q2Answer,
        duration_seconds: 70,
      },
      studentHeaders
    );

    assert(ans2Res.statusCode === 200, 'Answer 2 submitted and evaluated');
    assert(ans2Res.data.data.is_completed === false, 'Interview still in progress after Q2');
    assert(ans2Res.data.data.current_question_index === 2, 'Current question index advanced to 2');

    // Question 3: Final Question -> Completes Interview
    const q3Answer = `
      To optimize a deep learning model for low-latency real-time inference, I apply post-training quantization to INT8 or FP16 to reduce memory bandwidth and arithmetic overhead.
      Next, we prune redundant parameters and consider knowledge distillation into a compact student model.
      At the runtime layer, we compile the model graph using TensorRT or ONNX Runtime with kernel fusion, and configure micro-batching with asynchronous GPU execution.
    `;

    const ans3Res = await makeRequest(
      'POST',
      `/api/interviews/${techInterviewId}/answer`,
      {
        question_index: 2,
        answer: q3Answer,
        duration_seconds: 85,
      },
      studentHeaders
    );

    assert(ans3Res.statusCode === 200, 'Answer 3 submitted');
    assert(ans3Res.data.data.is_completed === true, 'Interview marked completed after final question');
    assert(ans3Res.data.data.final_report !== undefined, 'Final report generated automatically');

    // ----------------------------------------------------
    // Step 4: Validate Final Report Synthesis
    // ----------------------------------------------------
    console.log('\n--- Step 4: Validate Final Report & Synthesis ---');
    const finalReport = ans3Res.data.data.final_report;

    assert(finalReport.status === 'COMPLETED', 'Final report status is COMPLETED');
    assert(finalReport.overall_score >= 70, `Overall score synthesized accurately: ${finalReport.overall_score}/100`);
    assert(finalReport.performance_level !== undefined, `Performance level determined: "${finalReport.performance_level}"`);
    assert(typeof finalReport.dimension_scores === 'object', '7-dimension summary scores present');
    assert(finalReport.dimension_scores.technical_accuracy > 0, 'Technical accuracy average recorded');
    assert(finalReport.dimension_scores.communication > 0, 'Communication average recorded');
    assert(finalReport.dimension_scores.completeness > 0, 'Completeness average recorded');
    assert(finalReport.dimension_scores.clarity > 0, 'Clarity average recorded');
    assert(finalReport.dimension_scores.relevance > 0, 'Relevance average recorded');
    assert(finalReport.dimension_scores.problem_solving > 0, 'Problem solving average recorded');
    assert(finalReport.dimension_scores.confidence > 0, 'Confidence average recorded');
    assert(Array.isArray(finalReport.strengths) && finalReport.strengths.length > 0, 'Candidate strengths aggregated');
    assert(Array.isArray(finalReport.weaknesses) && finalReport.weaknesses.length > 0, 'Candidate weaknesses aggregated');
    assert(Array.isArray(finalReport.recommendations) && finalReport.recommendations.length > 0, 'Actionable recommendations provided');
    assert(Array.isArray(finalReport.questions_to_practice) && finalReport.questions_to_practice.length > 0, 'Targeted practice questions recommended');
    assert(Array.isArray(finalReport.qa_breakdown) && finalReport.qa_breakdown.length === 3, 'All 3 QA records included in report breakdown');

    // ----------------------------------------------------
    // Step 5: Fetch Interview Session by ID (GET /api/interviews/:id)
    // ----------------------------------------------------
    console.log('\n--- Step 5: Retrieve Interview by ID (GET /api/interviews/:id) ---');
    const getRes = await makeRequest('GET', `/api/interviews/${techInterviewId}`, null, studentHeaders);
    assert(getRes.statusCode === 200, 'Interview retrieved by ID');
    assert(getRes.data.data.id === techInterviewId, 'Returned interview matches requested ID');
    assert(getRes.data.data.status === 'COMPLETED', 'Interview status is COMPLETED');
    assert(getRes.data.data.overall_score !== null, 'Overall score stored in database');
    assert(Array.isArray(getRes.data.data.questions) && getRes.data.data.questions.length === 3, 'All questions retrieved with answers and evaluations');

    // ----------------------------------------------------
    // Step 6: Interview History & Analytics (GET /api/interviews)
    // ----------------------------------------------------
    console.log('\n--- Step 6: Interview History & Analytics (GET /api/interviews) ---');
    const histRes = await makeRequest('GET', '/api/interviews', null, studentHeaders);
    assert(histRes.statusCode === 200, 'Interview history retrieved');
    assert(Array.isArray(histRes.data.data.interviews), 'Interviews list is an array');
    assert(histRes.data.data.interviews.length >= 3, 'History contains multiple interview sessions');

    const analytics = histRes.data.data.analytics;
    assert(analytics.total_interviews >= 3, 'Total interviews tracked in analytics');
    assert(analytics.completed_interviews >= 1, 'Completed interviews count accurate');
    assert(analytics.average_score > 0, `Average score computed: ${analytics.average_score}`);
    assert(analytics.highest_score > 0, `Highest score computed: ${analytics.highest_score}`);
    assert(typeof analytics.type_distribution === 'object', 'Type distribution computed');
    assert(analytics.type_distribution.Technical >= 1, 'Technical interview counted in distribution');
    assert(typeof analytics.dimension_averages === 'object', 'Dimension averages calculated across sessions');

    // Also test alias GET /api/interview (singular)
    const singularHist = await makeRequest('GET', '/api/interview', null, studentHeaders);
    assert(singularHist.statusCode === 200, 'Singular route GET /api/interview works seamlessly');

    // ----------------------------------------------------
    // Step 7: Explicit Early Completion (POST /api/interviews/:id/complete)
    // ----------------------------------------------------
    console.log('\n--- Step 7: Explicit Completion on System Design Session ---');
    // Answer 1 question in System Design
    await makeRequest(
      'POST',
      `/api/interviews/${sysInterviewId}/answer`,
      {
        question_index: 0,
        answer: 'To design Bit.ly, I use base62 hashing on 64-bit Snowflake IDs, write to sharded PostgreSQL and cache the top 20% hot URLs with Redis.',
        duration_seconds: 45,
      },
      studentHeaders
    );

    // Call code scratchpad review before deleting
    const codeReviewRes = await makeRequest(
      'POST',
      `/api/interviews/${sysInterviewId}/code-review`,
      {
        language: 'JavaScript',
        question: 'Encode and decode short URLs',
        code: 'function encode(id) { const chars = "0123456789abcdef"; let res = ""; while (id > 0) { res = chars[id % 16] + res; id = Math.floor(id / 16); } return res || "0"; }',
      },
      studentHeaders
    );
    assert(codeReviewRes.statusCode === 200, 'POST /api/interviews/:id/code-review returns 200 OK');
    assert(typeof codeReviewRes.data?.data?.time_complexity === 'string', 'Code review returns time complexity estimate');
    assert(typeof codeReviewRes.data?.data?.score === 'number', 'Code review returns numeric score');

    // Call explicit completion
    const compRes = await makeRequest('POST', `/api/interviews/${sysInterviewId}/complete`, null, studentHeaders);
    assert(compRes.statusCode === 200, 'Interview manually completed via POST /complete');
    assert(compRes.data.data.status === 'COMPLETED', 'Interview status set to COMPLETED');
    assert(compRes.data.data.overall_score > 0, 'Score synthesized for answered question');

    // ----------------------------------------------------
    // Step 8: Error Handling & Security Boundaries
    // ----------------------------------------------------
    console.log('\n--- Step 8: Error Handling & RBAC Protection ---');

    // 8.1 Cannot answer completed interview
    const errAns = await makeRequest(
      'POST',
      `/api/interviews/${techInterviewId}/answer`,
      {
        question_index: 0,
        answer: 'Trying to answer again',
      },
      studentHeaders
    );
    assert(errAns.statusCode === 400, 'Submitting answer to already completed interview rejected with 400');

    // 8.2 Non-existent interview returns 404
    const errNotFound = await makeRequest('GET', '/api/interviews/00000000-0000-0000-0000-000000000000', null, studentHeaders);
    assert(errNotFound.statusCode === 404, 'Non-existent interview returns 404');

    // 8.3 Recruiter cannot access student mock interview endpoints (RBAC 403)
    const errRecruiter = await makeRequest('GET', '/api/interviews', null, recruiterHeaders);
    assert(errRecruiter.statusCode === 403, 'Recruiter role is forbidden on student mock interviews (403)');

    // ----------------------------------------------------
    // Step 9: Delete Interview Session (DELETE /api/interviews/:id)
    // ----------------------------------------------------
    console.log('\n--- Step 9: Delete Interview Session (DELETE /api/interviews/:id) ---');
    const delRes = await makeRequest('DELETE', `/api/interviews/${sysInterviewId}`, null, studentHeaders);
    assert(delRes.statusCode === 200, 'Interview deleted successfully');

    // Verify it is gone
    const verifyDel = await makeRequest('GET', `/api/interviews/${sysInterviewId}`, null, studentHeaders);
    assert(verifyDel.statusCode === 404, 'Deleted interview is no longer retrievable (404)');

    console.log('\n====================================================');
    console.log(`  Phase 15 Verification Complete: ${passedCount}/${totalCount} tests passed!`);
    console.log('====================================================\n');
  } catch (error) {
    console.error('Test execution failed:', error);
    process.exit(1);
  }
}

runTests();
