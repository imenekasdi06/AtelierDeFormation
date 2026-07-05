import nodemailer, { type Transporter, type SendMailOptions } from 'nodemailer';
import { env } from '../config/env.js';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

/**
 * Singleton Nodemailer transporter.
 * Created once and reused across all email sends.
 * Synchronous email delivery — no queues (shared hosting constraint SH-01).
 */
let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth:
        env.SMTP_USER && env.SMTP_PASSWORD
          ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD }
          : undefined,
    });
  }
  return transporter;
}

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Sends a transactional email.
 * Failures are logged but do not throw — email delivery is best-effort.
 */
export async function sendEmail(options: EmailOptions, logger?: { error: (msg: string, meta?: unknown) => void }): Promise<void> {
  const mailOptions: SendMailOptions = {
    from: env.SMTP_FROM,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  };

  try {
    await getTransporter().sendMail(mailOptions);
  } catch (err) {
    // Log but do not throw — email failure should not fail the API request
    if (logger) {
      logger.error('Failed to send email', { to: options.to, subject: options.subject, err });
    }
  }
}

/**
 * Loads an HTML email template from the templates/emails directory.
 * Templates are locale-specific HTML files.
 */
export async function loadEmailTemplate(
  templateName: string,
  locale: string,
  variables: Record<string, string>,
): Promise<string> {
  const templateDir = join(__dirname, '..', '..', 'templates', 'emails', templateName);
  let template: string;

  try {
    // Try locale-specific template first, fall back to French
    const localePath = join(templateDir, `${locale}.html`);
    template = await readFile(localePath, 'utf-8');
  } catch {
    const fallbackPath = join(templateDir, 'fr.html');
    template = await readFile(fallbackPath, 'utf-8');
  }

  // Replace {{ variable }} placeholders
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key: string) => {
    return variables[key] ?? '';
  });
}
