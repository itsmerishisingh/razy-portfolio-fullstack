import { ok, fail } from "@/server/http/responses"; import { requireAdmin } from "@/server/middleware/auth";
import { adminOverview, adminMutate } from "@/server/services/admin-live";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const a = await requireAdmin(req); if ("error" in a) return fail(a.error, a.status);
  const data = await adminOverview(); if (!data) return fail("Supabase is not configured.", 503);
  return ok(data);
}
export async function POST(req: Request) {
  const a = await requireAdmin(req); if ("error" in a) return fail(a.error, a.status);
  const body = await req.json().catch(() => null);
  if (!body?.entity || !body?.op) return fail("entity and op required", 400);
  const r = await adminMutate(String(body.entity), String(body.op), body.id ? String(body.id) : null, body.data || {});
  return "error" in r && r.error ? fail(r.error, r.status) : ok((r as any).data, r.status);
}
