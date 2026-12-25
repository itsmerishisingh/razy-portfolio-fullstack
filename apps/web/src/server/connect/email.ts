/**
 * RAZY Connect OTP email via SMTP (Gmail route chosen 2026-12-24).
 *
 * When SMTP_HOST/SMTP_USER/SMTP_PASS are set (Vercel env), OTP emails are
 * sent directly with a real 6-digit code to any recipient — no owned
 * sending domain needed (Gmail: smtp.gmail.com:587 + an App Password as
 * SMTP_PASS; free Gmail accounts allow roughly 500 recipients/day).
 * When SMTP env is absent, service.ts falls back to Supabase Auth email
 * (secure sign-in link, team-members only on the free built-in provider).
 *
 * Secrets come only from server env vars; never log them or the code.
 */
import nodemailer from "nodemailer";

export interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
}

const clean = (v: string | undefined) => {
  const s = (v || "").trim();
  return s ? s : null;
};

export function smtpConfig(env: Record<string, string | undefined> = process.env): SmtpConfig | null {
  const host = clean(env.SMTP_HOST);
  const user = clean(env.SMTP_USER);
  const pass = clean(env.SMTP_PASS);
  if (!host || !user || !pass) return null;
  const port = Number(env.SMTP_PORT ?? 587) || 587;
  return { host, port, user, pass, from: clean(env.EMAIL_FROM) ?? `RAZY Connect <${user}>` };
}

export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

const PAPER = "#F7F2EA";
const INK = "#16130F";
const MUTED = "#6B645A";
const VERMILION = "#C2410C";
const LINE = "#E4DDD2";

const escapeHtml = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const RULES_HTML =
  "This code expires in <strong>10 minutes</strong> and can be used only once. " +
  "If it expires, you can request a new code after <strong>1 minute</strong>. " +
  "Never share this code with anyone — RAZY will never ask for it.";
const RULES_TEXT =
  "This code expires in 10 minutes and can be used only once. " +
  "If it expires, you can request a new code after 1 minute. " +
  "Never share this code with anyone — RAZY will never ask for it.";

function layout(heading: string, intro: string, code: string, footerNote: string, appUrl: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:${PAPER};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#FFFFFF;border:1px solid ${LINE};">
        <tr><td style="padding:28px 40px 0 40px;">
          <div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:bold;letter-spacing:2px;color:${INK};">RAZY <span style="color:${VERMILION};">Connect</span></div>
        </td></tr>
        <tr><td style="padding:24px 40px 0 40px;">
          <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.3;color:${INK};">${escapeHtml(heading)}</h1>
          <p style="margin:12px 0 0 0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:${INK};">${intro}</p>
        </td></tr>
        <tr><td style="padding:20px 40px 4px 40px;">
          <div style="border:1px solid ${LINE};background:${PAPER};padding:22px 16px;text-align:center;">
            <div style="font-family:'Courier New',Courier,monospace;font-size:36px;font-weight:bold;letter-spacing:10px;color:${INK};">${escapeHtml(code)}</div>
          </div>
        </td></tr>
        <tr><td style="padding:16px 40px 0 40px;">
          <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:${MUTED};">${footerNote}</p>
        </td></tr>
        <tr><td style="padding:28px 40px 28px 40px;">
          <div style="border-top:1px solid ${LINE};padding-top:16px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:${MUTED};">
            RAZY — websites, apps &amp; brand design by Rishi Singh.<br>
            <a href="${escapeHtml(appUrl)}" style="color:${VERMILION};text-decoration:none;">${escapeHtml(appUrl.replace(/^https?:\/\//, ""))}</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export function otpEmail(purpose: "verify" | "reset", input: { name: string; code: string; appUrl: string }): EmailContent {
  const first = input.name.trim().split(/\s+/)[0] || "there";
  if (purpose === "verify") {
    return {
      subject: `Your RAZY Connect verification code: ${input.code}`,
      html: layout(
        "Verify your email",
        `Hi ${escapeHtml(first)}, welcome to RAZY Connect. Enter this 6-digit code to verify your email address and activate your account.`,
        input.code,
        `${RULES_HTML}<br><br>If you did not create a RAZY Connect account, you can safely ignore this email.`,
        input.appUrl,
      ),
      text: [
        `Hi ${first},`, "", "Welcome to RAZY Connect. Your email verification code is:", "",
        `    ${input.code}`, "", RULES_TEXT, "",
        "If you did not create a RAZY Connect account, you can safely ignore this email.", "",
        `— RAZY (${input.appUrl})`,
      ].join("\n"),
    };
  }
  return {
    subject: `Your RAZY Connect password reset code: ${input.code}`,
    html: layout(
      "Reset your password",
      `Hi ${escapeHtml(first)}, we received a request to reset your RAZY Connect password. Enter this 6-digit code to choose a new password.`,
      input.code,
      `${RULES_HTML}<br><br>If you did not request a password reset, ignore this email — your password stays unchanged.`,
      input.appUrl,
    ),
    text: [
      `Hi ${first},`, "", "We received a request to reset your RAZY Connect password. Your reset code is:", "",
      `    ${input.code}`, "", RULES_TEXT, "",
      "If you did not request a password reset, ignore this email — your password stays unchanged.", "",
      `— RAZY (${input.appUrl})`,
    ].join("\n"),
  };
}

export async function sendOtpEmail(
  config: SmtpConfig,
  to: string,
  purpose: "verify" | "reset",
  input: { name: string; code: string; appUrl: string },
): Promise<void> {
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: { user: config.user, pass: config.pass },
  });
  const content = otpEmail(purpose, input);
  await transporter.sendMail({
    from: config.from,
    replyTo: config.user,
    to,
    subject: content.subject,
    html: content.html,
    text: content.text,
    headers: {
      "Auto-Submitted": "auto-generated",
      "X-Auto-Response-Suppress": "All",
    },
  });
}
