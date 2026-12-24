/**
 * RAZY Connect backend — runs inside the Next.js site on Vercel.
 *
 * Route decision (2026-12-24): Connect was originally built as a separate
 * Express service (apps/api) for Render/Railway. To activate login without
 * waiting for new hosting/email signups, the same API contract is served
 * here from Next.js route handlers (/api/v1/connect/*) using the existing
 * Supabase project (service-role client, server-only). OTP email goes
 * via SMTP (Gmail route, real 6-digit code to any recipient) when
 * SMTP_HOST/SMTP_USER/SMTP_PASS env is set, else Supabase Auth email
 * (secure link, team-only on free tier). apps/api stays for a future
 * Render/Railway deploy; the frontend can switch via
 * NEXT_PUBLIC_CONNECT_API_URL.
 *
 * Security: bcrypt password hashes in app_users, OTP codes are generated
 * and verified by Supabase Auth (6-digit, 600s expiry configured on the
 * project) and never stored here — otp_codes rows only track cooldown,
 * expiry, one-time use and attempt lock. Session JWTs are HS256 signed
 * with a server-only secret. Admin (is_admin) is never self-assignable.
 */
import { createHash, createHmac, randomInt, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "../config/env";
import { getSupabaseAdmin } from "../supabase/server-client";
import { sendOtpEmail, smtpConfig } from "./email";

export class ConnectError extends Error {
  status: number;
  code: string;
  extra: Record<string, unknown>;
  constructor(status: number, code: string, message: string, extra: Record<string, unknown> = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}
const bad = (code: string, msg: string, extra = {}) => new ConnectError(400, code, msg, extra);
const notFound = (code: string, msg: string, extra = {}) => new ConnectError(404, code, msg, extra);
const conflict = (code: string, msg: string, extra = {}) => new ConnectError(409, code, msg, extra);

type Row = Record<string, any>;

function db(): SupabaseClient {
  const client = getSupabaseAdmin();
  if (!client) throw new ConnectError(503, "backend_not_configured", "RAZY Connect backend is being set up.");
  return client;
}
let anonClient: SupabaseClient | null = null;
function anon(): SupabaseClient {
  if (!env.supabaseUrl || !env.supabaseAnonKey)
    throw new ConnectError(503, "email_not_configured", "Email verification is not configured yet.");
  if (!anonClient)
    anonClient = createClient(env.supabaseUrl, env.supabaseAnonKey, { auth: { persistSession: false } });
  return anonClient;
}

/* ---------------- session JWT (HS256) ---------------- */
function jwtSecret(): string {
  const explicit = process.env.CONNECT_JWT_SECRET || "";
  if (explicit) return explicit;
  // Server-only fallback derived from the service-role key so sessions work
  // before a dedicated CONNECT_JWT_SECRET is set in Vercel env.
  return createHash("sha256").update(`razy-connect:${env.serviceRoleKey}`).digest("hex");
}
const b64url = (input: Buffer | string) =>
  Buffer.from(input).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export function signToken(user: Row): string {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = b64url(JSON.stringify({ sub: user.id, email: user.email, iat: now, exp: now + 7 * 24 * 3600 }));
  const sig = b64url(createHmac("sha256", jwtSecret()).update(`${header}.${payload}`).digest());
  return `${header}.${payload}.${sig}`;
}
export function verifyToken(token: string): { sub: string; email: string } | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const expected = b64url(createHmac("sha256", jwtSecret()).update(`${parts[0]}.${parts[1]}`).digest());
  const a = Buffer.from(parts[2]);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString());
    if (!payload.sub || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

/* ---------------- validation helpers ---------------- */
export const isValidUsername = (u: string) => /^[a-z0-9][a-z0-9._]{2,23}$/.test(u);
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function needEmail(v: unknown): string {
  const email = String(v || "").trim().toLowerCase();
  if (!emailRe.test(email) || email.length > 254) throw bad("validation_error", "Enter a valid email address.");
  return email;
}
function needPassword(v: unknown): string {
  const pw = String(v || "");
  if (pw.length < 8 || pw.length > 128) throw bad("validation_error", "Password must be at least 8 characters.");
  return pw;
}
function needCode(v: unknown): string {
  const code = String(v || "").trim();
  if (!/^\d{6}$/.test(code)) throw bad("validation_error", "Enter the 6-digit code from your email.");
  return code;
}

export function usernameCandidates(rawBase: string): string[] {
  const base = rawBase.trim().toLowerCase().replace(/[^a-z0-9._]/g, "");
  if (!base) return [];
  const cap = base.charAt(0).toUpperCase() + base.slice(1);
  const candidates = [`${cap}1`, `${base}.`, `${base}0`, `${base}_1`, `get${base}`, `${base}1`, `${base}_official`, `${base}2`, `${base}.dev`, `${base}_dev`, `the${base}`, `${base}01`, `${base}_01`, `${base}99`];
  const seen = new Set([base]);
  return candidates.filter((c) => {
    const k = c.toLowerCase();
    if (seen.has(k) || !isValidUsername(k)) return false;
    seen.add(k);
    return true;
  });
}

/* ---------------- data helpers ---------------- */
async function userByEmail(email: string): Promise<Row | null> {
  const { data } = await db().from("app_users").select("*").eq("email", email).maybeSingle();
  return data;
}
async function userById(id: string): Promise<Row | null> {
  const { data } = await db().from("app_users").select("*").eq("id", id).maybeSingle();
  return data;
}
async function profileByUser(userId: string): Promise<Row | null> {
  const { data } = await db().from("app_profiles").select("*").eq("user_id", userId).maybeSingle();
  return data;
}
async function usernameExists(username: string): Promise<boolean> {
  const { data } = await db().from("app_profiles").select("user_id").eq("username", username.toLowerCase()).maybeSingle();
  return Boolean(data);
}
async function suggestions(base: string): Promise<string[]> {
  const out: string[] = [];
  for (const c of usernameCandidates(base)) {
    if (out.length >= 5) break;
    if (!(await usernameExists(c))) out.push(c);
  }
  return out;
}

async function profileCard(profile: Row, viewerId: string | null): Promise<Row> {
  const client = db();
  const [{ data: owner }, followers, following, isFollowing, isSaved] = await Promise.all([
    client.from("app_users").select("is_admin").eq("id", profile.user_id).maybeSingle(),
    client.from("follows").select("*", { count: "exact", head: true }).eq("following_id", profile.user_id),
    client.from("follows").select("*", { count: "exact", head: true }).eq("follower_id", profile.user_id),
    viewerId
      ? client.from("follows").select("follower_id").eq("follower_id", viewerId).eq("following_id", profile.user_id).maybeSingle()
      : Promise.resolve({ data: null }),
    viewerId
      ? client.from("saves").select("user_id").eq("user_id", viewerId).eq("target_user_id", profile.user_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  return {
    userId: profile.user_id,
    username: profile.username,
    displayName: profile.display_name,
    role: profile.role,
    badge: owner?.is_admin ? "admin" : profile.role,
    bio: profile.bio,
    avatarUrl: profile.avatar_url,
    followersCount: followers.count ?? 0,
    followingCount: following.count ?? 0,
    isFollowing: Boolean((isFollowing as Row).data),
    isSaved: Boolean((isSaved as Row).data),
  };
}
async function cards(profiles: Row[], viewerId: string | null): Promise<Row[]> {
  return Promise.all(profiles.map((p) => profileCard(p, viewerId)));
}
async function authUser(user: Row): Promise<Row> {
  const profile = await profileByUser(user.id);
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.email_verified_at !== null,
    onboardingComplete: profile !== null,
    profile: profile ? await profileCard(profile, user.id) : null,
  };
}

/* ---------------- OTP via Supabase Auth email ---------------- */
const OTP_EXPIRY_MS = 10 * 60 * 1000;
const OTP_COOLDOWN_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

async function latestOtp(userId: string, purpose: string): Promise<Row | null> {
  const { data } = await db()
    .from("otp_codes")
    .select("*")
    .eq("user_id", userId)
    .eq("purpose", purpose)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}

export const otpCodeHash = (userId: string, purpose: string, code: string) =>
  `smtp:${createHash("sha256").update(`razy-connect-otp:${userId}:${purpose}:${code}`).digest("hex")}`;

async function issueOtp(user: Row, purpose: "verify" | "reset"): Promise<void> {
  const latest = await latestOtp(user.id, purpose);
  if (latest) {
    const elapsed = Date.now() - new Date(latest.created_at).getTime();
    if (elapsed < OTP_COOLDOWN_MS) {
      const retryAfterSeconds = Math.ceil((OTP_COOLDOWN_MS - elapsed) / 1000);
      throw new ConnectError(429, "otp_cooldown", `Please wait ${retryAfterSeconds} seconds before requesting a new code.`, { retryAfterSeconds });
    }
  }
  const smtp = smtpConfig();
  if (smtp) {
    // Gmail SMTP route: real 6-digit code to any recipient. Only the
    // scoped SHA-256 hash is stored; expiry/cooldown/attempt rules below
    // are identical to the Supabase-link fallback.
    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    const now = new Date();
    await db().from("otp_codes").update({ used_at: now.toISOString() }).eq("user_id", user.id).eq("purpose", purpose).is("used_at", null);
    const { data: row, error: insertError } = await db()
      .from("otp_codes")
      .insert({
        user_id: user.id,
        purpose,
        code_hash: otpCodeHash(user.id, purpose, code),
        expires_at: new Date(now.getTime() + OTP_EXPIRY_MS).toISOString(),
        created_at: now.toISOString(),
      })
      .select("id")
      .single();
    if (insertError || !row)
      throw new ConnectError(502, "email_send_failed", "The verification email could not be sent right now. Please try again in a few minutes.");
    try {
      await sendOtpEmail(smtp, user.email, purpose, { name: user.name || "there", code, appUrl: `${env.siteUrl}/app` });
    } catch {
      await db().from("otp_codes").delete().eq("id", row.id);
      throw new ConnectError(502, "email_send_failed", "The verification email could not be sent right now. Please try again in a few minutes.");
    }
    return;
  }
  const redirectPage = purpose === "verify" ? "verify" : "forgot";
  const { error } = await anon().auth.signInWithOtp({
    email: user.email,
    options: {
      shouldCreateUser: true,
      // Supabase's default email contains a secure sign-in link (custom
      // templates with the 6-digit code need custom SMTP / paid tier).
      // The link lands back on the verify/forgot screen, which completes
      // the flow via /auth/verify-link. Code entry also works whenever
      // the email shows a code.
      emailRedirectTo: `${env.siteUrl}/app/${redirectPage}?magic=1&email=${encodeURIComponent(user.email)}`,
    },
  });
  if (error) {
    throw new ConnectError(502, "email_send_failed", "The verification email could not be sent right now. Please try again in a few minutes.");
  }
  const now = new Date();
  await db().from("otp_codes").update({ used_at: now.toISOString() }).eq("user_id", user.id).eq("purpose", purpose).is("used_at", null);
  await db().from("otp_codes").insert({
    user_id: user.id,
    purpose,
    // The real code lives only in Supabase Auth + the user's inbox.
    code_hash: createHash("sha256").update(`supabase-auth:${user.id}:${purpose}:${now.getTime()}`).digest("hex"),
    expires_at: new Date(now.getTime() + OTP_EXPIRY_MS).toISOString(),
    created_at: now.toISOString(),
  });
}

async function verifyOtpCode(user: Row, purpose: "verify" | "reset", code: string): Promise<void> {
  const latest = await latestOtp(user.id, purpose);
  if (!latest) throw bad("otp_invalid", "That code is not valid. Request a new code and try again.");
  if (latest.used_at) throw bad("otp_used", "That code has already been used. Request a new code.");
  if (Date.now() > new Date(latest.expires_at).getTime()) throw bad("otp_expired", "That code has expired. Request a new code.");
  if (latest.attempts >= OTP_MAX_ATTEMPTS) throw bad("otp_locked", "Too many wrong attempts. Request a new code.");
  let error: unknown = null;
  if (typeof latest.code_hash === "string" && latest.code_hash.startsWith("smtp:")) {
    const expected = Buffer.from(otpCodeHash(user.id, purpose, code));
    const actual = Buffer.from(latest.code_hash);
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) error = new Error("otp mismatch");
  } else {
    ({ error } = await anon().auth.verifyOtp({ email: user.email, token: code, type: "email" }));
  }
  if (error) {
    const attempts = (latest.attempts ?? 0) + 1;
    await db().from("otp_codes").update({ attempts }).eq("id", latest.id);
    if (attempts >= OTP_MAX_ATTEMPTS) throw bad("otp_locked", "Too many wrong attempts. Request a new code.");
    throw bad("otp_invalid", "That code is not correct. Check it and try again.");
  }
  await db().from("otp_codes").update({ used_at: new Date().toISOString() }).eq("id", latest.id);
}

/* ---------------- auth flows ---------------- */
export async function checkEmail(body: Row) {
  const user = await userByEmail(needEmail(body.email));
  return { exists: user !== null, emailVerified: user?.email_verified_at != null };
}

export async function createAccount(body: Row) {
  const name = String(body.name || "").trim();
  if (name.length < 2 || name.length > 80) throw bad("validation_error", "Enter your name.");
  const email = needEmail(body.email);
  const password = needPassword(body.password);
  if (await userByEmail(email))
    throw conflict("account_exists", "An account with this email already exists. Please log in.", { redirect: "login" });
  const { data: user, error } = await db()
    .from("app_users")
    .insert({ name, email, password_hash: bcrypt.hashSync(password, 10) })
    .select("*")
    .single();
  if (error || !user) throw new ConnectError(500, "request_failed", "Account could not be created. Please try again.");
  try {
    await issueOtp(user, "verify");
  } catch (e) {
    if (e instanceof ConnectError && e.code === "email_send_failed")
      throw new ConnectError(502, "email_send_failed", "Your account was created but the verification email could not be sent. Try logging in to get a fresh code.");
    throw e;
  }
  return { status: "otp_sent", email: user.email };
}

export async function login(body: Row) {
  const email = needEmail(body.email);
  const password = String(body.password || "");
  const user = await userByEmail(email);
  if (!user) throw notFound("account_not_found", "No account exists with this email. Please create one.", { redirect: "create" });
  if (!bcrypt.compareSync(password, user.password_hash))
    throw new ConnectError(401, "invalid_credentials", "Incorrect email or password.");
  if (!user.email_verified_at) {
    let retryAfterSeconds: number | undefined;
    try {
      await issueOtp(user, "verify");
    } catch (e) {
      if (e instanceof ConnectError && e.code === "otp_cooldown")
        retryAfterSeconds = e.extra.retryAfterSeconds as number;
    }
    throw new ConnectError(403, "email_not_verified", "Please verify your email. We sent a 6-digit code to your inbox.", {
      email: user.email,
      ...(retryAfterSeconds ? { retryAfterSeconds } : {}),
    });
  }
  return { token: signToken(user), user: await authUser(user) };
}

export async function verifyEmailOtp(body: Row) {
  const email = needEmail(body.email);
  const code = needCode(body.code);
  const user = await userByEmail(email);
  if (!user) throw notFound("account_not_found", "No account exists with this email. Please create one.", { redirect: "create" });
  await verifyOtpCode(user, "verify", code);
  if (!user.email_verified_at) {
    const at = new Date().toISOString();
    await db().from("app_users").update({ email_verified_at: at }).eq("id", user.id);
    user.email_verified_at = at;
  }
  return { token: signToken(user), user: await authUser(user) };
}

function signPurposeToken(user: Row, purpose: string): string {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = b64url(JSON.stringify({ sub: user.id, email: user.email, purpose, iat: now, exp: now + 600 }));
  const sig = b64url(createHmac("sha256", jwtSecret()).update(`${header}.${payload}`).digest());
  return `${header}.${payload}.${sig}`;
}

/** Complete verify/reset from the secure link in the Supabase email. */
export async function verifyLink(body: Row) {
  const accessToken = String(body.accessToken || "");
  const purpose = body.purpose === "reset" ? "reset" : "verify";
  if (!accessToken) throw bad("validation_error", "Verification link is missing. Request a new email.");
  const { data, error } = await anon().auth.getUser(accessToken);
  const email = data?.user?.email?.toLowerCase();
  if (error || !email) throw bad("otp_invalid", "That verification link is not valid or has expired. Request a new email.");
  const user = await userByEmail(email);
  if (!user) throw notFound("account_not_found", "No account exists with this email. Please create one.", { redirect: "create" });
  const latest = await latestOtp(user.id, purpose);
  if (latest && !latest.used_at && Date.now() > new Date(latest.expires_at).getTime())
    throw bad("otp_expired", "That link has expired. Request a new email.");
  if (latest && !latest.used_at)
    await db().from("otp_codes").update({ used_at: new Date().toISOString() }).eq("id", latest.id);
  if (purpose === "reset") return { status: "reset_verified", resetToken: signPurposeToken(user, "reset"), email: user.email };
  if (!user.email_verified_at) {
    const at = new Date().toISOString();
    await db().from("app_users").update({ email_verified_at: at }).eq("id", user.id);
    user.email_verified_at = at;
  }
  return { token: signToken(user), user: await authUser(user) };
}

export async function resendOtp(body: Row) {
  const email = needEmail(body.email);
  const purpose = body.purpose === "reset" ? "reset" : "verify";
  const user = await userByEmail(email);
  if (!user) throw notFound("account_not_found", "No account exists with this email. Please create one.", { redirect: "create" });
  if (purpose === "verify" && user.email_verified_at)
    throw bad("already_verified", "This email is already verified. Please log in.");
  await issueOtp(user, purpose);
  return { status: "otp_sent" };
}

export async function forgot(body: Row) {
  const email = needEmail(body.email);
  const user = await userByEmail(email);
  if (!user) throw notFound("account_not_found", "No account exists with this email. Please create one.", { redirect: "create" });
  await issueOtp(user, "reset");
  return { status: "otp_sent", email: user.email };
}

export async function resetPassword(body: Row) {
  const email = needEmail(body.email);
  const newPassword = needPassword(body.newPassword);
  const user = await userByEmail(email);
  if (!user) throw notFound("account_not_found", "No account exists with this email. Please create one.", { redirect: "create" });
  if (body.resetToken) {
    const session = verifyToken(String(body.resetToken)) as Row | null;
    if (!session || session.sub !== user.id || session.purpose !== "reset")
      throw bad("otp_invalid", "That reset link is not valid or has expired. Request a new email.");
  } else {
    await verifyOtpCode(user, "reset", needCode(body.code));
  }
  await db().from("app_users").update({ password_hash: bcrypt.hashSync(newPassword, 10) }).eq("id", user.id);
  return { status: "password_reset" };
}

export async function me(userId: string) {
  const user = await userById(userId);
  if (!user) throw new ConnectError(401, "unauthorized", "Your session is no longer valid. Please log in again.");
  return { user: await authUser(user) };
}

export async function onboarding(userId: string, body: Row) {
  if (body.role === "admin") throw bad("role_not_allowed", "Admin is not a role you can choose. Pick developer or client.");
  if (body.role !== "developer" && body.role !== "client") throw bad("validation_error", 'Role must be "developer" or "client".');
  const displayName = String(body.displayName || "").trim();
  if (displayName.length < 2 || displayName.length > 80) throw bad("validation_error", "Enter a display name.");
  const username = String(body.username || "").trim().toLowerCase();
  if (!isValidUsername(username))
    throw bad("validation_error", "Username must be 3–24 characters: letters, numbers, dot or underscore.");
  if (await profileByUser(userId)) throw conflict("profile_exists", "Your profile is already set up.");
  if (await usernameExists(username))
    throw conflict("username_taken", "That username is already taken.", { suggestions: await suggestions(username) });
  const bio = String(body.bio || "").trim().slice(0, 280) || null;
  const { data: profile, error } = await db()
    .from("app_profiles")
    .insert({ user_id: userId, username, display_name: displayName, role: body.role, bio })
    .select("*")
    .single();
  if (error || !profile) throw new ConnectError(500, "request_failed", "Profile could not be created. Please try again.");
  const user = await userById(userId);
  return { profile: await profileCard(profile, userId), user: user ? await authUser(user) : undefined };
}

export async function usernameAvailable(raw: string) {
  const username = raw.trim().toLowerCase();
  if (!isValidUsername(username)) return { username, available: false, suggestions: [] as string[] };
  if (!(await usernameExists(username))) return { username, available: true, suggestions: [] as string[] };
  return { username, available: false, suggestions: await suggestions(username) };
}

/* ---------------- discovery / social ---------------- */
export async function feed(viewerId: string | null, role: string | null) {
  let q = db().from("app_profiles").select("*").order("created_at", { ascending: false }).limit(50);
  if (role === "developer" || role === "client") q = q.eq("role", role);
  const { data } = await q;
  return { users: await cards(data ?? [], viewerId) };
}
export async function searchUsers(viewerId: string | null, query: string, role: string | null) {
  const term = query.trim().slice(0, 60).replace(/[%_,()]/g, "");
  let q = db().from("app_profiles").select("*").limit(50);
  if (term) q = q.or(`username.ilike.%${term}%,display_name.ilike.%${term}%`);
  if (role === "developer" || role === "client") q = q.eq("role", role);
  const { data } = await q;
  return { users: await cards(data ?? [], viewerId) };
}
export async function publicProfile(viewerId: string | null, username: string) {
  const { data } = await db().from("app_profiles").select("*").eq("username", username.toLowerCase()).maybeSingle();
  if (!data) throw notFound("profile_not_found", "That profile does not exist.");
  return { profile: await profileCard(data, viewerId) };
}
export async function follow(userId: string, targetId: string, on: boolean) {
  if (userId === targetId) throw bad("validation_error", "You cannot follow yourself.");
  if (!(await profileByUser(targetId))) throw notFound("profile_not_found", "That profile does not exist.");
  if (on) await db().from("follows").upsert({ follower_id: userId, following_id: targetId });
  else await db().from("follows").delete().eq("follower_id", userId).eq("following_id", targetId);
  return { following: on };
}
export async function followingList(userId: string) {
  const { data } = await db().from("follows").select("following_id").eq("follower_id", userId);
  const ids = (data ?? []).map((r: Row) => r.following_id);
  if (!ids.length) return { users: [] };
  const { data: profiles } = await db().from("app_profiles").select("*").in("user_id", ids);
  return { users: await cards(profiles ?? [], userId) };
}
export async function save(userId: string, targetId: string, on: boolean) {
  if (userId === targetId) throw bad("validation_error", "You cannot save your own profile.");
  if (!(await profileByUser(targetId))) throw notFound("profile_not_found", "That profile does not exist.");
  if (on) await db().from("saves").upsert({ user_id: userId, target_user_id: targetId });
  else await db().from("saves").delete().eq("user_id", userId).eq("target_user_id", targetId);
  return { saved: on };
}
export async function savedList(userId: string) {
  const { data } = await db().from("saves").select("target_user_id").eq("user_id", userId);
  const ids = (data ?? []).map((r: Row) => r.target_user_id);
  if (!ids.length) return { users: [] };
  const { data: profiles } = await db().from("app_profiles").select("*").in("user_id", ids);
  return { users: await cards(profiles ?? [], userId) };
}

/* ---------------- chat (participant-only) ---------------- */
async function conversationSummary(conv: Row, viewerId: string): Promise<Row | null> {
  const client = db();
  const { data: parts } = await client.from("conversation_participants").select("user_id").eq("conversation_id", conv.id);
  const otherId = (parts ?? []).map((p: Row) => p.user_id).find((id: string) => id !== viewerId);
  if (!otherId) return null;
  const otherProfile = await profileByUser(otherId);
  if (!otherProfile) return null;
  const { data: last } = await client
    .from("messages")
    .select("*")
    .eq("conversation_id", conv.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return {
    id: conv.id,
    otherUser: await profileCard(otherProfile, viewerId),
    lastMessage: last ? { body: last.body, createdAt: last.created_at } : null,
    updatedAt: conv.updated_at,
  };
}
export async function createConversation(userId: string, body: Row) {
  const targetId = String(body.userId || "");
  if (!targetId || targetId === userId) throw bad("validation_error", "Choose someone to chat with.");
  if (!(await profileByUser(targetId))) throw notFound("profile_not_found", "That profile does not exist.");
  const client = db();
  const { data: mine } = await client.from("conversation_participants").select("conversation_id").eq("user_id", userId);
  for (const row of mine ?? []) {
    const { data: theirs } = await client
      .from("conversation_participants")
      .select("conversation_id")
      .eq("conversation_id", row.conversation_id)
      .eq("user_id", targetId)
      .maybeSingle();
    if (theirs) {
      const { data: conv } = await client.from("conversations").select("*").eq("id", row.conversation_id).single();
      return { conversation: await conversationSummary(conv, userId) };
    }
  }
  const { data: conv, error } = await client.from("conversations").insert({}).select("*").single();
  if (error || !conv) throw new ConnectError(500, "request_failed", "Conversation could not be created.");
  await client.from("conversation_participants").insert([
    { conversation_id: conv.id, user_id: userId },
    { conversation_id: conv.id, user_id: targetId },
  ]);
  return { conversation: await conversationSummary(conv, userId) };
}
export async function listConversations(userId: string) {
  const { data: mine } = await db().from("conversation_participants").select("conversation_id").eq("user_id", userId);
  const ids = (mine ?? []).map((r: Row) => r.conversation_id);
  if (!ids.length) return { conversations: [] };
  const { data: convs } = await db().from("conversations").select("*").in("id", ids).order("updated_at", { ascending: false });
  const summaries = await Promise.all((convs ?? []).map((c: Row) => conversationSummary(c, userId)));
  return { conversations: summaries.filter(Boolean) };
}
async function requireParticipant(userId: string, conversationId: string) {
  const { data } = await db()
    .from("conversation_participants")
    .select("conversation_id")
    .eq("conversation_id", conversationId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) throw new ConnectError(403, "forbidden", "You are not part of this conversation.");
}
export async function listMessages(userId: string, conversationId: string) {
  await requireParticipant(userId, conversationId);
  const { data } = await db()
    .from("messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true })
    .limit(200);
  return { messages: (data ?? []).map((m: Row) => ({ id: m.id, senderId: m.sender_id, body: m.body, createdAt: m.created_at })) };
}
export async function sendMessage(userId: string, conversationId: string, body: Row) {
  await requireParticipant(userId, conversationId);
  const text = String(body.body || "").trim();
  if (!text || text.length > 2000) throw bad("validation_error", "Message must be 1–2000 characters.");
  const client = db();
  const { data: msg, error } = await client
    .from("messages")
    .insert({ conversation_id: conversationId, sender_id: userId, body: text })
    .select("*")
    .single();
  if (error || !msg) throw new ConnectError(500, "request_failed", "Message could not be sent.");
  await client.from("conversations").update({ updated_at: new Date().toISOString() }).eq("id", conversationId);
  return { message: { id: msg.id, senderId: msg.sender_id, body: msg.body, createdAt: msg.created_at } };
}
