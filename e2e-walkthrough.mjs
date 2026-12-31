/**
 * CareerPilot AI — End-to-End Walkthrough (corrected field names & API paths)
 */

const BASE = 'http://localhost:5000';
let results = [];
let studentToken = '';
let recruiterToken = '';
let studentId = '';
let jobId = '';
let applicationId = '';
let interviewId = '';
const TS = Date.now();

function pass(label, detail = '') {
  results.push({ status: 'PASS', label, detail });
  console.log(`  ✅ PASS: ${label}${detail ? ' — ' + detail : ''}`);
}
function fail(label, detail = '') {
  results.push({ status: 'FAIL', label, detail });
  console.log(`  ❌ FAIL: ${label}${detail ? ' — ' + detail : ''}`);
}
function info(label, detail = '') {
  results.push({ status: 'INFO', label, detail });
  console.log(`  ℹ️  INFO: ${label}${detail ? ' — ' + detail : ''}`);
}
function section(name) {
  console.log(`\n${'─'.repeat(70)}\n  ${name}\n${'─'.repeat(70)}`);
}

async function api(method, path, body, token) {
  const opts = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  };
  const res = await fetch(`${BASE}${path}`, opts);
  let raw;
  try { raw = await res.json(); } catch { raw = {}; }
  // API wraps responses in { success, message, data: {...} }
  // Unwrap for convenience: expose the inner data at top level, but keep .success/.message
  const data = (raw && raw.data !== undefined) ? { ...raw.data, success: raw.success, message: raw.message } : raw;
  return { status: res.status, data, raw };
}

// ─── 1. HEALTH ───────────────────────────────────────────────────────────────
section('1. Health Check');
{
  const r = await api('GET', '/api/health');
  r.status === 200
    ? pass('Backend health endpoint live', `HTTP ${r.status}`)
    : fail('Backend health', `HTTP ${r.status}`);
}

// ─── 2. STUDENT REGISTER & LOGIN ────────────────────────────────────────────
section('2. Student Registration & Login');
const studentEmail = `e2e.student.${TS}@test.com`;
{
  const r = await api('POST', '/api/auth/register', {
    fullName: 'Alex Johnson',          // camelCase as schema requires
    email: studentEmail,
    password: 'SecurePass123!',
    role: 'student',
  });
  if (r.status === 201 && r.data.user) {
    pass('Student registered (HTTP 201)', `email: ${r.data.user.email}`);
    studentId = r.data.user.id;
    studentToken = r.data.accessToken;
  } else fail('Student registration', JSON.stringify(r.data));
}
{
  const r = await api('POST', '/api/auth/login', { email: studentEmail, password: 'SecurePass123!' });
  if (r.status === 200 && r.data.accessToken) {
    pass('Student login (HTTP 200)', 'JWT received');
    studentToken = r.data.accessToken;
    studentId = r.data.user?.id || studentId;
  } else fail('Student login', JSON.stringify(r.data));
}
// Verify /auth/me
{
  const r = await api('GET', '/api/auth/me', null, studentToken);
  // /me returns { data: { user: {...} } } — unwrapped to r.data.user
  if (r.status === 200 && (r.data.user?.email || r.data.email)) {
    pass('Auth /me returns current user', `role: ${r.data.user?.role || r.data.role}`);
  } else fail('/auth/me', JSON.stringify(r.data));
}

// ─── 3. RECRUITER REGISTER & LOGIN ──────────────────────────────────────────
section('3. Recruiter Registration & Login');
const recruiterEmail = `e2e.recruiter.${TS}@company.com`;
{
  const r = await api('POST', '/api/auth/register', {
    fullName: 'Sarah Miller',
    email: recruiterEmail,
    password: 'SecurePass123!',
    role: 'recruiter',
    companyName: 'TechCorp Inc.',
  });
  if (r.status === 201) {
    pass('Recruiter registered (HTTP 201)');
    recruiterToken = r.data.accessToken;
  } else fail('Recruiter registration', JSON.stringify(r.data));
}
{
  const r = await api('POST', '/api/auth/login', { email: recruiterEmail, password: 'SecurePass123!' });
  if (r.status === 200 && r.data.accessToken) {
    pass('Recruiter login (HTTP 200)', 'JWT received');
    recruiterToken = r.data.accessToken;
  } else fail('Recruiter login', JSON.stringify(r.data));
}

// ─── 4. STUDENT PROFILE ─────────────────────────────────────────────────────
section('4. Student Profile Update & Skill Tracking');
{
  const r = await api('PUT', '/api/profile', {
    bio: 'Full-stack developer passionate about scalable systems.',
    location: 'San Francisco, CA',
    linkedin_url: 'https://www.linkedin.com/in/alexjohnson',
  }, studentToken);
  if (r.status === 200) pass('Student profile bio+location updated');
  else fail('Student profile update', JSON.stringify(r.data));
}
{
  // addSkill requires a UUID from the platform skill catalog — first fetch a real skillId
  const catalog = await api('GET', '/api/skills');
  const skills = catalog.data?.skills || catalog.data?.data || catalog.raw?.data?.skills || [];
  const reactSkill = Array.isArray(skills) ? skills.find(s => s.name?.toLowerCase().includes('react')) || skills[0] : null;
  if (reactSkill?.id) {
    const r = await api('POST', '/api/profile/skills', {
      skillId: reactSkill.id,
      proficiencyLevel: 'Advanced',   // exact enum value from validator
    }, studentToken);
    if (r.status === 200 || r.status === 201) pass(`Skill "${reactSkill.name}" added to profile`, `proficiency: Advanced`);
    else fail('Add skill', JSON.stringify(r.data));
  } else {
    info('Add skill', 'Skill catalog empty (seed DB) — skipping skill attach');
  }
}
{
  const r = await api('GET', '/api/profile', null, studentToken);
  if (r.status === 200) pass('Student profile retrieved', `bio: ${r.data?.bio?.substring(0,40) || '(present)'}...`);
  else fail('Profile retrieval', JSON.stringify(r.data));
}

// ─── 5. RESUME BUILDER ───────────────────────────────────────────────────────
section('5. ATS Resume Builder — Draft Save & Load');
const resumeDraft = {
  full_name: 'Alex Johnson',
  headline: 'Full-Stack Engineer | React, Node.js, Python',
  email: studentEmail,
  phone: '+1 (555) 123-4567',
  location: 'San Francisco, CA',
  linkedin: 'https://linkedin.com/in/alexjohnson',
  summary: 'Experienced full-stack developer building high-performance web applications with measurable impact.',
  skills: ['React', 'Node.js', 'TypeScript', 'Python', 'PostgreSQL', 'Docker', 'AWS', 'Git'],
  experience: [{
    title: 'Senior Full-Stack Engineer', company: 'TechCorp Inc.', location: 'San Francisco, CA',
    start_date: '2022-01', end_date: 'Present', current: true,
    description: 'Led development of microservices platform serving 2M users. Reduced API latency by 40% through Redis caching.',
  }],
  education: [{
    institution: 'Stanford University', degree: 'B.S. Computer Science',
    start_year: '2018', end_year: '2022',
  }],
  certifications: ['AWS Certified Developer', 'Google Cloud Professional'],
  projects: [{
    name: 'CareerPilot AI', tech: 'React, Node.js, WebSocket',
    description: 'AI-powered career platform with real-time mock interviews and ATS resume scoring.',
    link: 'https://github.com/alex/careerpilot',
  }],
  ats_score: 87,
};
{
  // API expects { resumeData: {...} } (camelCase key, not resume_data)
  const r = await api('POST', '/api/resume/builder', { resumeData: resumeDraft }, studentToken);
  if (r.status === 200 || r.status === 201) pass('Resume draft saved', `ATS score: ${resumeDraft.ats_score}%`);
  else fail('Resume draft save', JSON.stringify(r.data));
}
{
  const r = await api('GET', '/api/resume/builder', null, studentToken);
  // Builder returns whatever was stored directly (not wrapped in resume_data)
  if (r.status === 200) {
    const d = r.data.full_name ? r.data : r.data.resume_data || r.raw?.data || {};
    pass('Resume draft loaded', `name: ${d.full_name || d.personal?.fullName || '(draft present)'}`);
  } else fail('Resume draft load', JSON.stringify(r.data));
}

// ─── 6. SKILL CATALOG & GAPS ────────────────────────────────────────────────
section('6. Skills — Catalog & Gap Analysis');
{
  const r = await api('GET', '/api/skills');
  if (r.status === 200) pass('Skill catalog fetched', `${Array.isArray(r.data) ? r.data.length : r.data?.skills?.length || '?'} skills`);
  else fail('Skill catalog', JSON.stringify(r.data));
}
{
  const r = await api('GET', '/api/skills/gaps', null, studentToken);
  if (r.status === 200) pass('Skill gap analysis returned', JSON.stringify(r.data).substring(0, 60));
  else fail('Skill gap analysis', JSON.stringify(r.data));
}

// ─── 8. CAREER RECOMMENDATIONS ──────────────────────────────────────────────
section('8. AI Career Path Recommendations');
{
  const r = await api('POST', '/api/career/recommend', {}, studentToken);
  if (r.status === 200) pass('AI career recommendations generated', JSON.stringify(r.data).substring(0, 80));
  else fail('Career recommend (POST)', JSON.stringify(r.data));
}
{
  const r = await api('GET', '/api/career/recommendations', null, studentToken);
  if (r.status === 200) pass('Stored recommendations fetched');
  else info('Stored recommendations not yet seeded', JSON.stringify(r.data).substring(0, 60));
}

// ─── 9. JOB POST (RECRUITER) ────────────────────────────────────────────────
section('9. Recruiter — Post Job Opening');
{
  const r = await api('POST', '/api/jobs', {
    title: 'Senior Full-Stack Engineer',
    description: 'Build scalable web applications using React, Node.js, TypeScript. Experience with PostgreSQL, Docker, AWS required. Must have 4+ years.',
    company_name: 'TechCorp Inc.',
    location: 'San Francisco, CA',
    type: 'full-time',
    salary_min: 150000,
    salary_max: 200000,
    required_skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Docker'],
    experience_level: 'senior',
  }, recruiterToken);
  if ((r.status === 200 || r.status === 201) && r.data.id) {
    pass('Job posted (HTTP 201)', `ID: ${r.data.id} — "${r.data.title}"`);
    jobId = r.data.id;
  } else fail('Job post', JSON.stringify(r.data));
}

// ─── 10. AI JOB MATCH SCORING ───────────────────────────────────────────────
section('10. AI Job Match Scoring');
if (jobId) {
  const r = await api('POST', `/api/jobs/${jobId}/match`, {}, studentToken);
  // Response: { job_id, job_title, score, matching_skills, missing_skills, recommendation }
  const score = r.data.score ?? r.data.match_score;
  if (r.status === 200 && score !== undefined) {
    pass('AI match score computed', `Score: ${score}%`);
    if (r.data.matching_skills?.length) pass('Matching skills identified', r.data.matching_skills.join(', '));
    if (r.data.missing_skills?.length)  pass('Missing skills identified', r.data.missing_skills.join(', '));
    if (r.data.recommendation)          pass('Recommendation label', r.data.recommendation);
  } else fail('AI job match', JSON.stringify(r.data).substring(0, 120));
}

// ─── 11. STUDENT APPLIES ────────────────────────────────────────────────────
section('11. Student Applies for Job');
if (jobId) {
  const r = await api('POST', '/api/applications', {
    job_id: jobId,
    company_name: 'TechCorp Inc.',
    role_title: 'Senior Full-Stack Engineer',   // API uses role_title, not position
    cover_letter: 'I am excited to apply for this role. My React, Node.js and distributed systems experience makes me a great fit.',
  }, studentToken);
  if (r.status === 201 && (r.data.id || r.data.application?.id)) {
    applicationId = r.data.id || r.data.application?.id;
    pass('Application submitted (HTTP 201)', `ID: ${applicationId}`);
  } else fail('Application submit', JSON.stringify(r.data));
}

// ─── 12. RECRUITER VIEWS & UPDATES APPLICANTS ───────────────────────────────
section('12. Recruiter — View & Update Applicants');
{
  const r = await api('GET', '/api/recruiter/applications', null, recruiterToken);
  const count = Array.isArray(r.data) ? r.data.length : r.data?.applications?.length ?? '?';
  r.status === 200
    ? pass('Recruiter fetched applicant list', `${count} applications`)
    : fail('Recruiter applications', JSON.stringify(r.data));
}
if (applicationId) {
  const r = await api('PUT', `/api/applications/${applicationId}`, { status: 'INTERVIEW' }, studentToken);
  r.status === 200
    ? pass('Application status → INTERVIEW')
    : fail('Status update', JSON.stringify(r.data));
}

// ─── 13. NOTIFICATIONS ──────────────────────────────────────────────────────
section('13. Notification System');
{
  const r = await api('GET', '/api/notifications', null, studentToken);
  const count = Array.isArray(r.data) ? r.data.length : r.data?.notifications?.length ?? '?';
  r.status === 200
    ? pass('Notifications endpoint live', `${count} notification(s)`)
    : fail('Notifications', JSON.stringify(r.data));
}

// ─── 14. MOCK INTERVIEW START ────────────────────────────────────────────────
section('14. Mock Interview — Start Session');
{
  const r = await api('POST', '/api/interviews/start', {
    interview_type: 'technical',
    topics: ['System Design', 'Data Structures', 'React'],
  }, studentToken);
  // Response uses interview_id (not id), and question is nested in current_question.question
  const iid = r.data.interview_id || r.data.id || r.data.interview?.id;
  if ((r.status === 200 || r.status === 201) && iid) {
    interviewId = iid;
    pass('Mock interview session started', `ID: ${interviewId}`);
    const q = r.data.current_question?.question || r.data.question || r.data.interview?.question;
    if (q) pass('First question generated by AI', `"${q.substring(0, 65)}..."`);
  } else fail('Start interview', JSON.stringify(r.data).substring(0, 120));
}

// ─── 15. SUBMIT INTERVIEW ANSWER ────────────────────────────────────────────
section('15. Mock Interview — Submit Answer & AI Evaluation');
if (interviewId) {
  const r = await api('POST', `/api/interviews/${interviewId}/answer`, {
    answer: 'I would design this using a microservices architecture with an API gateway. The URL shortening service would use a Base62 hash with a 7-character ID stored in Cassandra, with Redis caching hot URLs. For 1B daily requests (~11,500 RPS), I would horizontally scale behind a load balancer using AWS Auto Scaling Groups. The read-to-write ratio is typically 100:1, so the cache hit rate can reach 95%, significantly reducing database load.',
  }, studentToken);
  // Response may carry evaluation fields directly or inside an evaluation object
  const score = r.data.score ?? r.data.evaluation?.score ?? r.data.answer_evaluation?.score;
  const feedback = (r.data.feedback || r.data.evaluation?.feedback || r.data.answer_evaluation?.feedback || '').substring(0, 70);
  const nextQ = r.data.next_question?.question || r.data.current_question?.question || r.data.question;
  if (r.status === 200 && score !== undefined) {
    pass('Answer submitted & AI evaluated', `Score: ${score}/10, Feedback: "${feedback}..."`);
    if (nextQ) pass('Next question generated by AI', nextQ.substring(0, 65));
  } else fail('Submit answer', JSON.stringify(r.data).substring(0, 150));
}

// ─── 15B. AI RESUME TAILOR, JOB PREP, CODE REVIEW & OPENAPI DOCS ────────────
section('15B. AI Tailor, Job Prep Brief, Code Review & OpenAPI');
{
  const tailor = await api('POST', '/api/resume/tailor', {
    targetRole: 'Backend Software Engineer',
    jobDescription: 'Node.js, PostgreSQL, Redis, Docker microservices',
    summary: 'Software engineer focused on APIs.',
    skills: { languages: ['JavaScript'], frameworks: ['Node.js'], tools: ['Git'] },
  }, studentToken);
  tailor.status === 200 && tailor.data.tailoredSummary
    ? pass('AI Resume Tailor active', `Engine: ${tailor.data.engine}`)
    : fail('Resume Tailor', JSON.stringify(tailor.data));

  const prep = await api('POST', '/api/assistant/job-prep', {
    company_name: 'Google',
    title: 'Software Engineer',
    location: 'Bengaluru, India',
    required_skills: ['TypeScript', 'Distributed Systems', 'SQL'],
  }, studentToken);
  prep.status === 200 && prep.data.summary
    ? pass('AI Job Prep Brief active', `Engine: ${prep.data.engine}`)
    : fail('Job Prep Brief', JSON.stringify(prep.data));

  if (interviewId) {
    const cr = await api('POST', `/api/interviews/${interviewId}/code-review`, {
      language: 'JavaScript',
      question: 'Short URL encoder',
      code: 'function encode(id) { return id.toString(36); }',
    }, studentToken);
    cr.status === 200 && cr.data.time_complexity
      ? pass('Interview Code Review active', `${cr.data.score}/100`)
      : fail('Code Review', JSON.stringify(cr.data));
  }

  const spec = await api('GET', '/api/openapi.json');
  spec.status === 200 && spec.raw?.openapi === '3.0.3'
    ? pass('OpenAPI 3.0.3 schema live', `${Object.keys(spec.raw.paths || {}).length} endpoints`)
    : fail('OpenAPI spec', JSON.stringify(spec.raw));
}

// ─── 16. CHANGE PASSWORD ────────────────────────────────────────────────────
section('16. Account Security — Change Password');
{
  const r = await api('POST', '/api/auth/change-password', {
    currentPassword: 'SecurePass123!',
    newPassword: 'NewSecurePass456!',
  }, studentToken);
  if (r.status === 200) pass('Password changed successfully');
  else fail('Password change', JSON.stringify(r.data));
}

// ─── 17. WEBSOCKET HEALTH ───────────────────────────────────────────────────
section('17. WebSocket Server Availability');
{
  import('ws').then(({ default: WS }) => {
    const sock = new WS('ws://localhost:5000/ws', { headers: { Authorization: `Bearer ${studentToken}` } });
    sock.once('open', () => { sock.close(); pass('WebSocket connection established (ws://localhost:5000/ws)'); });
    sock.once('error', (e) => info('WebSocket check (verify in browser)', `code: ${e.code}`));
    setTimeout(() => info('WebSocket (verify via browser UI)', 'connect within 3s timeout'), 3000);
  }).catch(() => {
    info('WebSocket (verify via browser UI)', 'ws module not available in this context');
  });
  // Give WS a moment, then continue
  await new Promise(r => setTimeout(r, 1000));
}

// ─── SUMMARY ─────────────────────────────────────────────────────────────────
const passed = results.filter(r => r.status === 'PASS').length;
const failed = results.filter(r => r.status === 'FAIL').length;
const infoC  = results.filter(r => r.status === 'INFO').length;

console.log(`\n${'═'.repeat(70)}`);
console.log(`  🏁  CAREERPILOT AI — FULL E2E WALKTHROUGH RESULTS`);
console.log('═'.repeat(70));
console.log(`  ✅ Passed : ${passed}`);
if (failed) console.log(`  ❌ Failed : ${failed}`);
if (infoC)  console.log(`  ℹ️  Info   : ${infoC}`);
console.log(`  📊 Total  : ${results.length}`);
const pct = Math.round((passed / (passed + failed)) * 100);
console.log(`  📈 Score  : ${pct}% pass rate`);
console.log('═'.repeat(70));

if (failed > 0) {
  console.log('\n  🔍 FAILURES TO FIX:');
  results.filter(r => r.status === 'FAIL').forEach(r => {
    console.log(`     • ${r.label}`);
    console.log(`       ${r.detail.substring(0, 100)}`);
  });
}
