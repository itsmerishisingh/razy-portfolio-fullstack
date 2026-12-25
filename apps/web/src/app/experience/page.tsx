import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next"; import { profile } from "@/lib/data/profile";
export const metadata:Metadata=pageMetadata({title:"Experience",description:"Experience of Rishi Singh — founder and Full Stack Developer at RAZY (RISHII STUDIOS), Ranchi, building websites and apps for clients since 2025.",path:"/experience"});
export default function Experience(){ return <main className="wrap py-12 max-w-3xl"><p className="eyebrow">Experience</p>
<h1 className="display text-4xl md:text-5xl font-semibold mt-2">Experience</h1>
<div className="mt-10">{profile.experience.map(e=><article key={e.title} className="ruled-b py-6">
<p className="eyebrow">{e.period}</p><h2 className="display text-2xl font-semibold mt-2">{e.title}</h2>
<p className="muted leading-7 mt-3">{e.detail}</p></article>)}</div>
<p className="muted mt-8 leading-7">Work includes client websites, brand sites, Android apps, chatbots, games and dashboards — see the full project list for evidence, not adjectives.</p></main>; }
