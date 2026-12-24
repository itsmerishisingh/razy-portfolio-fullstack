/** Pure helpers for RAZY Connect — no React, no fetch, unit-tested in tests/connect.test.ts. */

export type ConnectRole = "developer" | "client";
export type BadgeKind = "client" | "developer" | "admin";

export interface BadgeMeta {
  label: string;
  /** Visual treatment: outline = bordered ink, accent = vermilion filled, ink = ink filled. */
  tone: "outline" | "accent" | "ink";
  icon: "shield" | null;
}

const BADGES: Record<BadgeKind, BadgeMeta> = {
  client: { label: "Client", tone: "outline", icon: null },
  developer: { label: "Developer", tone: "accent", icon: null },
  admin: { label: "Admin", tone: "ink", icon: "shield" },
};

export function badgeMeta(badge: string | null | undefined): BadgeMeta {
  if (badge === "developer" || badge === "admin" || badge === "client") return BADGES[badge];
  return BADGES.client;
}

/** Usernames: 3–24 chars, lowercase letters/digits/dot/underscore, no leading or double dots.
 *  A trailing dot is allowed — the backend itself suggests e.g. "rishi." for "rishi". */
export const USERNAME_PATTERN = /^(?!.*\.\.)[a-z0-9][a-z0-9._]*$/;

export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase().replace(/^@+/, "");
}

export function isValidUsername(value: string): boolean {
  const u = normalizeUsername(value);
  return u.length >= 3 && u.length <= 24 && USERNAME_PATTERN.test(u);
}

export function usernameError(value: string): string | null {
  const u = normalizeUsername(value);
  if (!u) return "Choose a username.";
  if (u.length < 3) return "Username must be at least 3 characters.";
  if (u.length > 24) return "Username must be 24 characters or less.";
  if (!USERNAME_PATTERN.test(u))
    return "Use lowercase letters, numbers, dots or underscores — no dot at the start.";
  return null;
}

/** Clicking a suggestion chip fills the field with that suggestion (normalized). */
export function applySuggestion(_current: string, suggestion: string): string {
  return normalizeUsername(suggestion);
}

export function isValidOtp(code: string): boolean {
  return /^\d{6}$/.test(code.trim());
}

/** Seconds -> "m:ss" for resend countdowns. Clamps negatives to 0:00. */
export function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function initials(displayName?: string | null, username?: string | null): string {
  const source = (displayName || username || "?").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase() || "?";
}

function withEmail(path: string, email?: string, notice?: string): string {
  const params = new URLSearchParams();
  if (email) params.set("email", email);
  if (notice) params.set("notice", notice);
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

/** Map a backend `redirect` hint ("login" | "create" | "verify") to an app route. */
export function routeForRedirect(redirect: string | null | undefined, email?: string): string | null {
  switch (redirect) {
    case "login":
      return withEmail("/app/login", email, "exists");
    case "create":
      return withEmail("/app/create", email, "not-found");
    case "verify":
      return withEmail("/app/verify", email);
    case "onboarding":
      return "/app/onboarding";
    default:
      return null;
  }
}

/**
 * Decide where an auth error should send the user, or null to stay on the page
 * and show the message. Mirrors the API contract's redirect behaviour.
 */
export function redirectForError(
  code: string | null | undefined,
  opts: { email?: string; redirect?: string | null } = {},
): string | null {
  switch (code) {
    case "account_exists":
      return withEmail("/app/login", opts.email, "exists");
    case "account_not_found":
      return withEmail("/app/create", opts.email, "not-found");
    case "email_not_verified":
      return withEmail("/app/verify", opts.email);
    default:
      return routeForRedirect(opts.redirect, opts.email);
  }
}

/** Where to go after a successful login / OTP verification. */
export function postAuthRoute(user: { onboardingComplete?: boolean } | null | undefined): string {
  return user?.onboardingComplete ? "/app" : "/app/onboarding";
}

export const NOTICE_MESSAGES: Record<string, string> = {
  exists: "An account with this email already exists — log in instead.",
  "not-found": "No account found for this email yet — create one to continue.",
  reset: "Password updated. Log in with your new password.",
  "login-required": "Log in to continue in RAZY Connect.",
  verified: "Email verified. Log in to continue.",
};

export function noticeMessage(notice: string | null | undefined): string | null {
  if (!notice) return null;
  return NOTICE_MESSAGES[notice] ?? null;
}

/** True for errors that mean "backend not live yet" rather than a user mistake. */
export function isSetupError(code: string | null | undefined): boolean {
  return (
    code === "backend_not_configured" ||
    code === "backend_unreachable" ||
    code === "email_not_configured"
  );
}
