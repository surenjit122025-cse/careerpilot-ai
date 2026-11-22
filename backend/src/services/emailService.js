import { Resend } from 'resend';
import { logger } from '../utils/logger.js';

let resendClient = null;
function getResendClient() {
  if (!process.env.RESEND_API_KEY) return null;
  if (!resendClient) resendClient = new Resend(process.env.RESEND_API_KEY);
  return resendClient;
}

export async function sendEmail({ to, subject, html, text }) {
  const client = getResendClient();
  if (!client) {
    logger.info('[Email Stub] RESEND_API_KEY not set — email not sent', { to, subject });
    return { id: 'stub-no-api-key', sent: false };
  }
  try {
    const result = await client.emails.send({
      from: process.env.EMAIL_FROM || 'CareerPilot AI <noreply@careerpilot.ai>',
      to,
      subject,
      html,
      text: text || subject,
    });
    logger.info('📧 Email sent via Resend', { id: result.data?.id, to, subject });
    return { id: result.data?.id, sent: true };
  } catch (err) {
    logger.error('❌ Email send failed', { error: err.message, to, subject });
    return { id: null, sent: false, error: err.message };
  }
}
