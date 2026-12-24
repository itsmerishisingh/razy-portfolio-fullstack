import { NextResponse } from "next/server";
import {
  ConnectError,
  checkEmail,
  createAccount,
  createConversation,
  feed,
  follow,
  followingList,
  forgot,
  listConversations,
  listMessages,
  login,
  me,
  onboarding,
  publicProfile,
  resendOtp,
  resetPassword,
  save,
  savedList,
  searchUsers,
  sendMessage,
  usernameAvailable,
  verifyEmailOtp,
  verifyLink,
  verifyToken,
} from "@/server/connect/service";
import { clientIp, rateLimit } from "@/server/middleware/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function ok(data: unknown, status = 200) {
  return NextResponse.json({ ok: true, data, error: null }, { status });
}
function fail(e: unknown) {
  if (e instanceof ConnectError) {
    return NextResponse.json(
      { ok: false, data: null, error: { code: e.code, message: e.message, ...e.extra } },
      { status: e.status },
    );
  }
  return NextResponse.json(
    { ok: false, data: null, error: { code: "request_failed", message: "Something went wrong. Please try again." } },
    { status: 500 },
  );
}

async function handle(req: Request, segments: string[]) {
  const path = segments.join("/");
  const method = req.method;
  const url = new URL(req.url);
  const ip = clientIp(req);

  // Rate limits: auth endpoints tighter than reads.
  const isAuth = path.startsWith("auth/");
  const limit = rateLimit(`connect:${ip}:${isAuth ? "auth" : "read"}`, isAuth ? 30 : 240, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        data: null,
        error: {
          code: "rate_limited",
          message: "Too many requests. Please wait a bit and try again.",
          retryAfterSeconds: Math.ceil(limit.retryAfterMs / 1000),
        },
      },
      { status: 429 },
    );
  }

  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  const session = token ? verifyToken(token) : null;
  const requireAuth = () => {
    if (!session) throw new ConnectError(401, "unauthorized", "Please log in to continue.");
    return session.sub;
  };

  let body: Record<string, unknown> = {};
  if (method === "POST") {
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      body = {};
    }
  }

  try {
    if (method === "POST" && path === "auth/check-email") return ok(await checkEmail(body));
    if (method === "POST" && path === "auth/create") return ok(await createAccount(body), 201);
    if (method === "POST" && path === "auth/login") return ok(await login(body));
    if (method === "POST" && path === "auth/verify-otp") return ok(await verifyEmailOtp(body));
    if (method === "POST" && path === "auth/verify-link") return ok(await verifyLink(body));
    if (method === "POST" && path === "auth/resend-otp") return ok(await resendOtp(body));
    if (method === "POST" && path === "auth/forgot") return ok(await forgot(body));
    if (method === "POST" && path === "auth/reset-password") return ok(await resetPassword(body));
    if (method === "POST" && path === "auth/onboarding") return ok(await onboarding(requireAuth(), body));
    if (method === "GET" && path === "auth/me") return ok(await me(requireAuth()));

    if (method === "GET" && path === "feed") return ok(await feed(session?.sub ?? null, url.searchParams.get("role")));
    if (method === "GET" && path === "users/search")
      return ok(await searchUsers(session?.sub ?? null, url.searchParams.get("q") || "", url.searchParams.get("role")));
    if (method === "GET" && path === "users/username-available")
      return ok(await usernameAvailable(url.searchParams.get("u") || ""));
    if (method === "GET" && segments[0] === "users" && segments.length === 2)
      return ok(await publicProfile(session?.sub ?? null, decodeURIComponent(segments[1])));

    if (method === "POST" && segments[0] === "follows" && segments.length === 2)
      return ok(await follow(requireAuth(), decodeURIComponent(segments[1]), true));
    if (method === "DELETE" && segments[0] === "follows" && segments.length === 2)
      return ok(await follow(requireAuth(), decodeURIComponent(segments[1]), false));
    if (method === "GET" && path === "following") return ok(await followingList(requireAuth()));

    if (method === "POST" && path === "saves") return ok(await save(requireAuth(), String(body.targetUserId || ""), true));
    if (method === "DELETE" && segments[0] === "saves" && segments.length === 2)
      return ok(await save(requireAuth(), decodeURIComponent(segments[1]), false));
    if (method === "GET" && path === "saved") return ok(await savedList(requireAuth()));

    if (method === "POST" && path === "conversations") return ok(await createConversation(requireAuth(), body), 201);
    if (method === "GET" && path === "conversations") return ok(await listConversations(requireAuth()));
    if (segments[0] === "conversations" && segments.length === 3 && segments[2] === "messages") {
      const conversationId = decodeURIComponent(segments[1]);
      if (method === "GET") return ok(await listMessages(requireAuth(), conversationId));
      if (method === "POST") return ok(await sendMessage(requireAuth(), conversationId, body), 201);
    }

    return NextResponse.json(
      { ok: false, data: null, error: { code: "not_found", message: "Not found." } },
      { status: 404 },
    );
  } catch (e) {
    return fail(e);
  }
}

type Ctx = { params: Promise<{ path: string[] }> };
export async function GET(req: Request, ctx: Ctx) {
  return handle(req, (await ctx.params).path ?? []);
}
export async function POST(req: Request, ctx: Ctx) {
  return handle(req, (await ctx.params).path ?? []);
}
export async function DELETE(req: Request, ctx: Ctx) {
  return handle(req, (await ctx.params).path ?? []);
}
