import { loadConfig, type AppConfig } from '../src/config';
import type { EmailTransport } from '../src/email/transport';
import type { EmailContent } from '../src/email/templates';

export function testConfig(overrides: NodeJS.ProcessEnv = {}): AppConfig {
  return loadConfig({ NODE_ENV: 'test', JWT_SECRET: 'test-secret', ...overrides });
}

export interface SentEmail {
  to: string;
  content: EmailContent;
  code: string | null;
}

/** Capturing fake transport: records mail and extracts the 6-digit code. */
export function fakeEmailTransport(): EmailTransport & { sent: SentEmail[] } {
  const sent: SentEmail[] = [];
  return {
    configured: true,
    kind: 'resend',
    sent,
    async send(to: string, content: EmailContent) {
      const match = content.text.match(/\b(\d{6})\b/);
      sent.push({ to, content, code: match ? match[1] : null });
    },
  };
}

export function lastCode(email: { sent: SentEmail[] }): string {
  const code = email.sent[email.sent.length - 1]?.code;
  if (!code) throw new Error('No OTP code captured in sent email.');
  return code;
}
