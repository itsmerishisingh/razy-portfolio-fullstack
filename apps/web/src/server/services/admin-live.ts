import { getSupabaseAdmin } from "../supabase/server-client";

/** Whitelisted admin CRUD over real Supabase tables. Service-role only, behind requireAdmin. */
export const ADMIN_ENTITIES: Record<string, { table: string; fields: string[]; order: string; ascending?: boolean }> = {
  projects: { table: "projects", fields: ["slug", "title", "category", "description", "live_url", "repo_url", "featured", "status", "sort_order"], order: "sort_order", ascending: true },
  services: { table: "services", fields: ["slug", "title", "description", "price_label", "is_active", "sort_order"], order: "sort_order", ascending: true },
  blog: { table: "blog_posts", fields: ["slug", "title", "excerpt", "content", "status"], order: "created_at" },
  skills: { table: "skills", fields: ["category", "name", "sort_order"], order: "sort_order", ascending: true },
  leads: { table: "contact_messages", fields: ["status"], order: "created_at" },
  users: { table: "app_users", fields: ["name", "is_admin"], order: "created_at" },
  chat: { table: "messages", fields: ["body"], order: "created_at" },
};

function pick(entity: string, body: any) {
  const cfg = ADMIN_ENTITIES[entity]; const out: Record<string, unknown> = {};
  for (const f of cfg.fields) if (body && f in body) out[f] = body[f] === "" ? null : body[f];
  if (entity === "blog" && out.status === "published") out.published_at = new Date().toISOString();
  return out;
}

export async function adminOverview() {
  const sb = getSupabaseAdmin(); if (!sb) return null;
  const q = async (t: string, order = "created_at", asc = false, limit = 200) =>
    (await sb.from(t).select("*").order(order, { ascending: asc }).limit(limit)).data || [];
  const [projects, services, blog, skills, leads, users, profiles, chat] = await Promise.all([
    q("projects", "sort_order", true), q("services", "sort_order", true), q("blog_posts"),
    q("skills", "sort_order", true), q("contact_messages"), q("app_users"),
    q("app_profiles"), q("messages", "created_at", false, 100),
  ]);
  const prof = new Map(profiles.map((p: any) => [p.user_id, p]));
  const uname = new Map(users.map((u: any) => [u.id, prof.get(u.id)?.username || u.name]));
  return {
    counts: { projects: projects.length, services: services.length, blog: blog.length, skills: skills.length, leads: leads.length, newLeads: leads.filter((l: any) => l.status === "new").length, users: users.length, chat: chat.length },
    projects, services, blog, skills, leads,
    users: users.map((u: any) => ({ id: u.id, name: u.name, email: u.email, is_admin: u.is_admin, email_verified_at: u.email_verified_at, created_at: u.created_at, username: prof.get(u.id)?.username || null, role: prof.get(u.id)?.role || null })),
    chat: chat.map((m: any) => ({ ...m, sender: uname.get(m.sender_id) || "user" })),
    serverTime: new Date().toISOString(),
  };
}

export async function adminMutate(entity: string, op: string, id: string | null, body: any) {
  const cfg = ADMIN_ENTITIES[entity]; const sb = getSupabaseAdmin();
  if (!cfg) return { status: 400, error: "Unknown entity" };
  if (!sb) return { status: 503, error: "Supabase is not configured." };
  if (op === "create") {
    if (entity === "leads" || entity === "users" || entity === "chat") return { status: 400, error: "Create not allowed here" };
    const { data, error } = await sb.from(cfg.table).insert(pick(entity, body)).select("*").single();
    return error ? { status: 400, error: error.message } : { status: 201, data };
  }
  if (!id) return { status: 400, error: "Missing id" };
  if (op === "update") {
    const { data, error } = await sb.from(cfg.table).update(pick(entity, body)).eq("id", id).select("*").single();
    return error ? { status: 400, error: error.message } : { status: 200, data };
  }
  if (op === "delete") {
    const { error } = await sb.from(cfg.table).delete().eq("id", id);
    return error ? { status: 400, error: error.message } : { status: 200, data: { deleted: id } };
  }
  return { status: 400, error: "Unknown operation" };
}
