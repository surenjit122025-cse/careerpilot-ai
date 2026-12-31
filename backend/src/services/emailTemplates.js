/**
 * CareerPilot AI — Email Templates
 * All templates use inline styles for maximum email client compatibility.
 * Branding: dark navy (#0f172a) header, white body, purple (#7c3aed) CTA.
 */

function baseLayout({ studentName, preheader, bodyContent }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CareerPilot AI</title>
</head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <!-- preheader (hidden preview text) -->
  <span style="display:none;max-height:0;overflow:hidden;">${preheader}</span>

  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc;padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background-color:#0f172a;padding:28px 32px;text-align:center;">
              <span style="font-size:22px;font-weight:700;color:#ffffff;letter-spacing:-0.5px;">
                🚀 CareerPilot AI
              </span>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 8px 0;font-size:16px;color:#64748b;">Hi <strong style="color:#0f172a;">${studentName}</strong>,</p>
              ${bodyContent}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f1f5f9;padding:20px 32px;text-align:center;">
              <p style="margin:0;font-size:12px;color:#94a3b8;">
                © ${new Date().getFullYear()} CareerPilot AI · You're receiving this because you have an account with us.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function ctaButton(url, label) {
  return `<a href="${url}" style="display:inline-block;margin-top:24px;padding:12px 28px;background-color:#7c3aed;color:#ffffff;text-decoration:none;border-radius:8px;font-size:15px;font-weight:600;">${label}</a>`;
}

/**
 * Generic notification email — catch-all for any notification type.
 */
export function genericNotificationEmail({ studentName, title, message, actionUrl, actionLabel = 'View Notification' }) {
  const bodyContent = `
    <h2 style="margin:16px 0 8px 0;font-size:20px;color:#0f172a;">${title}</h2>
    <p style="margin:0 0 16px 0;font-size:15px;color:#475569;line-height:1.6;">${message}</p>
    ${ctaButton(actionUrl, actionLabel)}
  `;
  return baseLayout({ studentName, preheader: title, bodyContent });
}

/**
 * Application deadline reminder.
 */
export function applicationDeadlineEmail({ studentName, companyName, jobTitle, daysLeft, actionUrl }) {
  const urgency = daysLeft <= 1 ? '🚨 Last chance!' : daysLeft <= 3 ? '⚠️ Deadline soon' : '📅 Upcoming deadline';
  const bodyContent = `
    <h2 style="margin:16px 0 8px 0;font-size:20px;color:#0f172a;">${urgency}: ${jobTitle} at ${companyName}</h2>
    <p style="margin:0 0 8px 0;font-size:15px;color:#475569;line-height:1.6;">
      Your application deadline is in <strong style="color:#dc2626;">${daysLeft} day${daysLeft === 1 ? '' : 's'}</strong>.
      Don't miss your chance to apply!
    </p>
    <p style="margin:0 0 16px 0;font-size:14px;color:#64748b;">Position: <strong>${jobTitle}</strong> · Company: <strong>${companyName}</strong></p>
    ${ctaButton(actionUrl, 'Apply Now')}
  `;
  return baseLayout({ studentName, preheader: `Deadline in ${daysLeft} days — ${jobTitle} at ${companyName}`, bodyContent });
}

/**
 * Interview reminder.
 */
export function interviewReminderEmail({ studentName, sessionTitle, scheduledAt, actionUrl }) {
  const dateStr = scheduledAt instanceof Date
    ? scheduledAt.toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' })
    : scheduledAt;
  const bodyContent = `
    <h2 style="margin:16px 0 8px 0;font-size:20px;color:#0f172a;">📅 Interview Reminder</h2>
    <p style="margin:0 0 8px 0;font-size:15px;color:#475569;line-height:1.6;">
      You have an upcoming interview session: <strong style="color:#0f172a;">${sessionTitle}</strong>
    </p>
    <p style="margin:0 0 16px 0;font-size:14px;color:#64748b;">Scheduled for: <strong style="color:#7c3aed;">${dateStr}</strong></p>
    ${ctaButton(actionUrl, 'View Details')}
  `;
  return baseLayout({ studentName, preheader: `Interview: ${sessionTitle} — ${dateStr}`, bodyContent });
}

/**
 * New job match notification.
 */
export function jobMatchEmail({ studentName, jobTitle, company, matchScore, actionUrl }) {
  const scoreColor = matchScore >= 85 ? '#16a34a' : matchScore >= 70 ? '#d97706' : '#475569';
  const bodyContent = `
    <h2 style="margin:16px 0 8px 0;font-size:20px;color:#0f172a;">🎯 New Job Match Found</h2>
    <p style="margin:0 0 8px 0;font-size:15px;color:#475569;line-height:1.6;">
      We found a job that matches your profile!
    </p>
    <table cellpadding="0" cellspacing="0" style="margin:12px 0;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;width:100%;">
      <tr>
        <td style="padding:12px 16px;background:#f8fafc;">
          <p style="margin:0;font-size:14px;color:#64748b;">Position</p>
          <p style="margin:4px 0 0 0;font-size:16px;font-weight:600;color:#0f172a;">${jobTitle}</p>
        </td>
        <td style="padding:12px 16px;background:#f8fafc;border-left:1px solid #e2e8f0;">
          <p style="margin:0;font-size:14px;color:#64748b;">Company</p>
          <p style="margin:4px 0 0 0;font-size:16px;font-weight:600;color:#0f172a;">${company}</p>
        </td>
        <td style="padding:12px 16px;background:#f8fafc;border-left:1px solid #e2e8f0;">
          <p style="margin:0;font-size:14px;color:#64748b;">Match Score</p>
          <p style="margin:4px 0 0 0;font-size:20px;font-weight:700;color:${scoreColor};">${matchScore}%</p>
        </td>
      </tr>
    </table>
    ${ctaButton(actionUrl, 'View Job')}
  `;
  return baseLayout({ studentName, preheader: `${matchScore}% match — ${jobTitle} at ${company}`, bodyContent });
}

/**
 * Skill milestone / badge earned.
 */
export function skillMilestoneEmail({ studentName, skillName, badgeLevel, actionUrl }) {
  const badgeEmoji = badgeLevel === 'Expert' ? '🏆' : badgeLevel === 'Advanced' ? '🥇' : badgeLevel === 'Intermediate' ? '🥈' : '🥉';
  const bodyContent = `
    <div style="text-align:center;padding:16px 0;">
      <div style="font-size:48px;">${badgeEmoji}</div>
      <h2 style="margin:12px 0 8px 0;font-size:22px;color:#0f172a;">Badge Earned: ${badgeLevel}!</h2>
      <p style="margin:0 0 8px 0;font-size:16px;color:#475569;line-height:1.6;">
        You've reached <strong style="color:#7c3aed;">${badgeLevel}</strong> level in
        <strong style="color:#0f172a;">${skillName}</strong>.
      </p>
      <p style="margin:0 0 16px 0;font-size:14px;color:#64748b;">Keep up the momentum — your next milestone is within reach!</p>
      ${ctaButton(actionUrl, 'View My Skills')}
    </div>
  `;
  return baseLayout({ studentName, preheader: `You earned the ${badgeLevel} badge in ${skillName}!`, bodyContent });
}

/**
 * Password reset recovery email (15-minute single-use link).
 */
export function passwordResetEmail({ userName = 'there', resetUrl, expiresInMinutes = 15 }) {
  const bodyContent = `
    <h2 style="margin:16px 0 8px 0;font-size:20px;color:#0f172a;">Reset Your Password</h2>
    <p style="margin:0 0 12px 0;font-size:15px;color:#475569;line-height:1.6;">
      We received a request to reset the password for your CareerPilot AI account.
      Click the button below to choose a new password.
    </p>
    ${ctaButton(resetUrl, 'Reset Password')}
    <p style="margin:20px 0 8px 0;font-size:13px;color:#64748b;line-height:1.6;">
      This link expires in <strong>${expiresInMinutes} minutes</strong> and can only be used once.
    </p>
    <p style="margin:0;font-size:13px;color:#94a3b8;line-height:1.6;">
      If you did not request a password reset, you can safely ignore this email — your password will remain unchanged.
    </p>
  `;
  return baseLayout({
    studentName: userName,
    preheader: `Reset your CareerPilot AI password (expires in ${expiresInMinutes} minutes)`,
    bodyContent,
  });
}

/**
 * 6-digit Email OTP verification / passwordless sign-in template.
 */
export function emailOtpTemplate({
  userName = 'there',
  otpCode,
  purpose = 'LOGIN',
  expiresInMinutes = 10,
}) {
  const isVerify = purpose === 'VERIFY_EMAIL';
  const heading = isVerify ? 'Verify Your Email Address' : 'Your One-Time Sign-In Code';
  const subtitle = isVerify
    ? 'Use the 6-digit verification code below to confirm your email address on CareerPilot AI.'
    : 'Use the 6-digit verification code below to sign in securely to your CareerPilot AI account.';

  const bodyContent = `
    <h2 style="margin:16px 0 8px 0;font-size:20px;color:#0f172a;">${heading}</h2>
    <p style="margin:0 0 18px 0;font-size:15px;color:#475569;line-height:1.6;">
      ${subtitle}
    </p>
    <div style="margin:20px 0;padding:18px 24px;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:10px;text-align:center;">
      <span style="font-family:'Courier New',Courier,monospace;font-size:32px;font-weight:800;letter-spacing:10px;color:#4f46e5;">
        ${otpCode}
      </span>
    </div>
    <p style="margin:16px 0 8px 0;font-size:13px;color:#64748b;line-height:1.6;">
      This code expires in <strong>${expiresInMinutes} minutes</strong> and can only be used once. Never share this code with anyone.
    </p>
    <p style="margin:0;font-size:13px;color:#94a3b8;line-height:1.6;">
      If you did not request this code, you can safely ignore this email.
    </p>
  `;

  return baseLayout({
    studentName: userName,
    preheader: `${otpCode} is your CareerPilot AI verification code (expires in ${expiresInMinutes} minutes)`,
    bodyContent,
  });
}

function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Job application submission confirmation email with role & submission details.
 */
export function jobApplicationSubmittedEmail({
  studentName = 'Candidate',
  companyName,
  roleTitle,
  location,
  workMode,
  salaryRange,
  status = 'APPLIED',
  appliedDate,
  matchScore,
  resumeLabel,
  availability,
  relocation,
  expectedSalary,
  coverLetter,
  actionUrl = 'http://localhost:5173/applications',
}) {
  const safeName = escapeHtml(studentName);
  const safeCompany = escapeHtml(companyName);
  const safeRole = escapeHtml(roleTitle);
  const safeLocation = escapeHtml(location || 'India');
  const safeWorkMode = workMode ? escapeHtml(workMode) : '';
  const safeSalary = salaryRange ? escapeHtml(salaryRange) : '';
  const safeStatus = escapeHtml(status);
  const safeDate = escapeHtml(appliedDate || new Date().toISOString().split('T')[0]);
  const safeResume = resumeLabel ? escapeHtml(resumeLabel) : '';
  const safeAvailability = availability ? escapeHtml(availability) : '';
  const safeRelocation = relocation ? escapeHtml(relocation) : '';
  const safeExpected = expectedSalary ? escapeHtml(expectedSalary) : '';

  const locationDisplay = safeWorkMode ? `${safeLocation} (${safeWorkMode})` : safeLocation;
  const parsedScore =
    matchScore !== null && matchScore !== undefined && !Number.isNaN(Number(matchScore))
      ? Math.round(Number(matchScore))
      : null;

  const detailRows = [
    { label: 'Company', value: safeCompany },
    { label: 'Role', value: safeRole },
    { label: 'Location', value: locationDisplay },
    safeSalary ? { label: 'Compensation Band', value: safeSalary } : null,
    { label: 'Application Status', value: safeStatus },
    { label: 'Submitted On', value: safeDate },
    parsedScore !== null ? { label: 'AI Fit Score', value: `${parsedScore}% Match` } : null,
    safeResume ? { label: 'Attached Resume', value: safeResume } : null,
    safeAvailability || safeRelocation
      ? {
          label: 'Availability & Setup',
          value: [safeAvailability, safeRelocation].filter(Boolean).join(' · '),
        }
      : null,
    safeExpected ? { label: 'Expected CTC', value: safeExpected } : null,
  ].filter(Boolean);

  const tableRowsHtml = detailRows
    .map(
      (row) => `
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#64748b;width:38%;vertical-align:top;">
          ${row.label}
        </td>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0f172a;vertical-align:top;">
          ${row.value}
        </td>
      </tr>`
    )
    .join('');

  const trimmedPitch = coverLetter ? String(coverLetter).trim() : '';
  const pitchHtml = trimmedPitch
    ? `
    <div style="margin:20px 0 0 0;padding:16px 18px;background:#f8fafc;border-left:4px solid #7c3aed;border-radius:6px;">
      <p style="margin:0 0 8px 0;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:#4f46e5;">
        Your Submitted Cover Note
      </p>
      <p style="margin:0;font-size:13px;color:#334155;line-height:1.65;white-space:pre-line;">${escapeHtml(
        trimmedPitch.length > 1400 ? `${trimmedPitch.slice(0, 1400)}...` : trimmedPitch
      )}</p>
    </div>`
    : '';

  const bodyContent = `
    <h2 style="margin:16px 0 8px 0;font-size:21px;color:#0f172a;">
      Application Submitted: ${safeRole}
    </h2>
    <p style="margin:0 0 18px 0;font-size:15px;color:#475569;line-height:1.6;">
      Your application for <strong style="color:#0f172a;">${safeRole}</strong> at
      <strong style="color:#0f172a;">${safeCompany}</strong> has been successfully recorded in CareerPilot AI.
      Here is a summary of your submitted job application for your records:
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;border-collapse:collapse;background:#ffffff;">
      ${tableRowsHtml}
    </table>

    ${pitchHtml}

    <p style="margin:20px 0 4px 0;font-size:14px;color:#475569;line-height:1.6;">
      You can monitor updates, schedule interview reminders, and manage follow-ups anytime from your Applications Pipeline.
    </p>

    ${ctaButton(escapeHtml(actionUrl), 'Track My Application')}
  `;

  return baseLayout({
    studentName: safeName,
    preheader: `Application confirmed for ${safeRole} at ${safeCompany}`,
    bodyContent,
  });
}

/**
 * Generates an RFC 5545 .ics calendar invite for interview stages.
 */
export function buildInterviewCalendarIcs({
  companyName,
  roleTitle,
  interviewDate,
  location,
  notes,
}) {
  const start = new Date(interviewDate);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start.getTime() + 45 * 60 * 1000);
  const formatUtc = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const sanitizeIcs = (str) =>
    String(str || '')
      .replace(/\\/g, '\\\\')
      .replace(/\r?\n/g, '\\n')
      .replace(/,/g, '\\,')
      .replace(/;/g, '\\;');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CareerPilot AI//Interview Scheduler//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:careerpilot-${Date.now()}@careerpilot.ai`,
    `DTSTAMP:${formatUtc(new Date())}`,
    `DTSTART:${formatUtc(start)}`,
    `DTEND:${formatUtc(end)}`,
    `SUMMARY:${sanitizeIcs(`Interview: ${roleTitle} at ${companyName}`)}`,
    `LOCATION:${sanitizeIcs(location || 'Online / Company Portal')}`,
    `DESCRIPTION:${sanitizeIcs(notes || `Interview scheduled via CareerPilot AI for ${roleTitle} at ${companyName}.`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

/**
 * Application pipeline status update email (ASSESSMENT, INTERVIEW, OFFER, REJECTED).
 */
export function applicationStatusUpdateEmail({
  studentName = 'Candidate',
  companyName,
  roleTitle,
  previousStatus,
  newStatus,
  interviewDate,
  location,
  notes,
  actionUrl = 'http://localhost:5173/applications',
  prepUrl = 'http://localhost:5173/interviews',
}) {
  const safeName = escapeHtml(studentName);
  const safeCompany = escapeHtml(companyName);
  const safeRole = escapeHtml(roleTitle);
  const safePrev = escapeHtml(previousStatus || 'APPLIED');
  const safeNext = escapeHtml(newStatus);
  const safeLocation = escapeHtml(location || 'India');

  const stageMeta = {
    SHORTLISTED: {
      badgeColor: '#7c3aed',
      heading: `Shortlisted: ${safeRole} at ${safeCompany}`,
      message: `Great news! Your application at <strong>${safeCompany}</strong> has been <strong>SHORTLISTED</strong> by the recruiting team for further review.`,
      ctaUrl: actionUrl,
      ctaLabel: 'View Application Status',
    },
    ASSESSMENT: {
      badgeColor: '#d97706',
      heading: `Assessment Stage: ${safeRole}`,
      message: `Your application at <strong>${safeCompany}</strong> has moved to the <strong>Assessment</strong> stage. Review core concepts and practice timed challenges to maximize your score.`,
      ctaUrl: actionUrl,
      ctaLabel: 'Open Applications Pipeline',
    },
    INTERVIEW: {
      badgeColor: '#4f46e5',
      heading: `Interview Scheduled: ${safeRole}`,
      message: `Great news! Your application at <strong>${safeCompany}</strong> has advanced to the <strong>Interview</strong> stage.`,
      ctaUrl: prepUrl,
      ctaLabel: 'Launch AI Mock Interview Prep',
    },
    OFFER: {
      badgeColor: '#16a34a',
      heading: `Congratulations! Offer Update from ${safeCompany}`,
      message: `Your application for <strong>${safeRole}</strong> at <strong>${safeCompany}</strong> has been updated to <strong>OFFER</strong>!`,
      ctaUrl: actionUrl,
      ctaLabel: 'Review Offer in Pipeline',
    },
    REJECTED: {
      badgeColor: '#64748b',
      heading: `Application Status Update: ${safeCompany}`,
      message: `Your application for <strong>${safeRole}</strong> at <strong>${safeCompany}</strong> was marked as <strong>REJECTED</strong>. Keep building momentum — CareerPilot AI can help target your next high-match roles.`,
      ctaUrl: actionUrl,
      ctaLabel: 'View Pipeline & Next Matches',
    },
  };

  const info = stageMeta[newStatus] || {
    badgeColor: '#4f46e5',
    heading: `Status Updated: ${safeRole} at ${safeCompany}`,
    message: `Your application status moved from <strong>${safePrev}</strong> to <strong>${safeNext}</strong>.`,
    ctaUrl: actionUrl,
    ctaLabel: 'View Application',
  };

  const parsedInterviewDate = interviewDate ? new Date(interviewDate) : null;
  const formattedInterview =
    parsedInterviewDate && !Number.isNaN(parsedInterviewDate.getTime())
      ? parsedInterviewDate.toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })
      : null;

  const interviewRow = formattedInterview
    ? `<tr>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#64748b;width:38%;">Interview Date</td>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:700;color:#4f46e5;">${escapeHtml(formattedInterview)}</td>
      </tr>`
    : '';

  const notesBlock = notes
    ? `<div style="margin:18px 0 0 0;padding:14px 16px;background:#f8fafc;border-left:4px solid ${info.badgeColor};border-radius:6px;">
        <p style="margin:0 0 6px 0;font-size:12px;font-weight:700;text-transform:uppercase;color:#475569;">Stage Notes</p>
        <p style="margin:0;font-size:13px;color:#334155;line-height:1.6;white-space:pre-line;">${escapeHtml(
          String(notes).slice(0, 600)
        )}</p>
      </div>`
    : '';

  const bodyContent = `
    <h2 style="margin:16px 0 8px 0;font-size:21px;color:#0f172a;">${info.heading}</h2>
    <p style="margin:0 0 18px 0;font-size:15px;color:#475569;line-height:1.6;">${info.message}</p>

    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;border-collapse:collapse;background:#ffffff;">
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#64748b;width:38%;">Company</td>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0f172a;">${safeCompany}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#64748b;">Role</td>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0f172a;">${safeRole}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#64748b;">Location</td>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0f172a;">${safeLocation}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;color:#64748b;">Stage Change</td>
        <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:700;color:${info.badgeColor};">${safePrev} &rarr; ${safeNext}</td>
      </tr>
      ${interviewRow}
    </table>

    ${notesBlock}
    ${ctaButton(escapeHtml(info.ctaUrl), info.ctaLabel)}
  `;

  return baseLayout({
    studentName: safeName,
    preheader: `${safeCompany} (${safeRole}) moved to ${safeNext}`,
    bodyContent,
  });
}
