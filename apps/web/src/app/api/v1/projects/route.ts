import { ok } from "@/server/http/responses"; import { listProjects } from "@/server/repositories/projects";
export async function GET(){ const {items,source}=await listProjects(); return ok({items,source}); }
