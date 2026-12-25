import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next"; import { skillGroups } from "@/lib/data/skills";
export const metadata:Metadata=pageMetadata({title:"Skills",description:"Skills of Rishi Singh (RAZY): React, Next.js, Node.js, TypeScript, Android/Kotlin, Supabase, UI/UX and branding — full-stack website development from Ranchi.",path:"/skills"});
export default function Skills(){ return <main className="wrap py-12"><p className="eyebrow">Skills</p>
<h1 className="display text-4xl md:text-5xl font-semibold mt-2">Tools of the trade</h1>
<p className="muted mt-4 max-w-2xl">Grouped by area. No inflated proficiency percentages — the project list shows how these get used.</p>
<div className="mt-10 space-y-0">{skillGroups.map((g,i)=><section key={g.name} className="grid md:grid-cols-[220px_1fr] gap-3 ruled-b py-6">
<h2 className="display text-xl font-semibold"><span className="accent text-sm align-top mr-2">{String(i+1).padStart(2,"0")}</span>{g.name}</h2>
<div className="flex flex-wrap gap-2">{g.skills.map(s=><span key={s} className="chip">{s}</span>)}</div></section>)}</div></main>; }
