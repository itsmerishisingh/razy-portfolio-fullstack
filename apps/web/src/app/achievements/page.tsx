import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next"; import { profile } from "@/lib/data/profile";
export const metadata:Metadata=pageMetadata({title:"Achievements",description:"Milestones of Rishi Singh (RAZY) — live production websites, daily GitHub projects with releases, and 17+ projects built across web, apps and games.",path:"/achievements"});
export default function Achievements(){ return <main className="wrap py-12 max-w-3xl"><p className="eyebrow">Achievements</p>
<h1 className="display text-4xl md:text-5xl font-semibold mt-2">Milestones, honestly</h1>
<p className="muted mt-4 leading-7">No awards or certifications are recorded yet, so none are claimed here. What exists is shipped work:</p>
<ul className="mt-8">{profile.milestones.map((m,i)=><li key={m} className="grid grid-cols-[3rem_1fr] gap-2 ruled-b py-5">
<span className="accent font-semibold">{String(i+1).padStart(2,"0")}</span><span className="leading-7">{m}</span></li>)}</ul></main>; }
