import { ok, fail } from "@/server/http/responses"; import { requireAdmin } from "@/server/middleware/auth"; import { adminService } from "@/server/services/admin-service"; import { messagePatchSchema } from "@/server/validation/schemas";
export async function GET(req:Request){ const a=await requireAdmin(req); if("error" in a) return fail(a.error,a.status); return ok({items:await adminService.messages()}); }
export async function PATCH(req:Request){ const a=await requireAdmin(req); if("error" in a) return fail(a.error,a.status);
  const parsed=messagePatchSchema.safeParse(await req.json().catch(()=>null));
  if(!parsed.success) return fail(parsed.error.issues.map(i=>i.message).join("; "),400);
  return ok(await adminService.setMessageStatus(parsed.data.id,parsed.data.status)); }
