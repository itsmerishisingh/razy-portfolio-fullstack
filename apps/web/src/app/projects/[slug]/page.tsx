import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next"; import Link from "next/link"; import { notFound } from "next/navigation";
import { projects, getProject } from "@/lib/data/projects"; import ProjectCard from "@/components/project-card";
import JsonLd from "@/components/json-ld"; import Breadcrumbs from "@/components/breadcrumbs";
import { breadcrumbSchema, personId } from "@/lib/schema"; import { siteUrl } from "@/lib/seo";
export function generateStaticParams(){ return projects.map(p=>({slug:p.slug})); }
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
  const {slug}=await params; const p=getProject(slug);
  return p?pageMetadata({title:p.title,description:p.description,path:`/projects/${p.slug}`}):{title:"Project not found",robots:{index:false,follow:false}};
}
export default async function ProjectDetail({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params; const p=getProject(slug); if(!p) notFound();
  const related=projects.filter(x=>x.category===p.category&&x.slug!==p.slug).slice(0,3);
  const crumbs=[{name:"Home",path:"/"},{name:"Projects",path:"/projects"},{name:p.title,path:`/projects/${p.slug}`}];
  return <main className="wrap py-12 max-w-4xl">
  <JsonLd data={[{"@context":"https://schema.org","@type":"CreativeWork","@id":`${siteUrl}/projects/${p.slug}#work`,name:p.title,description:p.description,genre:p.category,url:`${siteUrl}/projects/${p.slug}`,author:{"@id":personId},creator:{"@id":personId},inLanguage:"en-IN",...(p.liveUrl?{sameAs:[p.liveUrl]}:{})},breadcrumbSchema(crumbs)]}/>
  <Breadcrumbs items={crumbs}/><p className="eyebrow">{p.category}{p.featured?" · Featured":""}</p>
  <h1 className="display text-4xl md:text-5xl font-semibold mt-2">{p.title}</h1>
  <p className="speakable text-lg leading-8 mt-6">{p.description}</p>
  <div className="card p-6 mt-8 grid sm:grid-cols-2 gap-4 text-sm">
    <div><p className="eyebrow">Category</p><p className="mt-1">{p.category}</p></div>
    <div><p className="eyebrow">Live link</p><p className="mt-1">{p.liveUrl?<a className="link" href={p.liveUrl} target="_blank" rel="noreferrer">{p.liveUrl} ↗</a>:"No public link for this project."}</p></div>
  </div>
  <p className="mt-8 flex flex-wrap gap-3"><Link href="/projects" className="btn-outline">← All projects</Link><Link href="/contact" className="btn-accent">Build something similar</Link></p>
  {related.length?<section className="mt-14"><h2 className="display text-2xl font-semibold mb-5">Related {p.category} work</h2>
    <div className="grid sm:grid-cols-3 gap-4">{related.map(r=><ProjectCard key={r.slug} project={r}/>)}</div></section>:null}
  </main>; }
