import { ok, fail } from "@/server/http/responses"; import { findBlog } from "@/server/repositories/blog";
export async function GET(_req:Request,{params}:{params:Promise<{slug:string}>}){ const {slug}=await params; const {item,source}=await findBlog(slug); if(!item) return fail("Blog post not found",404); return ok({item,source}); }
