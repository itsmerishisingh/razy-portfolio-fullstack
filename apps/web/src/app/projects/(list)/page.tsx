import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next"; import { projects } from "@/lib/data/projects";
import ProjectCard from "@/components/project-card";
export const metadata:Metadata=pageMetadata({title:"Projects",description:"All projects by Rishi Singh (RAZY) — client websites, web apps, Android apps, games and tools built from Ranchi, India for remote clients.",path:"/projects"});
export default function Projects(){ const cats=[...new Set(projects.map(p=>p.category))];
  return <main className="wrap py-12"><p className="eyebrow">Projects</p>
  <h1 className="display text-4xl md:text-5xl font-semibold mt-2">All projects</h1>
  <p className="muted mt-4">{projects.length} projects · {cats.join(" · ")}</p>
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">{projects.map((p,i)=><ProjectCard key={p.slug} project={p} index={i}/>)}</div></main>; }
