process.env.NODE_ENV = 'test';
import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import app from './src/app.js';
import { uploadResumeFile } from './src/controllers/resume.controller.js';

let passedCount = 0;
let totalCount = 0;

function assert(condition, testName, details = '') {
  totalCount++;
  if (condition) {
    passedCount++;
    console.log(`  ✓ PASS: ${testName}`);
  } else {
    console.error(`  ✗ FAIL: ${testName} ${details ? `(${details})` : ''}`);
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

function invokeController(handler, reqMock) {
  return new Promise((resolve) => {
    const resMock = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        resolve({ statusCode: this.statusCode, data: payload });
      },
    };
    handler(reqMock, resMock, (err) => {
      resolve({ statusCode: 500, error: err });
    });
  });
}

async function runTests() {
  console.log('====================================================');
  console.log('  CareerPilot AI - Phase 7 AI Resume Analyzer Tests');
  console.log('====================================================\n');

  // Step 1: Authentication Setup
  console.log('--- Step 1: User Registration & Tokens ---');
  const studentEmail = `alex_ai_${Date.now()}@mit.edu`;
  const studentReg = await makeRequest('POST', '/api/auth/register', {
    email: studentEmail,
    password: 'Password@123',
    fullName: 'Alex Chen',
    role: 'STUDENT',
  });
  assert(studentReg.statusCode === 201, 'Student registered successfully (201)');
  const studentToken = studentReg.data?.data?.accessToken;
  const studentUser = studentReg.data?.data?.user;
  assert(Boolean(studentToken), 'Student acquired access token');

  const recruiterEmail = `sarah_ai_${Date.now()}@google.com`;
  const recruiterReg = await makeRequest('POST', '/api/auth/register', {
    email: recruiterEmail,
    password: 'Password@123',
    fullName: 'Sarah Jenkins',
    role: 'RECRUITER',
    companyName: 'Google',
  });
  assert(recruiterReg.statusCode === 201, 'Recruiter registered successfully (201)');
  const recruiterToken = recruiterReg.data?.data?.accessToken;
  assert(Boolean(recruiterToken), 'Recruiter acquired access token');

  // Step 2: Upload Sample Resume
  console.log('\n--- Step 2: Resume Upload & Structured Seeding ---');
  const sampleResumeText = `
Alex Chen
alex.chen@mit.edu | +1-617-555-0199 | linkedin.com/in/alexchen-dev | github.com/alexchen-ai
Cambridge, MA

EDUCATION
Massachusetts Institute of Technology (MIT) - B.S. in Computer Science & Engineering (2022 - 2026)
Relevant Coursework: Distributed Systems, Algorithms, Deep Learning, Operating Systems

TECHNICAL SKILLS
Languages: Python, TypeScript, JavaScript, Go, SQL, C++
Frameworks & Libraries: React, Node.js, Express.js, FastAPI, PyTorch, Tailwind CSS
Databases & Tools: PostgreSQL, MongoDB, Redis, Docker, AWS, Git

EXPERIENCE
Software Engineering Intern - CloudScale Technologies (Summer 2024)
• Built high-throughput microservices in Go and Node.js serving 1M daily requests.
• Optimized PostgreSQL query performance, reducing p99 latency from 450ms to 85ms.
• Designed real-time telemetry dashboard using React and Tailwind CSS.

Undergraduate AI Researcher - MIT CSAIL (Jan 2024 - Present)
• Fine-tuned transformer models for biomedical sequence analysis using PyTorch and HuggingFace.
• Published benchmark metrics across 12 genomic datasets.

PROJECTS
CareerPilot AI - Autonomous Career Navigation Engine
• Full-stack platform featuring resume analysis, skill gap assessment, and personalized learning roadmaps.
• Built backend with Express, FastAPI ML pipeline, and PostgreSQL database.

NeuroSync - Real-Time Collaborative Canvas
• Canvas drawing tool with WebSockets synchronization and operational transform conflict resolution.

CERTIFICATIONS
• AWS Certified Cloud Practitioner (2024)
• DeepLearning.AI Deep Learning Specialization

ACHIEVEMENTS
• 1st Place - MIT Hackathon 2024 (Healthcare Track)
• Dean's Honor Roll (All semesters)
`;

  const uploadsDir = path.join(process.cwd(), 'uploads', 'resumes');
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

  const tempFileName = `${crypto.randomUUID()}.txt`;
  const tempFilePath = path.join(uploadsDir, tempFileName);
  fs.writeFileSync(tempFilePath, sampleResumeText, 'utf8');

  const uploadReqMock = {
    user: { id: studentUser.id, email: studentUser.email, role: 'STUDENT' },
    file: {
      filename: tempFileName,
      originalname: 'Alex_Chen_Resume.pdf',
      path: tempFilePath,
      mimetype: 'text/plain',
      size: Buffer.byteLength(sampleResumeText),
    },
  };

  const uploadRes = await invokeController(uploadResumeFile, uploadReqMock);
  assert(uploadRes.statusCode === 201, 'Sample resume uploaded for analysis (201)');
  const resumeId = uploadRes.data?.data?.resume?.id;
  assert(Boolean(resumeId), `Resume created with ID: ${resumeId}`);

  // Step 3: POST /api/resume/analyze
  console.log('\n--- Step 3: POST /api/resume/analyze Scoring ---');
  const analyzeRes = await makeRequest(
    'POST',
    '/api/resume/analyze',
    { id: resumeId },
    { authorization: `Bearer ${studentToken}` }
  );

  assert(analyzeRes.statusCode === 200, 'POST /api/resume/analyze returns 200 OK', JSON.stringify(analyzeRes.data));
  const aiData = analyzeRes.data?.data;

  // Transparent Scoring Verification
  assert(
    typeof aiData?.overall_score === 'number' && aiData.overall_score >= 70 && aiData.overall_score <= 100,
    `Overall resume score is transparent and calibrated: ${aiData?.overall_score}/100`
  );

  const breakdown = aiData?.breakdown;
  assert(Boolean(breakdown), 'Response includes multi-dimensional score breakdown');
  assert(typeof breakdown?.ats_compatibility === 'number', `ATS Compatibility: ${breakdown?.ats_compatibility}/100`);
  assert(typeof breakdown?.technical_skills === 'number', `Technical Skills: ${breakdown?.technical_skills}/100`);
  assert(typeof breakdown?.projects === 'number', `Projects Score: ${breakdown?.projects}/100`);
  assert(typeof breakdown?.experience === 'number', `Experience Score: ${breakdown?.experience}/100`);
  assert(typeof breakdown?.education === 'number', `Education Score: ${breakdown?.education}/100`);
  assert(typeof breakdown?.achievements === 'number', `Achievements Score: ${breakdown?.achievements}/100`);
  assert(typeof breakdown?.formatting === 'number', `Formatting Score: ${breakdown?.formatting}/100`);

  // Strengths & Weaknesses
  assert(
    Array.isArray(aiData?.strengths) && aiData.strengths.length > 0,
    `Identified strengths (${aiData?.strengths?.length} items): "${aiData?.strengths?.[0]}"`
  );
  assert(
    Array.isArray(aiData?.weaknesses) && aiData.weaknesses.length > 0,
    `Identified weaknesses (${aiData?.weaknesses?.length} items): "${aiData?.weaknesses?.[0]}"`
  );

  // Missing Skills & Recommendations
  assert(
    Array.isArray(aiData?.missing_skills),
    `Identified missing high-demand skills: [${aiData?.missing_skills?.join(', ')}]`
  );
  assert(
    Array.isArray(aiData?.recommendations) && aiData.recommendations.length > 0,
    `Generated improvement recommendations (${aiData?.recommendations?.length} items)`
  );
  assert(Boolean(aiData?.quality_assessment), `Assessed Quality Tier: "${aiData?.quality_assessment}"`);

  // Step 4: GET /api/resume/:id/analysis
  console.log('\n--- Step 4: GET /api/resume/:id/analysis Retrieval ---');
  const getAnalysisRes = await makeRequest(
    'GET',
    `/api/resume/${resumeId}/analysis`,
    null,
    { authorization: `Bearer ${studentToken}` }
  );

  assert(getAnalysisRes.statusCode === 200, 'GET /api/resume/:id/analysis returns 200 OK');
  assert(
    getAnalysisRes.data?.data?.analysis?.overall_score === aiData.overall_score,
    'Retrieved analysis reflects persisted score'
  );

  // Step 5: POST /api/resume/improve
  console.log('\n--- Step 5: POST /api/resume/improve Text Enhancement ---');
  const improveRes = await makeRequest(
    'POST',
    '/api/resume/improve',
    {
      text: 'helped build a website and worked with db and fixed bugs',
      section: 'experience',
    },
    { authorization: `Bearer ${studentToken}` }
  );

  assert(improveRes.statusCode === 200, 'POST /api/resume/improve returns 200 OK');
  const impData = improveRes.data?.data;
  assert(impData?.improved && impData.improved !== impData.original, 'Wording enhanced to active voice');
  assert(
    Array.isArray(impData?.action_verbs_added) && impData.action_verbs_added.length > 0,
    `Action verbs incorporated: [${impData?.action_verbs_added?.join(', ')}]`
  );
  assert(
    impData?.disclaimer && impData.disclaimer.includes('reviewed for factual accuracy'),
    'Includes mandatory non-fabrication disclaimer'
  );

  // Rejection of invalid / empty improvement text
  const shortImproveRes = await makeRequest(
    'POST',
    '/api/resume/improve',
    { text: 'a' },
    { authorization: `Bearer ${studentToken}` }
  );
  assert(shortImproveRes.statusCode === 400, 'Rejects short text (< 3 chars) with 400 Bad Request');

  // Role & JD Tailoring
  const tailorRes = await makeRequest(
    'POST',
    '/api/resume/tailor',
    {
      targetRole: 'Backend Software Engineer',
      jobDescription: 'Build Node.js microservices with PostgreSQL, Redis, and Docker.',
      summary: 'Software engineer building web apps.',
      skills: { languages: ['JavaScript'], frameworks: ['React'], tools: ['Git'] },
    },
    { authorization: `Bearer ${studentToken}` }
  );
  assert(tailorRes.statusCode === 200, 'POST /api/resume/tailor returns 200 OK');
  assert(typeof tailorRes.data?.data?.tailoredSummary === 'string' && tailorRes.data.data.tailoredSummary.length > 15, 'Returns tailored summary');
  assert(Array.isArray(tailorRes.data?.data?.recommendedKeywords), 'Returns recommended keywords array');

  // Step 6: Security & RBAC Boundaries
  console.log('\n--- Step 6: RBAC & Security Boundaries ---');
  const recruiterDenied = await makeRequest(
    'POST',
    '/api/resume/analyze',
    { id: resumeId },
    { authorization: `Bearer ${recruiterToken}` }
  );
  assert(recruiterDenied.statusCode === 403, 'Recruiter role is forbidden from analyzing student resume (403)');

  const unauthDenied = await makeRequest('POST', '/api/resume/analyze', { id: resumeId });
  assert(unauthDenied.statusCode === 401, 'Unauthenticated request is rejected (401)');

  // Clean up disk
  try {
    if (fs.existsSync(tempFilePath)) fs.unlinkSync(tempFilePath);
  } catch {}

  console.log('\n====================================================');
  console.log(`  Tests Passed: ${passedCount} / ${totalCount}`);
  console.log('====================================================\n');

  if (passedCount !== totalCount) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Test execution error:', err);
  process.exit(1);
});
