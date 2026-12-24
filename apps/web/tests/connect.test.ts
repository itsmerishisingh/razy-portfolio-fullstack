import { describe, it, expect } from "vitest";
import {
  applySuggestion,
  badgeMeta,
  formatCountdown,
  initials,
  isSetupError,
  isValidOtp,
  isValidUsername,
  normalizeUsername,
  noticeMessage,
  postAuthRoute,
  redirectForError,
  routeForRedirect,
  usernameError,
} from "@/lib/connect-utils";

describe("badge mapping", () => {
  it("client is outline ink, developer vermilion filled, admin ink filled with shield", () => {
    expect(badgeMeta("client")).toEqual({ label: "Client", tone: "outline", icon: null });
    expect(badgeMeta("developer")).toEqual({ label: "Developer", tone: "accent", icon: null });
    expect(badgeMeta("admin")).toEqual({ label: "Admin", tone: "ink", icon: "shield" });
  });
  it("unknown/missing badge falls back to Client, never crashes", () => {
    expect(badgeMeta(undefined).label).toBe("Client");
    expect(badgeMeta(null).label).toBe("Client");
    expect(badgeMeta("superuser").label).toBe("Client");
  });
  it("all three badges are visually distinct", () => {
    const tones = [badgeMeta("client").tone, badgeMeta("developer").tone, badgeMeta("admin").tone];
    expect(new Set(tones).size).toBe(3);
  });
});

describe("username validation", () => {
  it("accepts plain, dotted and underscored usernames", () => {
    for (const u of ["rishi", "rishi.singh", "rishi_1", "razy.dev2", "abc", "rishi."]) {
      expect(isValidUsername(u), u).toBe(true);
    }
  });
  it("normalizes case, whitespace and leading @ before validating", () => {
    expect(normalizeUsername("  @Rishi.Singh ")).toBe("rishi.singh");
    expect(isValidUsername("@RISHI")).toBe(true);
  });
  it("rejects too short/long, spaces, symbols and leading/double dots", () => {
    for (const u of ["ri", "a".repeat(25), "rishi singh", "rishi!", ".rishi", "ri..shi", ""]) {
      expect(isValidUsername(u), u).toBe(false);
      expect(usernameError(u)).toBeTruthy();
    }
    expect(usernameError("rishi")).toBeNull();
  });
  it("suggestion click fills the field with the normalized suggestion", () => {
    expect(applySuggestion("rishi", "Rishi1")).toBe("rishi1");
    expect(applySuggestion("rishi", "rishi.")).toBe("rishi.");
    expect(applySuggestion("", " @rishi0 ")).toBe("rishi0");
  });
});

describe("redirect decisions", () => {
  it("account_exists goes to login with email + notice", () => {
    expect(redirectForError("account_exists", { email: "a@b.com" })).toBe(
      "/app/login?email=a%40b.com&notice=exists",
    );
  });
  it("account_not_found goes to create with email prefilled + notice", () => {
    expect(redirectForError("account_not_found", { email: "a@b.com" })).toBe(
      "/app/create?email=a%40b.com&notice=not-found",
    );
  });
  it("email_not_verified goes to verify with email", () => {
    expect(redirectForError("email_not_verified", { email: "a@b.com" })).toBe(
      "/app/verify?email=a%40b.com",
    );
  });
  it("falls back to the backend redirect hint, else stays (null)", () => {
    expect(redirectForError("whatever", { email: "a@b.com", redirect: "login" })).toContain("/app/login");
    expect(redirectForError("invalid_credentials", {})).toBeNull();
    expect(redirectForError("email_not_configured", {})).toBeNull();
    expect(routeForRedirect("onboarding")).toBe("/app/onboarding");
    expect(routeForRedirect("nowhere")).toBeNull();
    expect(routeForRedirect(undefined)).toBeNull();
  });
  it("post-auth route depends on onboarding completion", () => {
    expect(postAuthRoute({ onboardingComplete: true })).toBe("/app");
    expect(postAuthRoute({ onboardingComplete: false })).toBe("/app/onboarding");
    expect(postAuthRoute(null)).toBe("/app/onboarding");
  });
});

describe("OTP helpers", () => {
  it("formats the resend countdown as m:ss and clamps at zero", () => {
    expect(formatCountdown(60)).toBe("1:00");
    expect(formatCountdown(59)).toBe("0:59");
    expect(formatCountdown(9)).toBe("0:09");
    expect(formatCountdown(0)).toBe("0:00");
    expect(formatCountdown(-5)).toBe("0:00");
  });
  it("validates exactly 6 digits", () => {
    expect(isValidOtp("123456")).toBe(true);
    expect(isValidOtp("12345")).toBe(false);
    expect(isValidOtp("1234567")).toBe(false);
    expect(isValidOtp("12a456")).toBe(false);
  });
});

describe("misc helpers", () => {
  it("initials come from display name, then username", () => {
    expect(initials("Rishi Singh", "rishi")).toBe("RS");
    expect(initials(null, "razydev")).toBe("RA");
    expect(initials("", "")).toBe("?");
  });
  it("notices map to copy, unknown notices are silent", () => {
    expect(noticeMessage("exists")).toContain("already exists");
    expect(noticeMessage("reset")).toContain("Password updated");
    expect(noticeMessage("bogus")).toBeNull();
    expect(noticeMessage(null)).toBeNull();
  });
  it("setup errors are recognised for the honest setup state", () => {
    expect(isSetupError("backend_not_configured")).toBe(true);
    expect(isSetupError("backend_unreachable")).toBe(true);
    expect(isSetupError("email_not_configured")).toBe(true);
    expect(isSetupError("invalid_credentials")).toBe(false);
  });
});
