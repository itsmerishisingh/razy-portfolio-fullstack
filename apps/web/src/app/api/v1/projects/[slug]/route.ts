import { ok, fail } from "@/server/http/responses"; import { findProject } from "@/server/repositories/projects";
export async function GET(_req:Request,{params}:{params:Promise<{slug:string}>}){ const {slug}=await params; const {item,source}=await findProject(slug); if(!item) return fail("Project not found",404); return ok({item,source}); }
