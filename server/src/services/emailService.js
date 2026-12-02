/**
 * emailService.js – Nodemailer email transport & templates.
 *
 * Transport modes (via env.EMAIL_PROVIDER):
 *   - "ethereal": fake SMTP in dev; auto-creates a test account if SMTP_USER/PASS are unset
 *                 and logs the preview URL to the console.
 *   - "gmail":    Gmail SMTP (use an App Password in SMTP_PASS).
 *   - custom:     any SMTP host configured via SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS.
 *   - test env:   uses Nodemailer jsonTransport so tests never make network calls.
 */
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

let cachedTransporter = null;
let usingEthereal = false;

async function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  if (env.NODE_ENV === 'test') {
    cachedTransporter = nodemailer.createTransport({ jsonTransport: true });
    usingEthereal = false;
    return cachedTransporter;
  }

  if (env.EMAIL_PROVIDER === 'gmail') {
    if (!env.SMTP_USER || !env.SMTP_PASS) {
      throw new Error('Gmail provider requires SMTP_USER and SMTP_PASS');
    }
    cachedTransporter = nodemailer.createTransport({
      host: env.SMTP_HOST || 'smtp.gmail.com',
      port: env.SMTP_PORT || 587,
      secure: (env.SMTP_PORT || 587) === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
    usingEthereal = false;
    return cachedTransporter;
  }

  if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
    cachedTransporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT || 587,
      secure: (env.SMTP_PORT || 587) === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
    usingEthereal = env.SMTP_HOST.includes('ethereal.email');
    return cachedTransporter;
  }

  // Default dev fallback: auto-provision an Ethereal test account
  const testAccount = await nodemailer.createTestAccount();
  cachedTransporter = nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
  usingEthereal = true;
  logger.info(`Ethereal test email account ready: ${testAccount.user}`);
  return cachedTransporter;
}

/**
 * Send a generic email and log preview URL when using Ethereal.
 */
export async function sendEmail({ to, subject, html, text }) {
  const transporter = await getTransporter();
  const info = await transporter.sendMail({
    from: env.EMAIL_FROM,
    to,
    subject,
    text,
    html,
  });

  if (usingEthereal) {
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      logger.info(`Ethereal email preview URL: ${previewUrl}`);
    }
  }

  return info;
}

/**
 * Send password reset instructions with 1-hour expiry link.
 */
export async function sendPasswordResetEmail({ to, name, resetUrl }) {
  const safeName = name || 'there';
  const subject = 'Reset your DueMate password';
  const text = [
    `Hi ${safeName},`,
    '',
    'We received a request to reset your DueMate password.',
    `Reset your password using this link (valid for 1 hour): ${resetUrl}`,
    '',
    'If you did not request a password reset, you can safely ignore this email.',
  ].join('\n');

  const html = `
    <div style="font-family: Inter, system-ui, -apple-system, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a;">
      <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 20px 24px; border-radius: 12px 12px 0 0; color: #ffffff;">
        <h1 style="margin: 0; font-size: 20px; font-weight: 700;">DueMate</h1>
      </div>
      <div style="border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; padding: 24px; background: #ffffff;">
        <h2 style="margin: 0 0 12px; font-size: 18px;">Password Reset Request</h2>
        <p style="margin: 0 0 16px; line-height: 1.6; color: #475569;">
          Hi ${safeName}, we received a request to reset your DueMate password. Click the button below to choose a new password. This link expires in <strong>1 hour</strong>.
        </p>
        <p style="margin: 24px 0;">
          <a href="${resetUrl}" style="display: inline-block; background: #6366f1; color: #ffffff; text-decoration: none; font-weight: 600; padding: 12px 24px; border-radius: 8px;">
            Reset Password
          </a>
        </p>
        <p style="margin: 0 0 8px; font-size: 13px; color: #64748b;">
          Or copy and paste this URL into your browser:
        </p>
        <p style="margin: 0 0 16px; font-size: 12px; color: #6366f1; word-break: break-all;">
          ${resetUrl}
        </p>
        <p style="margin: 0; font-size: 13px; color: #94a3b8;">
          If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  return sendEmail({ to, subject, text, html });
}

/**
 * Send a due reminder email for a task.
 */
export async function sendReminderEmail({ to, name, task }) {
  const safeName = name || 'there';
  const taskUrl = `${env.CLIENT_URL}/tasks/${task._id}`;
  const deadlineText = task.deadline
    ? new Date(task.deadline).toUTCString()
    : 'No deadline set';
  const subject = `Reminder: "${task.title}" is due soon`;

  const text = [
    `Hi ${safeName},`,
    '',
    `This is your DueMate reminder for task "${task.title}".`,
    `Priority: ${task.priority}`,
    `Deadline: ${deadlineText}`,
    `View task: ${taskUrl}`,
  ].join('\n');

  const html = `
    <div style="font-family: Inter, system-ui, -apple-system, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a;">
      <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 20px 24px; border-radius: 12px 12px 0 0; color: #ffffff;">
        <h1 style="margin: 0; font-size: 20px; font-weight: 700;">DueMate Reminder</h1>
      </div>
      <div style="border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; padding: 24px; background: #ffffff;">
        <h2 style="margin: 0 0 10px; font-size: 18px;">${task.title}</h2>
        <p style="margin: 0 0 14px; line-height: 1.6; color: #475569;">
          Hi ${safeName}, you have an upcoming task reminder on DueMate.
        </p>
        <p style="margin: 0 0 6px; font-size: 14px; color: #334155;"><strong>Priority:</strong> ${task.priority}</p>
        <p style="margin: 0 0 20px; font-size: 14px; color: #334155;"><strong>Deadline:</strong> ${deadlineText}</p>
        <a href="${taskUrl}" style="display: inline-block; background: #6366f1; color: #ffffff; text-decoration: none; font-weight: 600; padding: 11px 22px; border-radius: 8px;">
          Open Task
        </a>
      </div>
    </div>
  `;

  return sendEmail({ to, subject, text, html });
}

/**
 * Send an overdue alert email for a task.
 */
export async function sendOverdueEmail({ to, name, task }) {
  const safeName = name || 'there';
  const taskUrl = `${env.CLIENT_URL}/tasks/${task._id}`;
  const deadlineText = task.deadline
    ? new Date(task.deadline).toUTCString()
    : 'Past due';
  const subject = `Overdue Task: "${task.title}"`;

  const text = [
    `Hi ${safeName},`,
    '',
    `Your task "${task.title}" is now overdue.`,
    `Deadline was: ${deadlineText}`,
    `Open task: ${taskUrl}`,
  ].join('\n');

  const html = `
    <div style="font-family: Inter, system-ui, -apple-system, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a;">
      <div style="background: #ef4444; padding: 20px 24px; border-radius: 12px 12px 0 0; color: #ffffff;">
        <h1 style="margin: 0; font-size: 20px; font-weight: 700;">Overdue Task Alert</h1>
      </div>
      <div style="border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; padding: 24px; background: #ffffff;">
        <h2 style="margin: 0 0 10px; font-size: 18px;">${task.title}</h2>
        <p style="margin: 0 0 14px; line-height: 1.6; color: #475569;">
          Hi ${safeName}, this task has passed its deadline and is still marked as <strong>${task.status}</strong>.
        </p>
        <p style="margin: 0 0 20px; font-size: 14px; color: #b91c1c;"><strong>Deadline:</strong> ${deadlineText}</p>
        <a href="${taskUrl}" style="display: inline-block; background: #ef4444; color: #ffffff; text-decoration: none; font-weight: 600; padding: 11px 22px; border-radius: 8px;">
          Review Task
        </a>
      </div>
    </div>
  `;

  return sendEmail({ to, subject, text, html });
}

export const emailService = {
  sendEmail,
  sendPasswordResetEmail,
  sendReminderEmail,
  sendOverdueEmail,
};

export default emailService;
