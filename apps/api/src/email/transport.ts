import nodemailer from 'nodemailer';
import type { AppConfig } from '../config';
import { emailNotConfigured } from '../utils/errors';
import type { EmailContent } from './templates';

/**
 * Email transport selection:
 *   1. Resend API   — when RESEND_API_KEY is set (plain fetch, no SDK).
 *   2. SMTP         — nodemailer, when SMTP_HOST/SMTP_USER/SMTP_PASS are set.
 *   3. Dev console  — NODE_ENV=development AND EMAIL_DEV_CONSOLE=true only;
 *                     prints the email (including the OTP) to the console.
 *   4. Unconfigured — configured=false; auth endpoints that need mail
 *                     return 503 email_not_configured instead of pretending.
 */
export interface EmailTransport {
  readonly configured: boolean;
  readonly kind: 'resend' | 'smtp' | 'dev-console' | 'none';
  send(to: string, content: EmailContent): Promise<void>;
}

export function createEmailTransport(config: AppConfig): EmailTransport {
  if (config.resendApiKey) {
    const apiKey = config.resendApiKey;
    return {
      configured: true,
      kind: 'resend',
      async send(to, content) {
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: config.emailFrom,
            to: [to],
            subject: content.subject,
            html: content.html,
            text: content.text,
          }),
        });
        if (!response.ok) {
          // Status only — never log keys or recipient payloads.
          throw new Error(`Resend email send failed with status ${response.status}.`);
        }
      },
    };
  }

  if (config.smtp) {
    const transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: { user: config.smtp.user, pass: config.smtp.pass },
    });
    return {
      configured: true,
      kind: 'smtp',
      async send(to, content) {
        await transporter.sendMail({
          from: config.emailFrom,
          to,
          subject: content.subject,
          html: content.html,
          text: content.text,
        });
      },
    };
  }

  if (config.emailDevConsole) {
    return {
      configured: true,
      kind: 'dev-console',
      async send(to, content) {
        // Development only (config gate). This is the one place an OTP may
        // be printed, so local flows can be tested without a mail provider.
        // eslint-disable-next-line no-console
        console.log(`\n[razy-connect-api dev email] to=${to} subject="${content.subject}"\n${content.text}\n`);
      },
    };
  }

  return {
    configured: false,
    kind: 'none',
    async send() {
      throw emailNotConfigured();
    },
  };
}
