import { getSupabaseAdmin } from "../supabase/server-client";
export interface BlogPost { slug:string; title:string; excerpt:string; body:string; publishedAt:string|null; }
export async function listBlog():Promise<{items:BlogPost[];source:"supabase"|"bundled"}>{
  const sb=getSupabaseAdmin();
  if (sb){ const {data,error}=await sb.from("blog_posts").select("slug,title,excerpt,content,published_at").eq("status","published").order("published_at",{ascending:false});
    if(!error && data) return { source:"supabase", items:data.map((r:any)=>({slug:r.slug,title:r.title,excerpt:r.excerpt||"",body:r.content||"",publishedAt:r.published_at??null})) }; }
  return { items:[], source:"bundled" }; // No real posts yet — honest empty state.
}
export async function findBlog(slug:string){ const {items,source}=await listBlog(); return { item: items.find(p=>p.slug===slug) ?? null, source }; }
