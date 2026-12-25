import { ok } from "@/server/http/responses"; import { getSupabaseAdmin } from "@/server/supabase/server-client";
import { services as bundled } from "@/lib/data/services";
export const dynamic = "force-dynamic";
export async function GET() {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb.from("services").select("slug,title,description,price_label").eq("is_active", true).order("sort_order", { ascending: true });
    if (!error && data && data.length) {
      const items = data.map((r: any) => {
        const base = bundled.find((b) => b.slug === r.slug);
        const price = Number(String(r.price_label || "").replace(/[^0-9]/g, "")) || base?.price || 0;
        return { slug: r.slug, name: r.title, price, priceLabel: r.price_label || base?.priceLabel || "", note: r.description || base?.note || "", includes: base?.includes || [] };
      });
      return ok({ items, source: "supabase" });
    }
  }
  return ok({ items: bundled, source: "bundled" });
}
