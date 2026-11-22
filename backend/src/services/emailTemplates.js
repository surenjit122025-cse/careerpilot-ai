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
