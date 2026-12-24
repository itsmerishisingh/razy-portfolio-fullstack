import type { MetadataRoute } from "next"; import { projects } from "@/lib/data/projects";
export default function sitemap():MetadataRoute.Sitemap{
  const base=process.env.NEXT_PUBLIC_SITE_URL||"https://www.razy.dpdns.org";
  const pages=["","/about","/portfolio","/projects","/skills","/services","/experience","/education","/achievements","/certifications","/resume","/contact","/blog","/faq","/privacy","/terms","/cookies","/disclaimer","/copyright","/acceptable-use","/data-deletion","/open-source-licenses","/third-party-licenses","/software-license","/accessibility"];
  return [...pages.map(p=>({url:`${base}${p||"/"}`})),...projects.map(p=>({url:`${base}/projects/${p.slug}`}))];
}
