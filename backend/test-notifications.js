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
  console.log('  CareerPilot AI - Phase 19 Notification Tests     ');
  console.log('====================================================\n');

  let studentToken = '';
  let studentUserId = '';
  let firstNotificationId = '';

  try {
    // --- Step 1: Authentication & Setup ---
    console.log('--- Step 1: Student Authentication ---');
    const studentEmail = `student_notif_${Date.now()}@careerpilot.ai`;
    const regRes = await makeRequest('POST', '/api/auth/register', {
      fullName: 'Alex Student',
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

    // --- Step 2: Unauthenticated Protection ---
    console.log('\n--- Step 2: Route Security & Auth Checks ---');
    const unauthRes = await makeRequest('GET', '/api/notifications');
    assert(
      unauthRes.statusCode === 401,
      'Unauthenticated request to GET /api/notifications rejected with 401'
    );

    // --- Step 3: Fetch Notifications & Seed Verification ---
    console.log('\n--- Step 3: Fetch Notifications & Automatic Seeding ---');
    const notifsRes = await makeRequest('GET', '/api/notifications', null, {
      authorization: `Bearer ${studentToken}`,
    });

    assert(notifsRes.statusCode === 200, 'GET /api/notifications returns 200');
    const items = notifsRes.data?.data?.notifications || [];
    assert(items.length >= 6, `Initial starter notifications seeded (found ${items.length})`);
    assert(notifsRes.data?.data?.unread_count >= 6, `Unread count matches seeded notifications (${notifsRes.data?.data?.unread_count})`);

    firstNotificationId = items[0].id;
    assert(Boolean(firstNotificationId), 'Identified first notification ID: ' + firstNotificationId);

    // Verify all 6 required notification categories exist in seeded items
    const types = items.map((i) => i.type);
    const requiredTypes = [
      'APPLICATION_DEADLINE',
      'INTERVIEW_REMINDER',
      'JOB_MATCH',
      'ROADMAP_TASK',
      'ASSESSMENT_RESULT',
      'SKILL_MILESTONE',
    ];
    for (const reqType of requiredTypes) {
      assert(types.includes(reqType), `Contains required notification category: ${reqType}`);
    }

    // --- Step 4: Unread Count Endpoint ---
    console.log('\n--- Step 4: Unread Count Endpoint ---');
    const countRes = await makeRequest('GET', '/api/notifications/unread-count', null, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(countRes.statusCode === 200, 'GET /api/notifications/unread-count returns 200');
    assert(
      countRes.data?.data?.unread_count >= 6,
      `Unread count is correctly reported (${countRes.data?.data?.unread_count})`
    );

    // --- Step 5: Filter Notifications by Category & Status ---
    console.log('\n--- Step 5: Category & Status Filtering ---');
    const filterRes = await makeRequest(
      'GET',
      '/api/notifications?type=APPLICATION_DEADLINE',
      null,
      { authorization: `Bearer ${studentToken}` }
    );
    assert(filterRes.statusCode === 200, 'Filtered query by type returns 200');
    const deadlineItems = filterRes.data?.data?.notifications || [];
    assert(
      deadlineItems.length > 0 && deadlineItems.every((n) => n.type === 'APPLICATION_DEADLINE'),
      'All filtered items are APPLICATION_DEADLINE'
    );

    // --- Step 6: Mark Single Notification as Read ---
    console.log('\n--- Step 6: Mark Single Notification as Read ---');
    const readRes = await makeRequest(
      'PUT',
      `/api/notifications/${firstNotificationId}/read`,
      {},
      { authorization: `Bearer ${studentToken}` }
    );
    assert(readRes.statusCode === 200, 'PUT /api/notifications/:id/read returns 200');
    assert(readRes.data?.data?.is_read === true, 'Notification is marked is_read = true');

    // Check count decremented
    const countAfterOneRead = await makeRequest('GET', '/api/notifications/unread-count', null, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(
      countAfterOneRead.data?.data?.unread_count === countRes.data.data.unread_count - 1,
      'Unread count accurately decremented by 1'
    );

    // --- Step 7: Mark All as Read ---
    console.log('\n--- Step 7: Mark All Notifications as Read ---');
    const markAllRes = await makeRequest('PUT', '/api/notifications/read-all', {}, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(markAllRes.statusCode === 200, 'PUT /api/notifications/read-all returns 200');

    const countAfterAllRead = await makeRequest('GET', '/api/notifications/unread-count', null, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(
      countAfterAllRead.data?.data?.unread_count === 0,
      'Unread count is now 0 after mark-all-as-read'
    );

    // --- Step 8: Notification Preferences ---
    console.log('\n--- Step 8: Notification Preferences Management ---');
    const prefsGet = await makeRequest('GET', '/api/notifications/preferences', null, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(prefsGet.statusCode === 200, 'GET /api/notifications/preferences returns 200');
    assert(prefsGet.data?.data?.email_enabled === true, 'Default email_enabled is true');
    assert(prefsGet.data?.data?.in_app_enabled === true, 'Default in_app_enabled is true');

    // Update preferences: disable job_matches
    const updatePrefRes = await makeRequest(
      'PUT',
      '/api/notifications/preferences',
      { job_matches: false },
      { authorization: `Bearer ${studentToken}` }
    );
    assert(updatePrefRes.statusCode === 200, 'PUT /api/notifications/preferences returns 200');
    assert(updatePrefRes.data?.data?.job_matches === false, 'job_matches preference set to false');

    // --- Step 9: Create Notification Respecting Preferences ---
    console.log('\n--- Step 9: Create Notification Respecting Preferences ---');
    // Try creating a JOB_MATCH notification (should be suppressed by user preference)
    const suppressedNotifRes = await makeRequest(
      'POST',
      '/api/notifications',
      {
        title: 'Suppressed Job Match',
        message: 'This should not appear because job_matches is disabled',
        type: 'JOB_MATCH',
      },
      { authorization: `Bearer ${studentToken}` }
    );
    assert(suppressedNotifRes.statusCode === 201, 'POST /api/notifications returns 201');
    assert(
      suppressedNotifRes.data?.data === null,
      'Notification creation returned null (suppressed by preference)'
    );

    // Create an allowed ROADMAP_TASK notification
    const allowedNotifRes = await makeRequest(
      'POST',
      '/api/notifications',
      {
        title: 'New Roadmap Task: Docker Hands-On',
        message: 'Begin containerizing your FastAPI application.',
        type: 'ROADMAP_TASK',
        delivery_channel: 'BOTH',
        action_url: '/roadmap',
      },
      { authorization: `Bearer ${studentToken}` }
    );
    assert(allowedNotifRes.statusCode === 201, 'POST /api/notifications for allowed type returns 201');
    assert(
      allowedNotifRes.data?.data?.id !== undefined,
      'Allowed notification successfully created and assigned ID'
    );

    // Check that unread count is now 1
    const countAfterNew = await makeRequest('GET', '/api/notifications/unread-count', null, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(
      countAfterNew.data?.data?.unread_count === 1,
      'Unread count is 1 after new allowed notification was created'
    );

    // --- Step 10: Delete Notification ---
    console.log('\n--- Step 10: Delete Notification ---');
    const deleteRes = await makeRequest(
      'DELETE',
      `/api/notifications/${allowedNotifRes.data.data.id}`,
      null,
      { authorization: `Bearer ${studentToken}` }
    );
    assert(deleteRes.statusCode === 200, 'DELETE /api/notifications/:id returns 200');

    // Final unread count should be 0
    const finalCount = await makeRequest('GET', '/api/notifications/unread-count', null, {
      authorization: `Bearer ${studentToken}`,
    });
    assert(
      finalCount.data?.data?.unread_count === 0,
      'Unread count back to 0 after deleting newly created notification'
    );

    console.log('\n====================================================');
    console.log(`  All Phase 19 Notification Tests Passed! (${passedCount}/${totalCount})`);
    console.log('====================================================\n');
  } catch (err) {
    console.error('Fatal error during test run:', err);
    process.exit(1);
  }
}

runTests();
