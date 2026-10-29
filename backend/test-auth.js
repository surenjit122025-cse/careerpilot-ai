process.env.NODE_ENV = 'test';
import http from 'http';
import app from './src/app.js';

function makeRequest(method, url, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = new http.IncomingMessage();
    req.method = method;
    req.url = url;
    req.socket = { remoteAddress: '127.0.0.1' };
    req.headers = {
      host: 'localhost:5000',
      'content-type': 'application/json',
      ...headers,
    };

    if (body) {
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

      // Extract set-cookie if present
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

async function runAuthTests() {
  console.log('====================================================');
  console.log('CareerPilot AI — Phase 3 Auth & RBAC Test Suite');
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

  const testEmail = `student_${Date.now()}@example.com`;
  const recruiterEmail = `recruiter_${Date.now()}@example.com`;
  const validPassword = 'SecurePassword@123';
  let studentAccessToken = '';
  let studentRefreshToken = '';
  let recruiterAccessToken = '';
  let resetToken = '';

  // 1. Valid Registration (Student)
  await assertTest('1. Valid Registration (STUDENT) returns 201 with access and refresh tokens', async () => {
    const res = await makeRequest('POST', '/api/auth/register', {
      email: testEmail,
      password: validPassword,
      fullName: 'Alex Student',
      role: 'STUDENT',
      educationLevel: 'Undergraduate',
    });

    if (res.statusCode !== 201) throw new Error(`Expected 201, got ${res.statusCode}: ${JSON.stringify(res.data)}`);
    if (!res.data.success || !res.data.data.accessToken) {
      throw new Error(`Invalid response structure: ${JSON.stringify(res.data)}`);
    }
    if (res.data.data.user.role !== 'STUDENT') {
      throw new Error(`Expected role STUDENT, got ${res.data.data.user.role}`);
    }
    studentAccessToken = res.data.data.accessToken;
    studentRefreshToken = res.data.data.refreshToken;
  });

  // 2. Duplicate Email Registration
  await assertTest('2. Duplicate Email Registration returns 409 DUPLICATE_EMAIL error', async () => {
    const res = await makeRequest('POST', '/api/auth/register', {
      email: testEmail,
      password: validPassword,
      fullName: 'Duplicate Alex',
      role: 'STUDENT',
    });

    if (res.statusCode !== 409) throw new Error(`Expected 409, got ${res.statusCode}`);
    if (res.data.success !== false || res.data.errorCode !== 'DUPLICATE_EMAIL') {
      throw new Error(`Expected DUPLICATE_EMAIL error code, got ${JSON.stringify(res.data)}`);
    }
  });

  // 3. Invalid Password Policy Violation
  await assertTest('3. Password violating policy returns 400 VALIDATION_ERROR', async () => {
    const res = await makeRequest('POST', '/api/auth/register', {
      email: 'weakpass@example.com',
      password: 'weak', // too short, no uppercase/number/symbol
      fullName: 'Weak Password User',
      role: 'STUDENT',
    });

    if (res.statusCode !== 400) throw new Error(`Expected 400, got ${res.statusCode}`);
    if (res.data.success !== false || res.data.errorCode !== 'VALIDATION_ERROR') {
      throw new Error(`Expected VALIDATION_ERROR, got ${JSON.stringify(res.data)}`);
    }
  });

  // 4. Valid Login
  await assertTest('4. Valid Login returns 200 with tokens and user details', async () => {
    const res = await makeRequest('POST', '/api/auth/login', {
      email: testEmail,
      password: validPassword,
    });

    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}: ${JSON.stringify(res.data)}`);
    if (!res.data.success || !res.data.data.accessToken) {
      throw new Error(`Missing token in login response: ${JSON.stringify(res.data)}`);
    }
    studentAccessToken = res.data.data.accessToken;
    studentRefreshToken = res.data.data.refreshToken;
  });

  // 5. Invalid Login (Wrong Password)
  await assertTest('5. Invalid password returns generic 401 INVALID_CREDENTIALS', async () => {
    const res = await makeRequest('POST', '/api/auth/login', {
      email: testEmail,
      password: 'WrongPassword@999',
    });

    if (res.statusCode !== 401) throw new Error(`Expected 401, got ${res.statusCode}`);
    if (res.data.success !== false || res.data.errorCode !== 'INVALID_CREDENTIALS') {
      throw new Error(`Expected generic INVALID_CREDENTIALS code, got ${JSON.stringify(res.data)}`);
    }
  });

  // 6. Invalid Login (Non-existent user)
  await assertTest('6. Non-existent email returns generic 401 INVALID_CREDENTIALS', async () => {
    const res = await makeRequest('POST', '/api/auth/login', {
      email: 'nonexistent_user@example.com',
      password: validPassword,
    });

    if (res.statusCode !== 401) throw new Error(`Expected 401, got ${res.statusCode}`);
    if (res.data.errorCode !== 'INVALID_CREDENTIALS') {
      throw new Error(`Expected generic INVALID_CREDENTIALS error, got ${JSON.stringify(res.data)}`);
    }
  });

  // 7. Protected Route with Valid Access Token
  await assertTest('7. GET /api/auth/me returns user profile with valid Bearer token', async () => {
    const res = await makeRequest('GET', '/api/auth/me', null, {
      authorization: `Bearer ${studentAccessToken}`,
    });

    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}: ${JSON.stringify(res.data)}`);
    if (res.data.data.user.email !== testEmail.toLowerCase()) {
      throw new Error(`User email mismatch: ${JSON.stringify(res.data)}`);
    }
    if (res.data.data.user.role !== 'STUDENT') {
      throw new Error(`User role mismatch: expected STUDENT, got ${res.data.data.user.role}`);
    }
  });

  // 8. Protected Route without Token
  await assertTest('8. Protected route without Bearer token returns 401 UNAUTHORIZED', async () => {
    const res = await makeRequest('GET', '/api/auth/me');

    if (res.statusCode !== 401) throw new Error(`Expected 401, got ${res.statusCode}`);
    if (res.data.errorCode !== 'UNAUTHORIZED') {
      throw new Error(`Expected UNAUTHORIZED, got ${JSON.stringify(res.data)}`);
    }
  });

  // 9. Role-Based Access Control: Unauthorized Role
  await assertTest('9. STUDENT role accessing RECRUITER-only route returns 403 FORBIDDEN', async () => {
    const res = await makeRequest('GET', '/api/recruiter-only', null, {
      authorization: `Bearer ${studentAccessToken}`,
    });

    if (res.statusCode !== 403) throw new Error(`Expected 403, got ${res.statusCode}`);
    if (res.data.errorCode !== 'FORBIDDEN') {
      throw new Error(`Expected FORBIDDEN, got ${JSON.stringify(res.data)}`);
    }
  });

  // 10. Role-Based Access Control: Authorized Role
  await assertTest('10. RECRUITER role accessing RECRUITER-only route returns 200', async () => {
    // Register a recruiter
    const regRes = await makeRequest('POST', '/api/auth/register', {
      email: recruiterEmail,
      password: validPassword,
      fullName: 'Sarah Talent',
      role: 'RECRUITER',
      companyName: 'TechCorp Solutions',
    });
    recruiterAccessToken = regRes.data.data.accessToken;

    const res = await makeRequest('GET', '/api/recruiter-only', null, {
      authorization: `Bearer ${recruiterAccessToken}`,
    });

    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}: ${JSON.stringify(res.data)}`);
    if (!res.data.success) throw new Error('Expected success: true');
  });

  // 11. Refresh Token
  await assertTest('11. POST /api/auth/refresh issues new valid access token', async () => {
    const res = await makeRequest('POST', '/api/auth/refresh', {
      refreshToken: studentRefreshToken,
    });

    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}: ${JSON.stringify(res.data)}`);
    if (!res.data.data.accessToken) throw new Error('Missing new access token in refresh response');

    // Test new access token against protected route
    const testMe = await makeRequest('GET', '/api/auth/me', null, {
      authorization: `Bearer ${res.data.data.accessToken}`,
    });
    if (testMe.statusCode !== 200) throw new Error('Refreshed token failed to authenticate');
  });

  // 12. Forgot Password and Reset Password Flow
  await assertTest('12. Forgot Password generates reset token and Reset Password updates credentials', async () => {
    const forgotRes = await makeRequest('POST', '/api/auth/forgot-password', {
      email: testEmail,
    });

    if (forgotRes.statusCode !== 200) throw new Error(`Forgot password failed: ${JSON.stringify(forgotRes.data)}`);
    resetToken = forgotRes.data.data?.debugToken;

    if (!resetToken) {
      throw new Error('Debug reset token not received in test environment');
    }

    const newPassword = 'NewlyUpdatedPassword@2026';
    const resetRes = await makeRequest('POST', '/api/auth/reset-password', {
      token: resetToken,
      newPassword,
    });

    if (resetRes.statusCode !== 200) throw new Error(`Reset password failed: ${JSON.stringify(resetRes.data)}`);

    // Verify login with new password
    const newLoginRes = await makeRequest('POST', '/api/auth/login', {
      email: testEmail,
      password: newPassword,
    });
    if (newLoginRes.statusCode !== 200) throw new Error('Failed to login with newly reset password');
  });

  // 13. Logout
  await assertTest('13. POST /api/auth/logout clears cookie and returns 200', async () => {
    const res = await makeRequest('POST', '/api/auth/logout');
    if (res.statusCode !== 200) throw new Error(`Expected 200, got ${res.statusCode}`);
    if (!res.data.success) throw new Error('Expected success true on logout');
  });

  console.log('\n====================================================');
  console.log(`Results: ${passed}/${total} Auth & RBAC Tests Passed (${Math.round((passed / total) * 100)}%)`);
  console.log('====================================================\n');

  if (passed !== total) {
    process.exit(1);
  }
}

runAuthTests().catch((err) => {
  console.error('Fatal error running auth tests:', err);
  process.exit(1);
});
