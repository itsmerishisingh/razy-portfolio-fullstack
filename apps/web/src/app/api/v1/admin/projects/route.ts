import { ok, fail } from "@/server/http/responses"; import { requireAdmin } from "@/server/middleware/auth"; import { adminService } from "@/server/services/admin-service";
export async function POST(req:Request){ const a=await requireAdmin(req); if("error" in a) return fail(a.error,a.status);
  const r=await adminService.createProject(await req.json().catch(()=>null));
  if("error" in r && r.error) return fail(r.error,r.status); return ok(r.data,r.status); }
