import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next"; import { profile } from "@/lib/data/profile";
import { skillGroups } from "@/lib/data/skills"; import { featuredProjects } from "@/lib/data/projects";
export const metadata:Metadata=pageMetadata({title:"Resume — Rishi Singh",description:"Resume of Rishi Singh, Full Stack Developer and Product & Brand Designer from Ranchi, Jharkhand — skills, projects and experience, PDF download.",path:"/resume"});
export default function Resume(){ return <main className="wrap py-12 max-w-3xl"><p className="eyebrow">Resume</p>
<h1 className="display text-4xl md:text-5xl font-semibold mt-2">{profile.name}</h1>
<p className="muted mt-3">{profile.role} · {profile.location} · {profile.availability}</p>
<p className="mt-6 flex flex-wrap gap-3"><a href="/rishi-singh-resume.pdf" download className="btn-accent">Download resume (PDF)</a>
<a href={`mailto:${profile.email}`} className="btn-outline">{profile.email}</a></p>
<section className="mt-12"><h2 className="display text-2xl font-semibold ruled-b pb-3">Experience</h2>
{profile.experience.map(e=><div key={e.title} className="py-4"><p className="eyebrow">{e.period}</p>
<p className="font-semibold mt-1">{e.title}</p><p className="muted mt-1 leading-7">{e.detail}</p></div>)}</section>
<section className="mt-8"><h2 className="display text-2xl font-semibold ruled-b pb-3">Education</h2>
{profile.education.map(e=><div key={e.title} className="py-4"><p className="eyebrow">{e.period}</p>
<p className="font-semibold mt-1">{e.title}</p><p className="muted mt-1">{e.detail}</p></div>)}</section>
<section className="mt-8"><h2 className="display text-2xl font-semibold ruled-b pb-3">Skills</h2>
<div className="py-4 space-y-3">{skillGroups.map(g=><p key={g.name} className="text-sm leading-6"><strong>{g.name}:</strong> <span className="muted">{g.skills.join(", ")}</span></p>)}</div></section>
<section className="mt-8"><h2 className="display text-2xl font-semibold ruled-b pb-3">Featured projects</h2>
<ul className="py-4 space-y-2">{featuredProjects.map(p=><li key={p.slug} className="text-sm"><strong>{p.title}</strong> <span className="muted">— {p.description}</span></li>)}</ul></section>
</main>; }
