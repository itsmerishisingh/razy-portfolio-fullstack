import { describe, it, expect } from "vitest";
import { otpEmail, smtpConfig } from "@/server/connect/email";
import { otpCodeHash } from "@/server/connect/service";

describe("smtp config", () => {
  it("null when SMTP env absent (Supabase-link fallback stays)", () => {
    expect(smtpConfig({})).toBeNull();
    expect(smtpConfig({ SMTP_HOST: "smtp.gmail.com" })).toBeNull();
  });
  it("gmail defaults: port 587, from falls back to SMTP_USER", () => {
    const c = smtpConfig({
      SMTP_HOST: "smtp.gmail.com",
      SMTP_USER: "razy@example.com",
      SMTP_PASS: "app-password",
    });
    expect(c).toMatchObject({ host: "smtp.gmail.com", port: 587, from: "RAZY Connect <razy@example.com>" });
  });
  it("EMAIL_FROM overrides sender", () => {
    const c = smtpConfig({
      SMTP_HOST: "smtp.gmail.com", SMTP_PORT: "465",
      SMTP_USER: "razy@example.com", SMTP_PASS: "x",
      EMAIL_FROM: "RAZY Connect <razy@example.com>",
    });
    expect(c?.port).toBe(465);
    expect(c?.from).toContain("RAZY Connect");
  });
});

describe("otp email template", () => {
  it("verify email carries code + 10-min/one-time rules in html and text", () => {
    const e = otpEmail("verify", { name: "Rishi Singh", code: "123456", appUrl: "https://www.razy.dpdns.org/app" });
    expect(e.subject).toContain("123456");
    expect(e.html).toContain("123456");
    expect(e.html).toContain("10 minutes");
    expect(e.text).toContain("123456");
    expect(e.text).toContain("only once");
  });
  it("reset email is distinct and escapes name html", () => {
    const e = otpEmail("reset", { name: "<b>Rishi</b>", code: "654321", appUrl: "https://www.razy.dpdns.org/app" });
    expect(e.subject).toContain("password reset");
    expect(e.html).not.toContain("<b>Rishi</b>");
    expect(e.html).toContain("654321");
  });
});

describe("otp hash", () => {
  it("scoped to user+purpose, never contains the code", () => {
    const h = otpCodeHash("u1", "verify", "123456");
    expect(h.startsWith("smtp:")).toBe(true);
    expect(h).not.toContain("123456");
    expect(otpCodeHash("u1", "reset", "123456")).not.toBe(h);
    expect(otpCodeHash("u2", "verify", "123456")).not.toBe(h);
    expect(otpCodeHash("u1", "verify", "123456")).toBe(h);
  });
});
