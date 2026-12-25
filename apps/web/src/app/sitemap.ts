import type { MetadataRoute } from "next";
import { projects } from "@/lib/data/projects";
import { listBlog } from "@/server/repositories/blog";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl;
  const main: Array<[string, number, MetadataRoute.Sitemap[number]["changeFrequency"]]> = [
    ["/", 1, "weekly"],
    ["/services", 0.9, "monthly"],
    ["/projects", 0.9, "weekly"],
    ["/about", 0.8, "monthly"],
    ["/portfolio", 0.8, "monthly"],
    ["/contact", 0.8, "monthly"],
    ["/app", 0.8, "weekly"],
    ["/skills", 0.7, "monthly"],
    ["/resume", 0.7, "monthly"],
    ["/faq", 0.7, "monthly"],
    ["/blog", 0.6, "weekly"],
    ["/experience", 0.6, "monthly"],
    ["/education", 0.5, "yearly"],
    ["/achievements", 0.5, "monthly"],
    ["/certifications", 0.5, "monthly"],
  ];
  const legal = ["/privacy", "/terms", "/cookies", "/disclaimer", "/copyright", "/acceptable-use", "/data-deletion", "/open-source-licenses", "/third-party-licenses", "/software-license", "/accessibility"];
  const { items: posts } = await listBlog().catch(() => ({ items: [] as Awaited<ReturnType<typeof listBlog>>["items"] }));
  return [
    ...main.map(([p, priority, changeFrequency]) => ({ url: `${base}${p === "/" ? "/" : p}`, priority, changeFrequency })),
    ...legal.map((p) => ({ url: `${base}${p}`, priority: 0.3, changeFrequency: "yearly" as const })),
    ...projects.map((p) => ({ url: `${base}/projects/${p.slug}`, priority: 0.6, changeFrequency: "monthly" as const })),
    ...posts.map((p) => ({
      url: `${base}/blog/${p.slug}`,
      priority: 0.6,
      changeFrequency: "monthly" as const,
      ...(p.publishedAt ? { lastModified: new Date(p.publishedAt) } : {}),
    })),
  ];
}
