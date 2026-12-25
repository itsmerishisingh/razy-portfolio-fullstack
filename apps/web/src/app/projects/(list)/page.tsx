import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next"; import { projects } from "@/lib/data/projects";
import ProjectCard from "@/components/project-card";
import JsonLd from "@/components/json-ld"; import Breadcrumbs from "@/components/breadcrumbs";
import { breadcrumbSchema, personId } from "@/lib/schema"; import { siteUrl } from "@/lib/seo";
export const metadata:Metadata=pageMetadata({title:"Projects",description:"All projects by Rishi Singh (RAZY) — client websites, web apps, Android apps, games and tools built from Ranchi, India for remote clients.",path:"/projects"});
export default function Projects(){ const cats=[...new Set(projects.map(p=>p.category))];
  const crumbs=[{name:"Home",path:"/"},{name:"Projects",path:"/projects"}];
  return <main className="wrap py-12">
  <JsonLd data={[{"@context":"https://schema.org","@type":"ItemList","@id":`${siteUrl}/projects#list`,name:"Projects by Rishi Singh (RAZY)",numberOfItems:projects.length,author:{"@id":personId},itemListElement:projects.map((p,i)=>({"@type":"ListItem",position:i+1,name:p.title,url:`${siteUrl}/projects/${p.slug}`}))},breadcrumbSchema(crumbs)]}/>
  <Breadcrumbs items={crumbs}/><p className="eyebrow">Projects</p>
  <h1 className="display text-4xl md:text-5xl font-semibold mt-2">All projects</h1>
  <p className="muted mt-4">{projects.length} projects · {cats.join(" · ")}</p>
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">{projects.map((p,i)=><ProjectCard key={p.slug} project={p} index={i}/>)}</div></main>; }
