import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { logger } from '../utils/logger.js';

let resendClient = null;
let smtpCache = { key: null, transporter: null };
const testEmailOutbox = [];

export function getLastTestEmail() {
  if (process.env.NODE_ENV !== 'test') return null;
  return testEmailOutbox[testEmailOutbox.length - 1] || null;
}

export function clearTestEmails() {
  testEmailOutbox.length = 0;
}

function getSmtpTransporter() {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, '');
  if (!user || !pass) return null;

  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const port = parseInt(process.env.SMTP_PORT || '465', 10);
  const key = `${host}:${port}:${user}:${pass}`;

  if (smtpCache.key !== key || !smtpCache.transporter) {
    smtpCache = {
      key,
      transporter: nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        family: 4,
        pool: true,
        maxConnections: 3,
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
        auth: { user, pass },
      }),
    };
  }

  return smtpCache.transporter;
}

function getResendClient() {
  if (!process.env.RESEND_API_KEY) return null;
  if (!resendClient) resendClient = new Resend(process.env.RESEND_API_KEY);
  return resendClient;
}

export async function sendEmail({ to, subject, html, text, attachments }) {
  if (process.env.NODE_ENV === 'test') {
    testEmailOutbox.push({
      to,
      subject,
      html,
      text,
      ...(attachments ? { attachments } : {}),
      sentAt: new Date().toISOString(),
    });
    return { id: 'test-captured', sent: true };
  }

  // 1. Primary: Brevo Transactional HTTPS API (works on Render/cloud hosts & sends to ANY user without a paid domain)
  const brevoKey = process.env.BREVO_API_KEY?.trim();
  if (brevoKey) {
    const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || process.env.SMTP_USER?.trim() || 'noreply@careerpilot.ai';
    const senderName = process.env.BREVO_SENDER_NAME?.trim() || 'CareerPilot AI';
    try {
      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'accept': 'application/json',
          'api-key': brevoKey,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: senderName, email: senderEmail },
          to: [{ email: to }],
          subject,
          htmlContent: html,
          textContent: text || subject,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        logger.info('📧 Email sent via Brevo HTTPS API', { id: data.messageId, to, subject });
        return { id: data.messageId || 'brevo-sent', sent: true };
      }
      logger.error('❌ Brevo API rejected email', { status: response.status, error: data, to, subject });
    } catch (err) {
      logger.error('❌ Brevo API send failed', { error: err.message, to, subject });
    }
  }

  // 2. Gmail / Custom SMTP (can send to ANY user when outbound SMTP ports 465/587 are open)
  const smtp = getSmtpTransporter();
  if (smtp) {
    const smtpUser = process.env.SMTP_USER.trim();
    const from = process.env.SMTP_FROM?.trim() || `CareerPilot AI <${smtpUser}>`;
    try {
      const info = await smtp.sendMail({
        from,
        to,
        subject,
        html,
        text: text || subject,
        ...(attachments?.length ? { attachments } : {}),
      });
      logger.info('📧 Email sent via Gmail/SMTP', { id: info.messageId, to, subject });
      return { id: info.messageId, sent: true };
    } catch (err) {
      logger.error('❌ Gmail/SMTP send failed (trying Resend fallback if configured)', { error: err.message, to, subject });
    }
  }

  // 3. Fallback: Resend API (HTTPS)
  const client = getResendClient();
  if (!client) {
    logger.info('[Email Stub] Neither SMTP_USER/SMTP_PASS nor RESEND_API_KEY is set — email not dispatched', {
      to,
      subject,
      ...(process.env.NODE_ENV !== 'production' && text ? { preview: text } : {}),
    });
    return { id: 'stub-no-email-provider', sent: false };
  }

  const from = process.env.EMAIL_FROM || 'CareerPilot AI <onboarding@resend.dev>';
  try {
    const result = await client.emails.send({
      from,
      to,
      subject,
      html,
      text: text || subject,
    });
    if (result?.error) {
      logger.error('❌ Resend rejected email', {
        statusCode: result.error.statusCode,
        name: result.error.name,
        error: result.error.message,
        from,
        to,
        subject,
      });
      return { id: null, sent: false, error: result.error.message };
    }
    logger.info('📧 Email sent via Resend', { id: result.data?.id, to, subject });
    return { id: result.data?.id, sent: true };
  } catch (err) {
    logger.error('❌ Email send failed', { error: err.message, to, subject });
    return { id: null, sent: false, error: err.message };
  }
}
