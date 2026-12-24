export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  adminEmails: (process.env.ADMIN_EMAILS || "").split(",").map(s=>s.trim().toLowerCase()).filter(Boolean),
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://www.razy.dpdns.org",
};
export const supabaseConfigured = () => Boolean(env.supabaseUrl && env.serviceRoleKey);
export const supabasePublicConfigured = () => Boolean(env.supabaseUrl && env.supabaseAnonKey);
