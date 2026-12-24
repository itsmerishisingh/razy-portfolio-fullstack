/**
 * RAZY Connect API client.
 * Default base is the same-origin Next.js Connect API (/api/v1/connect),
 * served by this site on Vercel with Supabase behind it. Set
 * NEXT_PUBLIC_CONNECT_API_URL (full base incl. /api/v1) only when the
 * standalone apps/api service is deployed (Render/Railway).
 * Nothing here ever fakes a response.
 */
import type { BadgeKind, ConnectRole } from "./connect-utils";

export const TOKEN_KEY = "razy-connect-token";

export interface ProfileCard {
  userId: string;
  username: string;
  displayName: string;
  role: ConnectRole;
  badge: BadgeKind;
  bio: string | null;
  avatarUrl: string | null;
  followersCount: number;
  followingCount: number;
  isFollowing: boolean;
  isSaved: boolean;
}

export interface ConnectUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  onboardingComplete: boolean;
  profile: ProfileCard | null;
}

export interface Conversation {
  id: string;
  otherUser: ProfileCard;
  lastMessage: { body: string; createdAt: string } | null;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export class ConnectApiError extends Error {
  code: string;
  status: number;
  redirect: string | null;
  suggestions: string[];
  retryAfterSeconds: number | null;
  constructor(opts: {
    code: string;
    message: string;
    status?: number;
    redirect?: string | null;
    suggestions?: string[];
    retryAfterSeconds?: number | null;
  }) {
    super(opts.message);
    this.name = "ConnectApiError";
    this.code = opts.code;
    this.status = opts.status ?? 0;
    this.redirect = opts.redirect ?? null;
    this.suggestions = opts.suggestions ?? [];
    this.retryAfterSeconds = opts.retryAfterSeconds ?? null;
  }
}

export function connectApiBase(): string {
  const configured = (process.env.NEXT_PUBLIC_CONNECT_API_URL || "").replace(/\/+$/, "");
  return configured || "/api/v1/connect";
}

export function isConnectConfigured(): boolean {
  return connectApiBase().length > 0;
}

export function getToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string): void {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* storage unavailable — session simply won't persist */
  }
}

export function clearToken(): void {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

interface Envelope<T> {
  ok: boolean;
  data: T | null;
  error:
    | string
    | {
        code?: string;
        message?: string;
        redirect?: string;
        suggestions?: string[];
        retryAfterSeconds?: number;
      }
    | null;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const base = connectApiBase();
  if (!base) {
    throw new ConnectApiError({
      code: "backend_not_configured",
      message: "RAZY Connect backend is being set up — login/chat will activate once it's live.",
    });
  }
  const token = typeof window !== "undefined" ? getToken() : null;
  let res: Response;
  try {
    res = await fetch(`${base}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers || {}),
      },
    });
  } catch {
    throw new ConnectApiError({
      code: "backend_unreachable",
      message: "RAZY Connect backend is being set up — login/chat will activate once it's live.",
    });
  }
  let json: Envelope<T> | null = null;
  try {
    json = (await res.json()) as Envelope<T>;
  } catch {
    json = null;
  }
  if (!res.ok || !json || json.ok !== true) {
    const err = json?.error;
    if (err && typeof err === "object") {
      throw new ConnectApiError({
        code: err.code || "request_failed",
        message: err.message || "Something went wrong. Please try again.",
        status: res.status,
        redirect: err.redirect ?? null,
        suggestions: Array.isArray(err.suggestions) ? err.suggestions : [],
        retryAfterSeconds:
          typeof err.retryAfterSeconds === "number" ? err.retryAfterSeconds : null,
      });
    }
    throw new ConnectApiError({
      code: res.status >= 500 ? "backend_unreachable" : "request_failed",
      message:
        res.status >= 500
          ? "RAZY Connect backend is being set up — login/chat will activate once it's live."
          : typeof err === "string" && err
            ? err
            : "Something went wrong. Please try again.",
      status: res.status,
    });
  }
  return json.data as T;
}

const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) });
const del = <T>(path: string) => request<T>(path, { method: "DELETE" });
const get = <T>(path: string) => request<T>(path);

export type OtpPurpose = "verify" | "reset";

export const connectApi = {
  checkEmail: (email: string) =>
    post<{ exists: boolean; emailVerified: boolean }>("/auth/check-email", { email }),
  create: (name: string, email: string, password: string) =>
    post<{ status: string; email: string }>("/auth/create", { name, email, password }),
  login: (email: string, password: string) =>
    post<{ token: string; user: ConnectUser }>("/auth/login", { email, password }),
  verifyOtp: (email: string, code: string) =>
    post<{ token: string; user: ConnectUser }>("/auth/verify-otp", { email, code }),
  verifyLink: (accessToken: string, purpose: OtpPurpose) =>
    post<{ token?: string; user?: ConnectUser; resetToken?: string; email?: string; status?: string }>(
      "/auth/verify-link",
      { accessToken, purpose },
    ),
  resendOtp: (email: string, purpose: OtpPurpose) =>
    post<{ status: string }>("/auth/resend-otp", { email, purpose }),
  forgot: (email: string) => post<{ status: string; email: string }>("/auth/forgot", { email }),
  resetPassword: (email: string, code: string, newPassword: string, resetToken?: string) =>
    post<{ status: string }>("/auth/reset-password", { email, code, newPassword, resetToken }),
  onboarding: (body: { role: ConnectRole; username: string; displayName: string; bio?: string }) =>
    post<{ user?: ConnectUser; token?: string }>("/auth/onboarding", body),
  me: () => get<{ user: ConnectUser }>("/auth/me"),
  feed: (role?: ConnectRole) =>
    get<{ users: ProfileCard[] }>(`/feed${role ? `?role=${role}` : ""}`),
  search: (q: string, role?: ConnectRole) =>
    get<{ users: ProfileCard[] }>(
      `/users/search?q=${encodeURIComponent(q)}${role ? `&role=${role}` : ""}`,
    ),
  usernameAvailable: (u: string) =>
    get<{ available: boolean; suggestions?: string[] }>(
      `/users/username-available?u=${encodeURIComponent(u)}`,
    ),
  profile: (username: string) =>
    get<{ profile: ProfileCard }>(`/users/${encodeURIComponent(username)}`),
  follow: (userId: string) => post<{ following: boolean }>(`/follows/${encodeURIComponent(userId)}`),
  unfollow: (userId: string) => del<{ following: boolean }>(`/follows/${encodeURIComponent(userId)}`),
  following: () => get<{ users: ProfileCard[] }>("/following"),
  save: (targetUserId: string) => post<{ saved: boolean }>("/saves", { targetUserId }),
  unsave: (targetUserId: string) =>
    del<{ saved: boolean }>(`/saves/${encodeURIComponent(targetUserId)}`),
  saved: () => get<{ users: ProfileCard[] }>("/saved"),
  createConversation: (userId: string) =>
    post<{ conversation: Conversation }>("/conversations", { userId }),
  conversations: () => get<{ conversations: Conversation[] }>("/conversations"),
  messages: (conversationId: string) =>
    get<{ messages: ChatMessage[] }>(`/conversations/${encodeURIComponent(conversationId)}/messages`),
  sendMessage: (conversationId: string, body: string) =>
    post<{ message: ChatMessage }>(`/conversations/${encodeURIComponent(conversationId)}/messages`, {
      body,
    }),
};

/** Normalize any thrown value into a ConnectApiError. */
export function asConnectError(e: unknown): ConnectApiError {
  if (e instanceof ConnectApiError) return e;
  return new ConnectApiError({
    code: "request_failed",
    message: e instanceof Error ? e.message : "Something went wrong. Please try again.",
  });
}
