import { ok, fail } from "@/server/http/responses"; import { requireAdmin } from "@/server/middleware/auth"; import { adminService } from "@/server/services/admin-service";
export async function GET(req:Request){ const a=await requireAdmin(req); if("error" in a) return fail(a.error,a.status); return ok(await adminService.stats()); }
