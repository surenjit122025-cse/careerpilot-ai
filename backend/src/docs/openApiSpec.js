export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'CareerPilot AI API',
    version: '2.1.0',
    description:
      'REST & WebSocket API powering CareerPilot AI: dual-token & OTP auth, ATS resume analysis & tailoring, adaptive 25-Q assessments, Gemini roadmaps, India tech jobs, mock interviews + code review, recruiter pipeline, and admin governance.',
  },
  servers: [{ url: '/api', description: 'CareerPilot API Base' }],
  tags: [
    { name: 'Health', description: 'API health & service status' },
    { name: 'Auth', description: 'JWT + HttpOnly refresh cookies & 6-digit Email OTP' },
    { name: 'Profile', description: 'Student profile, avatar & public portfolio' },
    { name: 'Resume', description: 'Upload, ATS scoring, builder & AI bullet/role tailoring' },
    { name: 'Careers & Skills', description: 'Recommendations, taxonomy & skill gaps' },
    { name: 'Roadmap', description: 'Gemini-personalized learning milestones' },
    { name: 'Assessments', description: 'Adaptive 25-question competency tests' },
    { name: 'Projects', description: 'Capstone blueprints & submission tracking' },
    { name: 'Jobs & Applications', description: '30+ India tech companies, matching & Kanban sync' },
    { name: 'Interviews', description: 'AI mock/voice rounds & code scratchpad review' },
    { name: 'Assistant', description: 'AI mentor chat & job-specific prep briefs' },
    { name: 'Analytics & Notifications', description: 'Readiness telemetry & real-time alerts' },
    { name: 'Recruiter & Admin', description: 'Hiring pipeline, interview scheduling & platform governance' },
  ],
  paths: {
    '/health': {
      get: { tags: ['Health'], summary: 'Health check', responses: { 200: { description: 'Service healthy' } } },
    },
    '/auth/register': {
      post: { tags: ['Auth'], summary: 'Register student or recruiter account', responses: { 201: { description: 'Registered' } } },
    },
    '/auth/login': {
      post: { tags: ['Auth'], summary: 'Password sign-in with JWT + refresh cookie', responses: { 200: { description: 'Authenticated' } } },
    },
    '/auth/otp/send': {
      post: { tags: ['Auth'], summary: 'Dispatch 6-digit email OTP', responses: { 200: { description: 'OTP dispatched' } } },
    },
    '/auth/otp/verify': {
      post: { tags: ['Auth'], summary: 'Verify 6-digit email OTP', responses: { 200: { description: 'Verified' } } },
    },
    '/auth/me': {
      get: { tags: ['Auth'], summary: 'Get authenticated user session', responses: { 200: { description: 'Current user' } } },
    },
    '/profile': {
      get: { tags: ['Profile'], summary: 'Get student profile', responses: { 200: { description: 'Profile data' } } },
      put: { tags: ['Profile'], summary: 'Update student profile & avatar', responses: { 200: { description: 'Updated profile' } } },
    },
    '/profile/public/{id}': {
      get: { tags: ['Profile'], summary: 'Fetch shareable public portfolio', responses: { 200: { description: 'Public portfolio payload' } } },
    },
    '/resume/upload': {
      post: { tags: ['Resume'], summary: 'Upload PDF/DOCX resume', responses: { 201: { description: 'Uploaded & parsed' } } },
    },
    '/resume/analyze': {
      post: { tags: ['Resume'], summary: 'Run ATS & Gemini multi-dimensional resume scoring', responses: { 200: { description: 'ATS breakdown' } } },
    },
    '/resume/improve': {
      post: { tags: ['Resume'], summary: 'Rewrite bullet or summary in XYZ format', responses: { 200: { description: 'Improved statement' } } },
    },
    '/resume/tailor': {
      post: { tags: ['Resume'], summary: 'Tailor summary & keywords to target role/JD', responses: { 200: { description: 'Tailoring result' } } },
    },
    '/resume/builder': {
      get: { tags: ['Resume'], summary: 'Load Resume Builder draft', responses: { 200: { description: 'Draft loaded' } } },
      post: { tags: ['Resume'], summary: 'Save Resume Builder draft & template', responses: { 200: { description: 'Draft saved' } } },
    },
    '/career/recommend': {
      get: { tags: ['Careers & Skills'], summary: 'Get ranked career tracks', responses: { 200: { description: 'Career recommendations' } } },
    },
    '/skills/gap': {
      get: { tags: ['Careers & Skills'], summary: 'Compute skill gap matrix for target role', responses: { 200: { description: 'Gap analysis' } } },
    },
    '/roadmap': {
      get: { tags: ['Roadmap'], summary: 'Get active learning roadmap', responses: { 200: { description: 'Roadmap' } } },
    },
    '/roadmap/generate': {
      post: { tags: ['Roadmap'], summary: 'Generate Gemini-personalized milestone roadmap', responses: { 201: { description: 'Generated roadmap' } } },
    },
    '/assessments': {
      get: { tags: ['Assessments'], summary: 'List adaptive skill tests & attempts', responses: { 200: { description: 'Assessments catalog' } } },
    },
    '/assessments/start': {
      post: { tags: ['Assessments'], summary: 'Start adaptive 25-question skill verification', responses: { 201: { description: 'Session started' } } },
    },
    '/projects': {
      get: { tags: ['Projects'], summary: 'List recommended & custom project blueprints', responses: { 200: { description: 'Projects list' } } },
    },
    '/projects/custom': {
      post: { tags: ['Projects'], summary: 'Generate custom AI capstone blueprint', responses: { 201: { description: 'Blueprint created' } } },
    },
    '/jobs': {
      get: { tags: ['Jobs & Applications'], summary: 'Search semantic-matched India tech jobs', responses: { 200: { description: 'Paginated jobs' } } },
    },
    '/applications': {
      get: { tags: ['Jobs & Applications'], summary: 'Get Kanban pipeline (SAVED, APPLIED, INTERVIEW, OFFER)', responses: { 200: { description: 'Applications & stats' } } },
      post: { tags: ['Jobs & Applications'], summary: 'Bookmark or submit job application (dispatches confirmation email)', responses: { 201: { description: 'Created' } } },
    },
    '/interviews/start': {
      post: { tags: ['Interviews'], summary: 'Start AI mock/voice interview session', responses: { 201: { description: 'Interview active' } } },
    },
    '/interviews/{id}/code-review': {
      post: { tags: ['Interviews'], summary: 'Analyze interview code scratchpad complexity & quality', responses: { 200: { description: 'Code review report' } } },
    },
    '/assistant/job-prep': {
      post: { tags: ['Assistant'], summary: 'Generate job-specific AI interview prep brief', responses: { 200: { description: 'Prep brief' } } },
    },
    '/analytics/student': {
      get: { tags: ['Analytics & Notifications'], summary: 'Get longitudinal student readiness & pipeline metrics', responses: { 200: { description: 'Analytics dataset' } } },
    },
    '/notifications': {
      get: { tags: ['Analytics & Notifications'], summary: 'Fetch user notifications feed', responses: { 200: { description: 'Notifications list' } } },
    },
    '/recruiter/candidates': {
      get: { tags: ['Recruiter & Admin'], summary: 'Ranked candidate pipeline for open requisitions', responses: { 200: { description: 'Ranked candidates' } } },
    },
    '/recruiter/applications/{id}/status': {
      patch: { tags: ['Recruiter & Admin'], summary: 'Update application stage or schedule interview slot + notify student', responses: { 200: { description: 'Updated' } } },
    },
    '/admin/telemetry': {
      get: { tags: ['Recruiter & Admin'], summary: 'Platform governance analytics & metrics', responses: { 200: { description: 'Telemetry' } } },
    },
  },
};

export function renderApiDocsHtml() {
  const pathCount = Object.keys(openApiSpec.paths).length;
  const rows = Object.entries(openApiSpec.paths)
    .flatMap(([routePath, methods]) =>
      Object.entries(methods).map(([method, meta]) => ({
        routePath,
        method: method.toUpperCase(),
        tag: meta.tags?.[0] || 'General',
        summary: meta.summary || '',
      }))
    );

  const methodColor = (m) => {
    if (m === 'GET') return '#38bdf8';
    if (m === 'POST') return '#34d399';
    if (m === 'PATCH' || m === 'PUT') return '#fbbf24';
    if (m === 'DELETE') return '#fb7185';
    return '#a78bfa';
  };

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>CareerPilot AI — Interactive API Docs</title>
  <style>
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: #020617; color: #e2e8f0; padding: 32px 20px; }
    .wrap { max-width: 980px; margin: 0 auto; }
    .hero { background: #0f172a; border: 1px solid #1e293b; border-radius: 16px; padding: 24px; margin-bottom: 24px; }
    h1 { margin: 0 0 8px; font-size: 24px; color: #fff; }
    p { margin: 0; color: #94a3b8; font-size: 14px; line-height: 1.5; }
    .meta { margin-top: 14px; display: flex; gap: 12px; flex-wrap: wrap; font-size: 12px; }
    .pill { background: #1e293b; color: #c7d2fe; padding: 4px 10px; border-radius: 999px; border: 1px solid #334155; text-decoration: none; }
    .controls { display: flex; gap: 10px; margin-bottom: 16px; }
    input { flex: 1; background: #0f172a; border: 1px solid #334155; border-radius: 10px; padding: 10px 14px; color: #fff; font-size: 13px; }
    .card { background: #0f172a; border: 1px solid #1e293b; border-radius: 12px; padding: 12px 16px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
    .left { display: flex; align-items: center; gap: 12px; min-width: 260px; }
    .method { font-family: ui-monospace, monospace; font-size: 11px; font-weight: 700; padding: 4px 8px; border-radius: 6px; background: #020617; border: 1px solid #334155; min-width: 54px; text-align: center; }
    .path { font-family: ui-monospace, monospace; font-size: 13px; color: #f8fafc; font-weight: 600; }
    .tag { font-size: 11px; color: #94a3b8; background: #1e293b; padding: 3px 8px; border-radius: 6px; }
    .summary { font-size: 12px; color: #cbd5e1; margin-top: 4px; }
    .btn { background: #4f46e5; color: #fff; border: none; border-radius: 8px; padding: 6px 12px; font-size: 12px; font-weight: 600; cursor: pointer; text-decoration: none; }
    #output { margin-top: 16px; background: #0f172a; border: 1px solid #334155; border-radius: 12px; padding: 14px; font-family: ui-monospace, monospace; font-size: 12px; color: #86efac; white-space: pre-wrap; display: none; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="hero">
      <h1>CareerPilot AI — OpenAPI Explorer</h1>
      <p>${openApiSpec.info.description}</p>
      <div class="meta">
        <span class="pill">OpenAPI ${openApiSpec.openapi}</span>
        <span class="pill">${pathCount} Core Endpoints Documented</span>
        <a class="pill" href="/api/openapi.json" target="_blank">Download openapi.json</a>
        <a class="pill" href="/api/health" target="_blank">Check /api/health</a>
      </div>
    </div>
    <div class="controls">
      <input id="filter" type="search" placeholder="Filter endpoints by path, method, tag, or description..." />
      <button id="probeHealth" class="btn" type="button">Ping /api/health</button>
    </div>
    <pre id="output"></pre>
    <div id="list">
      ${rows
        .map(
          (r) => `<div class="card" data-search="${(r.method + ' ' + r.routePath + ' ' + r.tag + ' ' + r.summary).toLowerCase()}">
            <div>
              <div class="left">
                <span class="method" style="color:${methodColor(r.method)}">${r.method}</span>
                <span class="path">/api${r.routePath}</span>
                <span class="tag">${r.tag}</span>
              </div>
              <div class="summary">${r.summary}</div>
            </div>
            ${r.method === 'GET' && !r.routePath.includes('{') ? `<button class="btn try-get" data-url="/api${r.routePath}" type="button">Try GET</button>` : ''}
          </div>`
        )
        .join('')}
    </div>
  </div>
  <script src="/api/docs/app.js"></script>
</body>
</html>`;
}

export const docsClientScript = `
(function () {
  var filter = document.getElementById('filter');
  var cards = document.querySelectorAll('#list .card');
  var output = document.getElementById('output');
  var pingBtn = document.getElementById('probeHealth');

  if (filter) {
    filter.addEventListener('input', function () {
      var q = filter.value.trim().toLowerCase();
      cards.forEach(function (card) {
        var hay = card.getAttribute('data-search') || '';
        card.style.display = !q || hay.indexOf(q) !== -1 ? 'flex' : 'none';
      });
    });
  }

  function runGet(url) {
    output.style.display = 'block';
    output.textContent = 'Fetching ' + url + '...';
    fetch(url, { credentials: 'include' })
      .then(function (r) {
        return r.json().then(function (body) {
          return { status: r.status, body: body };
        });
      })
      .then(function (res) {
        output.textContent = 'HTTP ' + res.status + ' — ' + url + '\\n\\n' + JSON.stringify(res.body, null, 2);
      })
      .catch(function (err) {
        output.textContent = 'Request failed: ' + err.message;
      });
  }

  if (pingBtn) {
    pingBtn.addEventListener('click', function () { runGet('/api/health'); });
  }

  document.querySelectorAll('.try-get').forEach(function (btn) {
    btn.addEventListener('click', function () {
      runGet(btn.getAttribute('data-url'));
    });
  });
})();
`;
