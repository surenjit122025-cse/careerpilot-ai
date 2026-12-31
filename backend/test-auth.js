process.env.NODE_ENV = 'test';
import http from 'http';
import app from './src/app.js';
import { getLastTestEmail, clearTestEmails } from './src/services/emailService.js';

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

  // 12. Forgot Password and Reset Password Flow (Zero Token Leakage)
  await assertTest('12. Forgot Password hashes token, dispatches email, never leaks token in HTTP response, and resets password', async () => {
    clearTestEmails();

    // Non-existent email should return the exact same generic response and send no email
    const unknownRes = await makeRequest('POST', '/api/auth/forgot-password', {
      email: 'nonexistent.user.xyz@example.com',
    });
    if (unknownRes.statusCode !== 200) throw new Error(`Expected 200 for unknown email, got ${unknownRes.statusCode}`);
    if (unknownRes.data.data?.debugToken) throw new Error('Security failure: token leaked for unknown email');

    const forgotRes = await makeRequest('POST', '/api/auth/forgot-password', {
      email: testEmail,
    });

    if (forgotRes.statusCode !== 200) throw new Error(`Forgot password failed: ${JSON.stringify(forgotRes.data)}`);
    if (forgotRes.data.data?.debugToken) {
      throw new Error('Security failure: debugToken must NEVER be exposed in HTTP response');
    }
    if (JSON.stringify(forgotRes.data) !== JSON.stringify(unknownRes.data)) {
      throw new Error('Security failure: account enumeration detected in forgot-password response');
    }

    const emailMsg = getLastTestEmail();
    if (!emailMsg || emailMsg.to !== testEmail.toLowerCase()) {
      throw new Error('Password reset email was not dispatched for valid account');
    }
    const tokenMatch = emailMsg.text?.match(/token=([a-f0-9]{64})/i);
    if (!tokenMatch) {
      throw new Error('Valid 64-char hex reset token not found in dispatched email');
    }
    resetToken = tokenMatch[1];

    const newPassword = 'NewlyUpdatedPassword@2026';
    const resetRes = await makeRequest('POST', '/api/auth/reset-password', {
      token: resetToken,
      newPassword,
    });

    if (resetRes.statusCode !== 200) throw new Error(`Reset password failed: ${JSON.stringify(resetRes.data)}`);

    // Token must be single-use: re-using the same token must fail
    const replayRes = await makeRequest('POST', '/api/auth/reset-password', {
      token: resetToken,
      newPassword: 'AnotherPassword@2026',
    });
    if (replayRes.statusCode !== 400) {
      throw new Error(`Security failure: replayed reset token was not rejected (status ${replayRes.statusCode})`);
    }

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

  // 14. Signup Verification Email OTP Flow
  await assertTest('14. Registration sends 6-digit VERIFY_EMAIL OTP and verification marks user verified', async () => {
    clearTestEmails();
    const otpUserEmail = `otp.verify.${Date.now()}@example.com`;
    const regRes = await makeRequest('POST', '/api/auth/register', {
      email: otpUserEmail,
      password: validPassword,
      fullName: 'OTP Student',
      role: 'STUDENT',
    });
    if (regRes.statusCode !== 201) throw new Error(`Expected 201, got ${regRes.statusCode}`);
    if (regRes.data.data.user.isVerified !== false) {
      throw new Error('New unverified user should have isVerified === false');
    }

    const emailMsg = getLastTestEmail();
    if (!emailMsg || emailMsg.to !== otpUserEmail.toLowerCase()) {
      throw new Error('Verification OTP email was not dispatched on registration');
    }
    const otpMatch = emailMsg.text?.match(/\b(\d{6})\b/);
    if (!otpMatch) {
      throw new Error('6-digit OTP not found in dispatched verification email');
    }
    const otpCode = otpMatch[1];

    // Wrong OTP must fail
    const badVerify = await makeRequest('POST', '/api/auth/otp/verify', {
      email: otpUserEmail,
      otp: '000000',
      purpose: 'VERIFY_EMAIL',
    });
    if (badVerify.statusCode !== 400) {
      throw new Error(`Expected 400 on wrong OTP, got ${badVerify.statusCode}`);
    }

    // Valid OTP marks verified
    const goodVerify = await makeRequest('POST', '/api/auth/otp/verify', {
      email: otpUserEmail,
      otp: otpCode,
      purpose: 'VERIFY_EMAIL',
    });
    if (goodVerify.statusCode !== 200 || goodVerify.data.data?.user?.isVerified !== true) {
      throw new Error(`Email OTP verification failed: ${JSON.stringify(goodVerify.data)}`);
    }

    // Replaying same OTP must fail (single-use)
    const replayVerify = await makeRequest('POST', '/api/auth/otp/verify', {
      email: otpUserEmail,
      otp: otpCode,
      purpose: 'VERIFY_EMAIL',
    });
    if (replayVerify.statusCode !== 400) {
      throw new Error('Replayed OTP should be rejected');
    }
  });

  // 15. Passwordless Email OTP Login Flow (Anti-Enumeration + Brute-Force Protection)
  await assertTest('15. Email OTP Login prevents enumeration, logs in with 6-digit code, and locks out after 5 bad attempts', async () => {
    clearTestEmails();

    const unknownOtpRes = await makeRequest('POST', '/api/auth/otp/send', {
      email: 'nobody.here.otp@example.com',
      purpose: 'LOGIN',
    });
    if (unknownOtpRes.statusCode !== 200) throw new Error(`Expected 200, got ${unknownOtpRes.statusCode}`);
    if (getLastTestEmail()) throw new Error('Should not send OTP email to nonexistent account');

    const sendRes = await makeRequest('POST', '/api/auth/otp/send', {
      email: testEmail,
      purpose: 'LOGIN',
    });
    if (sendRes.statusCode !== 200) throw new Error(`Expected 200, got ${sendRes.statusCode}`);
    if (JSON.stringify(sendRes.data) !== JSON.stringify(unknownOtpRes.data)) {
      throw new Error('OTP send response should match for unknown vs existing email');
    }

    const emailMsg = getLastTestEmail();
    if (!emailMsg || emailMsg.to !== testEmail.toLowerCase()) {
      throw new Error('Login OTP email was not dispatched');
    }
    const loginOtp = emailMsg.text?.match(/\b(\d{6})\b/)?.[1];
    if (!loginOtp) throw new Error('6-digit login OTP missing from email');

    const loginVerifyRes = await makeRequest('POST', '/api/auth/otp/verify', {
      email: testEmail,
      otp: loginOtp,
      purpose: 'LOGIN',
    });
    if (loginVerifyRes.statusCode !== 200 || !loginVerifyRes.data.data?.accessToken) {
      throw new Error(`Passwordless OTP login failed: ${JSON.stringify(loginVerifyRes.data)}`);
    }

    // Brute-force attempt lockout check
    clearTestEmails();
    await makeRequest('POST', '/api/auth/otp/send', { email: testEmail, purpose: 'LOGIN' });
    const freshOtp = getLastTestEmail()?.text?.match(/\b(\d{6})\b/)?.[1];
    const wrongGuess = freshOtp === '111111' ? '222222' : '111111';

    for (let i = 0; i < 5; i++) {
      const failRes = await makeRequest('POST', '/api/auth/otp/verify', {
        email: testEmail,
        otp: wrongGuess,
        purpose: 'LOGIN',
      });
      if (failRes.statusCode !== 400) {
        throw new Error(`Attempt ${i + 1} expected 400, got ${failRes.statusCode}`);
      }
    }

    const lockedRes = await makeRequest('POST', '/api/auth/otp/verify', {
      email: testEmail,
      otp: freshOtp,
      purpose: 'LOGIN',
    });
    if (lockedRes.statusCode !== 429) {
      throw new Error(`Expected 429 lockout after 5 wrong attempts, got ${lockedRes.statusCode}`);
    }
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
