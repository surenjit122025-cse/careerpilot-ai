process.env.NODE_ENV = 'test';
import http from 'http';
import jwt from 'jsonwebtoken';
import { WebSocket } from 'ws';
import app from './src/app.js';
import { config } from './src/config/env.js';
import { initWebSocketServer } from './src/services/websocketService.js';

let passed = 0;
let failed = 0;

function assert(cond, label, details = '') {
  if (cond) {
    passed++;
    console.log(`  ✓ PASS: ${label}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${label}${details ? ` (${details})` : ''}`);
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
    if (body && typeof body === 'object') req.body = body;

    const res = new http.ServerResponse(req);
    let raw = '';
    res.write = (chunk) => {
      raw += chunk;
      return true;
    };
    res.end = (chunk) => {
      if (chunk) raw += chunk;
      try {
        resolve({ statusCode: res.statusCode, data: JSON.parse(raw) });
      } catch {
        resolve({ statusCode: res.statusCode, raw });
      }
    };
    app(req, res);
  });
}

console.log('\nRunning Hardening Tests (Joi Validation + WebSocket Security)...\n');

const studentToken = jwt.sign(
  { id: 'test-student-hardening', email: 'student@test.local', role: 'STUDENT' },
  config.jwt.secret,
  { expiresIn: '15m' }
);

const recruiterToken = jwt.sign(
  { id: 'test-recruiter-hardening', email: 'recruiter@test.local', role: 'RECRUITER' },
  config.jwt.secret,
  { expiresIn: '15m' }
);

// 1. Joi validation checks
const badJob = await makeRequest(
  'POST',
  '/api/jobs',
  { title: 'A', salary_min: -50 },
  { authorization: `Bearer ${recruiterToken}` }
);
assert(badJob.statusCode === 400 && badJob.data?.errorCode === 'VALIDATION_ERROR', 'Reject invalid job creation payload via Joi');

const badApp = await makeRequest(
  'POST',
  '/api/applications',
  { company_name: '', role_title: 'Engineer', status: 'INVALID_STAGE' },
  { authorization: `Bearer ${studentToken}` }
);
assert(badApp.statusCode === 400 && badApp.data?.errorCode === 'VALIDATION_ERROR', 'Reject invalid application payload/status via Joi');

const badAssessment = await makeRequest(
  'POST',
  '/api/assessments/start',
  { initial_difficulty: 'Impossible' },
  { authorization: `Bearer ${studentToken}` }
);
assert(badAssessment.statusCode === 400 && badAssessment.data?.errorCode === 'VALIDATION_ERROR', 'Reject invalid assessment start payload via Joi');

const badCodeReview = await makeRequest(
  'POST',
  '/api/interviews/fake-id/code-review',
  { code: 'short', language: 'JavaScript' },
  { authorization: `Bearer ${studentToken}` }
);
assert(badCodeReview.statusCode === 400 && badCodeReview.data?.errorCode === 'VALIDATION_ERROR', 'Reject short code review snippet via Joi');

const badAssistantMsg = await makeRequest(
  'POST',
  '/api/assistant/conversations/fake-conv/messages',
  { message: '   ' },
  { authorization: `Bearer ${studentToken}` }
);
assert(badAssistantMsg.statusCode === 400 && badAssistantMsg.data?.errorCode === 'VALIDATION_ERROR', 'Reject blank assistant message via Joi');

// 2. WebSocket security checks on ephemeral port
const wsServer = http.createServer();
const wss = initWebSocketServer(wsServer);
await new Promise((resolve) => wsServer.listen(0, '127.0.0.1', resolve));
const { port } = wsServer.address();

function connectWsAndCollect(url, sendPacket = null) {
  return new Promise((resolve, reject) => {
    const messages = [];
    const ws = new WebSocket(url);
    const timer = setTimeout(() => {
      ws.close();
      resolve(messages);
    }, 350);

    ws.on('open', () => {
      if (sendPacket) ws.send(JSON.stringify(sendPacket));
    });
    ws.on('message', (buf) => {
      messages.push(JSON.parse(buf.toString()));
    });
    ws.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

const spoofMessages = await connectWsAndCollect(
  `ws://127.0.0.1:${port}/ws?role=RECRUITER`,
  { event: 'recruiter:subscribe_live', data: {} }
);
const readyGuest = spoofMessages.find((m) => m.event === 'connection:ready');
const authErr = spoofMessages.find((m) => m.event === 'auth:error');
assert(
  readyGuest?.data?.role === 'GUEST' && String(readyGuest?.data?.userId).startsWith('guest-'),
  'Unauthenticated WS ?role=RECRUITER query param is forced to GUEST'
);
assert(Boolean(authErr), 'Unauthenticated socket cannot subscribe to recruiter live stream');

const authRecruiterMessages = await connectWsAndCollect(
  `ws://127.0.0.1:${port}/ws?token=${encodeURIComponent(recruiterToken)}`,
  { event: 'recruiter:subscribe_live', data: {} }
);
const readyRecruiter = authRecruiterMessages.find((m) => m.event === 'connection:ready');
const subscribedRecruiter = authRecruiterMessages.find((m) => m.event === 'recruiter:subscribed');
assert(
  readyRecruiter?.data?.userId === 'test-recruiter-hardening' &&
    readyRecruiter?.data?.role === 'RECRUITER' &&
    subscribedRecruiter?.data?.active === true,
  'Authenticated recruiter JWT verifies userId/role and allows recruiter:subscribe_live'
);

wss.close();
await new Promise((resolve) => wsServer.close(resolve));

console.log(`\nHardening Test Summary: ${passed}/${passed + failed} passed, ${failed} failed.\n`);
if (failed > 0) {
  process.exitCode = 1;
}
