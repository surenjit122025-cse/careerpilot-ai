/**
 * Shared CSV escaping and browser file download helpers.
 */
function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsv(filename, headers, rows) {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  const csvContent = `\uFEFF${[headerLine, ...bodyLines].join('\r\n')}`;

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportApplicationsCsv(applications = []) {
  const headers = [
    'Company',
    'Role',
    'Status',
    'Location',
    'Compensation',
    'Applied Date',
    'Deadline',
    'Interview Date',
    'Contact Person',
    'Contact Email',
    'Job / Portfolio URL',
    'Notes',
  ];

  const rows = applications.map((app) => [
    app.company_name || '',
    app.role_title || '',
    app.status || '',
    app.location || '',
    app.salary_range || '',
    app.applied_date ? String(app.applied_date).split('T')[0] : '',
    app.deadline ? String(app.deadline).split('T')[0] : '',
    app.interview_date ? String(app.interview_date) : '',
    app.contact_person || '',
    app.contact_email || '',
    app.job_url || '',
    (app.notes || '').replace(/\r?\n/g, ' | '),
  ]);

  const dateTag = new Date().toISOString().split('T')[0];
  downloadCsv(`careerpilot-applications-${dateTag}.csv`, headers, rows);
}

export function exportAnalyticsReportCsv(analyticsData = {}) {
  const summary = analyticsData.summary || {};
  const headers = ['Section', 'Metric / Label', 'Value', 'Benchmark / Notes'];
  const rows = [
    ['Summary', 'Target Career Role', summary.target_role || 'N/A', ''],
    ['Summary', 'Career Readiness Score', `${summary.current_readiness_score ?? summary.readiness_score ?? 0}%`, ''],
    ['Summary', 'Latest Resume ATS Score', `${summary.latest_resume_score ?? summary.resume_score ?? 0}/100`, ''],
    ['Summary', 'Average Assessment Score', `${summary.average_assessment_score ?? 0}%`, ''],
    ['Summary', 'Average Interview Score', `${summary.average_interview_score ?? 0}%`, ''],
    ['Summary', 'Verified Skills Count', summary.verified_skills_count ?? 0, ''],
    ['Summary', 'Total Applications', summary.total_applications ?? 0, ''],
  ];

  const readinessTimeline = analyticsData.career_readiness?.timeline || [];
  readinessTimeline.forEach((pt) => {
    rows.push([
      'Readiness Timeline',
      pt.date || pt.label || 'Snapshot',
      `${pt.score ?? pt.readiness_score ?? 0}%`,
      pt.benchmark ? `Benchmark: ${pt.benchmark}%` : '',
    ]);
  });

  const pipelineBreakdown = analyticsData.applications_pipeline?.breakdown || [];
  pipelineBreakdown.forEach((stage) => {
    rows.push(['Applications Pipeline', stage.stage || stage.status || 'Stage', stage.count ?? 0, '']);
  });

  const dateTag = new Date().toISOString().split('T')[0];
  downloadCsv(`careerpilot-analytics-report-${dateTag}.csv`, headers, rows);
}

export function exportCandidatesCsv(candidates = [], jobTitle = 'All-Jobs') {
  const headers = [
    'Rank',
    'Candidate Name',
    'Headline',
    'Location',
    'Work Preference',
    'Application Status',
    'Overall Match %',
    'Skills Match %',
    'Experience Fit %',
    'Experience Level',
    'Education',
    'Matching Skills',
    'Missing Skills',
  ];

  const rows = candidates.map((c, idx) => [
    idx + 1,
    c.candidate?.full_name || 'Candidate',
    c.candidate?.headline || '',
    c.candidate?.location || '',
    c.candidate?.work_preference || '',
    c.application_status || 'UNAPPLIED',
    `${c.match_score ?? 0}%`,
    `${c.qualification_breakdown?.skills_match_pct ?? 0}%`,
    `${c.qualification_breakdown?.experience_fit_pct ?? 0}%`,
    c.experience?.level || '',
    `${c.education?.degree || ''} (${c.education?.college || ''})`.trim(),
    (c.matching_skills || []).join('; '),
    (c.missing_skills || []).join('; '),
  ]);

  const dateTag = new Date().toISOString().split('T')[0];
  const slug = String(jobTitle || 'shortlist').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  downloadCsv(`careerpilot-candidates-${slug}-${dateTag}.csv`, headers, rows);
}

export function exportAdminTelemetryCsv(metrics = {}, charts = {}) {
  const headers = ['Category', 'Metric', 'Value'];
  const rows = [
    ['Users', 'Total Users', metrics.total_users ?? 0],
    ['Users', 'Active Students', metrics.active_students ?? 0],
    ['Users', 'Recruiters', metrics.recruiters ?? 0],
    ['Marketplace', 'Open Jobs', metrics.jobs ?? 0],
    ['Marketplace', 'Total Applications', metrics.applications ?? 0],
    ['Engagement', 'Mock Interviews', metrics.interviews ?? 0],
    ['Outcomes', 'Offers Extended', metrics.offers ?? 0],
    ['Governance', 'Pending Moderation Items', metrics.pending_moderation ?? 0],
  ];

  Object.entries(charts.application_funnel || {}).forEach(([stage, count]) => {
    rows.push(['Application Funnel', stage, count ?? 0]);
  });

  const dateTag = new Date().toISOString().split('T')[0];
  downloadCsv(`careerpilot-admin-telemetry-${dateTag}.csv`, headers, rows);
}

export function exportRecruiterSummaryCsv(dashboardData = {}) {
  const metrics = dashboardData.metrics || {};
  const headers = ['Section', 'Metric / Candidate', 'Details / Value'];
  const rows = [
    ['Company', dashboardData.company?.name || 'Organization', dashboardData.recruiter?.designation || 'Recruiter'],
    ['Metrics', 'Active Jobs', metrics.active_jobs ?? 0],
    ['Metrics', 'Total Applications', metrics.total_applications ?? 0],
    ['Metrics', 'Shortlisted', metrics.shortlisted ?? 0],
    ['Metrics', 'Interviews', metrics.interviews ?? 0],
    ['Metrics', 'Offers', metrics.offers ?? 0],
  ];

  (dashboardData.recent_applications || []).forEach((app) => {
    rows.push([
      'Recent Applicant',
      app.candidate_name || app.full_name || 'Candidate',
      `${app.job_title || ''} (${app.status || 'APPLIED'})`.trim(),
    ]);
  });

  const dateTag = new Date().toISOString().split('T')[0];
  downloadCsv(`careerpilot-recruiter-summary-${dateTag}.csv`, headers, rows);
}
