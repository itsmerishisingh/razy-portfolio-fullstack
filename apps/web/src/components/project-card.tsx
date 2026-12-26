import Link from "next/link"; import type { Project } from "@/lib/data/projects";
export default function ProjectCard({project,index}:{project:Project;index?:number}){
  return <article className="card project-card reveal p-5 flex flex-col gap-3">
    <div className="flex items-baseline justify-between gap-3"><p className="eyebrow">{project.category}</p>{index!==undefined?<span className="muted text-xs">{String(index+1).padStart(2,"0")}</span>:null}</div>
    <h3 className="display text-xl font-semibold"><Link href={`/projects/${project.slug}`} className="navlink">{project.title}</Link></h3>
    <p className="muted text-sm flex-1">{project.description}</p>
    <div className="flex gap-4 text-sm">{project.liveUrl?<a className="link" href={project.liveUrl} target="_blank" rel="noreferrer">Live site <span className="card-arrow" aria-hidden="true">↗</span></a>:<span className="muted">No public link</span>}
    <Link className="link" href={`/projects/${project.slug}`}>Details</Link></div>
  </article>;
}
