import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next"; import { profile } from "@/lib/data/profile";
export const metadata:Metadata=pageMetadata({title:"Education",description:"Education of Rishi Singh (RAZY), Ranchi — Class 12 Arts (JAC) appearing, exam 2027; Class 10 (JAC) completed 2025.",path:"/education"});
export default function Education(){ return <main className="wrap py-12 max-w-3xl"><p className="eyebrow">Education</p>
<h1 className="display text-4xl md:text-5xl font-semibold mt-2">Education</h1>
<div className="mt-10">{profile.education.map(e=><article key={e.title} className="ruled-b py-6">
<p className="eyebrow">{e.period}</p><h2 className="display text-2xl font-semibold mt-2">{e.title}</h2>
<p className="muted leading-7 mt-3">{e.detail}</p></article>)}</div>
<p className="muted mt-8 leading-7">Alongside school, I learn by building: daily GitHub projects, client work, and a current focus on AI app development.</p></main>; }
