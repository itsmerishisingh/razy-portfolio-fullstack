import { projects as bundled, getProject, type Project } from "@/lib/data/projects";
import { getSupabaseAdmin } from "../supabase/server-client";
export async function listProjects():Promise<{items:Project[];source:"supabase"|"bundled"}>{
  const sb=getSupabaseAdmin();
  if (sb){ const {data,error}=await sb.from("projects").select("slug,title,category,description,live_url,featured").order("created_at",{ascending:true});
    if(!error && data && data.length) return { source:"supabase", items:data.map((r:any)=>({slug:r.slug,title:r.title,category:r.category,description:r.description,liveUrl:r.live_url??null,featured:Boolean(r.featured)})) }; }
  return { items:bundled, source:"bundled" };
}
export async function findProject(slug:string){ const {items,source}=await listProjects(); return { item: items.find(p=>p.slug===slug) ?? getProject(slug) ?? null, source }; }
