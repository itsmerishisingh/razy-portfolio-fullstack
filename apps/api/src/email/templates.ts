/**
 * Professional email templates for RAZY Connect.
 * RAZY branding: paper background, ink text, vermilion accent.
 * Every OTP email states the real rules: the code expires in 10 minutes,
 * is one-time, and a new code can be requested after 1 minute.
 */

export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

const PAPER = '#FAF7F2';
const INK = '#16130F';
const MUTED = '#6B645A';
const VERMILION = '#E4572E';
const LINE = '#E4DDD2';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function layout(input: { heading: string; intro: string; code?: string; footerNote: string; appUrl: string }): string {
  const codeBlock = input.code
    ? `
      <tr>
        <td style="padding:8px 40px 4px 40px;">
          <div style="border:1px solid ${LINE};border-radius:12px;background:${PAPER};padding:22px 16px;text-align:center;">
            <div style="font-family:'Courier New',Courier,monospace;font-size:36px;font-weight:bold;letter-spacing:10px;color:${INK};">${escapeHtml(input.code)}</div>
          </div>
        </td>
      </tr>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:${PAPER};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#FFFFFF;border:1px solid ${LINE};border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:28px 40px 0 40px;">
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:bold;letter-spacing:2px;color:${INK};">RAZY<span style="color:${VERMILION};">.</span></div>
              <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${MUTED};padding-top:4px;">RAZY Connect</div>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 40px 0 40px;">
              <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.3;color:${INK};">${escapeHtml(input.heading)}</h1>
              <p style="margin:12px 0 0 0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:${INK};">${input.intro}</p>
            </td>
          </tr>
          ${codeBlock}
          <tr>
            <td style="padding:16px 40px 0 40px;">
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:${MUTED};">${input.footerNote}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 40px 28px 40px;">
              <div style="border-top:1px solid ${LINE};padding-top:16px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:${MUTED};">
                RAZY — websites, apps &amp; brand design by Rishi Singh.<br>
                <a href="${escapeHtml(input.appUrl)}" style="color:${VERMILION};text-decoration:none;">${escapeHtml(input.appUrl.replace(/^https?:\/\//, ''))}</a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

const OTP_RULES_HTML =
  'This code expires in <strong>10 minutes</strong> and can be used only once. ' +
  'If it expires, you can request a new code after <strong>1 minute</strong>. ' +
  'Never share this code with anyone — RAZY will never ask for it.';

const OTP_RULES_TEXT =
  'This code expires in 10 minutes and can be used only once. ' +
  'If it expires, you can request a new code after 1 minute. ' +
  'Never share this code with anyone — RAZY will never ask for it.';

export function verifyOtpEmail(input: { name: string; code: string; appUrl: string }): EmailContent {
  const firstName = escapeHtml(input.name.trim().split(/\s+/)[0] || 'there');
  return {
    subject: `${input.code} is your RAZY Connect verification code`,
    html: layout({
      heading: 'Verify your email',
      intro: `Hi ${firstName}, welcome to RAZY Connect. Enter this 6-digit code to verify your email address and activate your account.`,
      code: input.code,
      footerNote: `${OTP_RULES_HTML}<br><br>If you did not create a RAZY Connect account, you can safely ignore this email.`,
      appUrl: input.appUrl,
    }),
    text: [
      `Hi ${input.name.trim().split(/\s+/)[0] || 'there'},`,
      '',
      'Welcome to RAZY Connect. Your email verification code is:',
      '',
      `    ${input.code}`,
      '',
      OTP_RULES_TEXT,
      '',
      'If you did not create a RAZY Connect account, you can safely ignore this email.',
      '',
      `— RAZY (${input.appUrl})`,
    ].join('\n'),
  };
}

export function forgotOtpEmail(input: { name: string; code: string; appUrl: string }): EmailContent {
  const firstName = escapeHtml(input.name.trim().split(/\s+/)[0] || 'there');
  return {
    subject: `${input.code} is your RAZY Connect password reset code`,
    html: layout({
      heading: 'Reset your password',
      intro: `Hi ${firstName}, we received a request to reset your RAZY Connect password. Enter this 6-digit code to choose a new password.`,
      code: input.code,
      footerNote: `${OTP_RULES_HTML}<br><br>If you did not request a password reset, ignore this email — your password stays unchanged.`,
      appUrl: input.appUrl,
    }),
    text: [
      `Hi ${input.name.trim().split(/\s+/)[0] || 'there'},`,
      '',
      'We received a request to reset your RAZY Connect password. Your reset code is:',
      '',
      `    ${input.code}`,
      '',
      OTP_RULES_TEXT,
      '',
      'If you did not request a password reset, ignore this email — your password stays unchanged.',
      '',
      `— RAZY (${input.appUrl})`,
    ].join('\n'),
  };
}

export function welcomeEmail(input: { name: string; appUrl: string }): EmailContent {
  const firstName = escapeHtml(input.name.trim().split(/\s+/)[0] || 'there');
  return {
    subject: 'Welcome to RAZY Connect',
    html: layout({
      heading: 'You are in. Welcome to RAZY Connect.',
      intro:
        `Hi ${firstName}, your email is verified and your RAZY Connect account is active. ` +
        'Complete your profile — pick a username and choose whether you are joining as a developer or a client — ' +
        'then discover people, follow profiles, save the ones you like, and start a conversation.',
      footerNote:
        'If this was not you, please reply to this email so we can secure the account.',
      appUrl: input.appUrl,
    }),
    text: [
      `Hi ${input.name.trim().split(/\s+/)[0] || 'there'},`,
      '',
      'Your email is verified and your RAZY Connect account is active.',
      'Complete your profile — pick a username and choose whether you are joining',
      'as a developer or a client — then discover people, follow profiles, save',
      'the ones you like, and start a conversation.',
      '',
      `Open RAZY Connect: ${input.appUrl}`,
      '',
      '— RAZY',
    ].join('\n'),
  };
}
