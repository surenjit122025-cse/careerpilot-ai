process.env.NODE_ENV = 'test';
import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import app from './src/app.js';
import { uploadResume } from './src/middleware/upload.js';
import { uploadResumeFile } from './src/controllers/resume.controller.js';
import { parseResumeText } from './src/utils/resumeParser.js';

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
      const setCookie = res.getHeader('set-cookie');
      try {
        const json = JSON.parse(responseBody);
        resolve({ statusCode: res.statusCode, data: json, setCookie });
      } catch (err) {
        resolve({ statusCode: res.statusCode, raw: responseBody, setCookie });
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
  console.log('  CareerPilot AI - Phase 6 Resume Upload & Parsing');
  console.log('====================================================\n');

  // Step 1: User Authentication Setup
  console.log('--- Step 1: User Authentication Setup ---');
  const studentEmail = `alex_${Date.now()}@mit.edu`;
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

  const recruiterEmail = `sarah_${Date.now()}@google.com`;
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

  // Step 2: Prohibited Executable & Script File Rejection
  console.log('\n--- Step 2: Security & File Format Validation ---');
  const prohibitedExtensions = ['.exe', '.js', '.bat', '.sh', '.cmd', '.vbs', '.msi', '.bin'];
  for (const ext of prohibitedExtensions) {
    let filterErr = null;
    let allowed = null;
    uploadResume.fileFilter({}, { originalname: `payload${ext}`, mimetype: 'application/octet-stream' }, (err, ok) => {
      filterErr = err;
      allowed = ok;
    });
    assert(
      filterErr && filterErr.code === 'INVALID_FILE_TYPE' && !allowed,
      `Strictly rejects prohibited extension ${ext.toUpperCase()}`
    );
  }

  // Allowed extensions
  let pdfAllowed = false;
  uploadResume.fileFilter({}, { originalname: 'resume.pdf', mimetype: 'application/pdf' }, (err, ok) => {
    pdfAllowed = Boolean(ok && !err);
  });
  assert(pdfAllowed, 'Accepts standard PDF resume format (.pdf)');

  let docxAllowed = false;
  uploadResume.fileFilter(
    {},
    { originalname: 'cv.docx', mimetype: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
    (err, ok) => {
      docxAllowed = Boolean(ok && !err);
    }
  );
  assert(docxAllowed, 'Accepts standard Word document resume format (.docx)');

  // File size limit
  assert(uploadResume.limits.fileSize === 5 * 1024 * 1024, 'Enforces 5MB file-size upload limit');

  // Step 3: Realistic Resume Text Extraction & Section Parsing
  console.log('\n--- Step 3: Text Extraction & Section Parsing ---');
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

  const parsedDirect = parseResumeText(sampleResumeText);
  assert(parsedDirect.name === 'Alex Chen', `Accurately parsed name: "${parsedDirect.name}"`);
  assert(parsedDirect.email === 'alex.chen@mit.edu', `Accurately parsed email: "${parsedDirect.email}"`);
  assert(parsedDirect.phone.includes('555'), `Accurately parsed phone: "${parsedDirect.phone}"`);
  assert(parsedDirect.links.length >= 2, `Accurately parsed links (${parsedDirect.links.length} found)`);
  assert(
    parsedDirect.skills.includes('Python') && parsedDirect.skills.includes('React'),
    `Accurately parsed skills with taxonomy matching (${parsedDirect.skills.length} skills)`
  );
  assert(parsedDirect.education.length > 0, `Accurately extracted education (${parsedDirect.education.length} entries)`);
  assert(parsedDirect.experience.length > 0, `Accurately extracted experience (${parsedDirect.experience.length} entries)`);
  assert(parsedDirect.projects.length > 0, `Accurately extracted projects (${parsedDirect.projects.length} entries)`);
  assert(
    parsedDirect.certifications.length > 0,
    `Accurately extracted certifications (${parsedDirect.certifications.length} entries)`
  );
  assert(
    parsedDirect.achievements.length > 0,
    `Accurately extracted achievements (${parsedDirect.achievements.length} entries)`
  );

  // Step 4: Resume Controller Upload & Persistence
  console.log('\n--- Step 4: Resume Upload Controller & DB Persistence ---');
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

  const uploadResponse = await invokeController(uploadResumeFile, uploadReqMock);
  assert(uploadResponse.statusCode === 201, 'Resume upload returns 201 Created');
  assert(uploadResponse.data?.success === true, 'Upload returns success: true');

  const createdResume = uploadResponse.data?.data?.resume;
  const analysisRecord = uploadResponse.data?.data?.analysis;
  const resumeId = createdResume?.id;

  assert(Boolean(resumeId), `Created resume has valid UUID ID: ${resumeId}`);
  assert(createdResume?.status === 'PARSED', "Resume record marked status 'PARSED'");
  assert(createdResume?.original_name === 'Alex_Chen_Resume.pdf', 'Retains original filename');
  assert(analysisRecord?.name === 'Alex Chen', 'Resume analysis record persists candidate name');
  assert(
    Array.isArray(analysisRecord?.skills) && analysisRecord.skills.includes('Python'),
    'Resume analysis record persists parsed skills array'
  );

  // Missing file upload rejection
  const missingFileReq = {
    user: { id: studentUser.id, email: studentUser.email, role: 'STUDENT' },
  };
  const missingFileResponse = await invokeController(uploadResumeFile, missingFileReq);
  assert(
    missingFileResponse.statusCode === 400 && missingFileResponse.data?.errorCode === 'BAD_REQUEST',
    'Rejects upload when file is missing (400 BAD_REQUEST)'
  );

  // Step 5: GET /api/resume list
  console.log('\n--- Step 5: GET /api/resume Endpoint ---');
  const listRes = await makeRequest('GET', '/api/resume', null, {
    authorization: `Bearer ${studentToken}`,
  });
  assert(listRes.statusCode === 200, 'GET /api/resume returns 200 OK');
  assert(
    Array.isArray(listRes.data?.data) && listRes.data.data.some((r) => r.id === resumeId),
    'List contains newly uploaded resume'
  );
  assert(listRes.data?.data[0]?.analysis !== undefined, 'List entries contain joined parsed analysis');

  // Step 6: GET /api/resume/:id
  console.log('\n--- Step 6: GET /api/resume/:id Endpoint ---');
  const getSingleRes = await makeRequest('GET', `/api/resume/${resumeId}`, null, {
    authorization: `Bearer ${studentToken}`,
  });
  assert(getSingleRes.statusCode === 200, 'GET /api/resume/:id returns 200 OK');
  assert(getSingleRes.data?.data?.id === resumeId, 'Returned resume matches queried ID');
  assert(getSingleRes.data?.data?.analysis?.name === 'Alex Chen', 'Includes candidate name in structured analysis');
  assert(getSingleRes.data?.data?.analysis?.skills?.length > 0, 'Includes candidate skills in structured analysis');

  const notFoundRes = await makeRequest('GET', '/api/resume/00000000-0000-0000-0000-000000000000', null, {
    authorization: `Bearer ${studentToken}`,
  });
  assert(notFoundRes.statusCode === 404, 'GET /api/resume/:id with non-existent ID returns 404');

  // Step 7: POST /api/resume/parse
  console.log('\n--- Step 7: POST /api/resume/parse Endpoint ---');
  const reparseRes = await makeRequest(
    'POST',
    '/api/resume/parse',
    { id: resumeId },
    { authorization: `Bearer ${studentToken}` }
  );
  assert(reparseRes.statusCode === 200, 'POST /api/resume/parse returns 200 OK');
  assert(reparseRes.data?.data?.resume?.status === 'PARSED', "Re-parsed resume returns status 'PARSED'");
  assert(reparseRes.data?.data?.analysis?.name === 'Alex Chen', 'Re-parsed analysis matches candidate name');

  // Step 8: RBAC & Access Control Checks
  console.log('\n--- Step 8: Role-Based Access Control (RBAC) ---');
  const recruiterDenied = await makeRequest('GET', '/api/resume', null, {
    authorization: `Bearer ${recruiterToken}`,
  });
  assert(recruiterDenied.statusCode === 403, 'Recruiter role is forbidden from student resume routes (403 FORBIDDEN)');

  const unauthenticatedDenied = await makeRequest('GET', '/api/resume');
  assert(unauthenticatedDenied.statusCode === 401, 'Unauthenticated access rejected (401 UNAUTHORIZED)');

  // Step 9: DELETE /api/resume/:id
  console.log('\n--- Step 9: DELETE /api/resume/:id Endpoint ---');
  const deleteRes = await makeRequest('DELETE', `/api/resume/${resumeId}`, null, {
    authorization: `Bearer ${studentToken}`,
  });
  assert(deleteRes.statusCode === 200, 'DELETE /api/resume/:id returns 200 OK');

  const verifyDeleted = await makeRequest('GET', `/api/resume/${resumeId}`, null, {
    authorization: `Bearer ${studentToken}`,
  });
  assert(verifyDeleted.statusCode === 404, 'Deleted resume is no longer found (404 NOT_FOUND)', `Status: ${verifyDeleted.statusCode}, Data: ${JSON.stringify(verifyDeleted.data)}`);
  assert(!fs.existsSync(tempFilePath), 'Verified physical resume file was safely removed from disk');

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
