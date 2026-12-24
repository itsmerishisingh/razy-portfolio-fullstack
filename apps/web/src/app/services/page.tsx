import type { Metadata } from "next"; import Link from "next/link";
import { services, pricingNote } from "@/lib/data/services"; import SectionHeading from "@/components/section-heading";
export const metadata:Metadata={title:"Services & Pricing"};
export default function Services(){ return <main className="wrap py-12"><p className="eyebrow">Services</p>
<h1 className="display text-4xl md:text-5xl font-semibold mt-2">Services & pricing</h1>
<p className="muted mt-4 max-w-2xl leading-7">{pricingNote} Also available: Android apps, UI/UX design, logo design and branding — ask for a quote.</p>
<div className="grid md:grid-cols-3 gap-4 mt-10">{services.map(s=><article key={s.slug} className="card p-6 reveal flex flex-col">
<p className="eyebrow">{s.name}</p><p className="display text-4xl font-semibold mt-2">{s.priceLabel}</p>
<p className="muted text-sm leading-6 mt-3 flex-1">{s.note}</p>
<ul className="mt-4 space-y-2 text-sm">{s.includes.map(x=><li key={x}>— {x}</li>)}</ul>
<p className="mt-6"><Link href="/contact" className="btn-accent">Enquire</Link></p></article>)}</div>
<section className="mt-14"><SectionHeading index="01" eyebrow="How it works" title="Simple process"/>
<ol className="space-y-0">{[["Enquiry","Tell me what you want to build, by form or email."],["Scope & price","We confirm features, final price and timeline in writing first."],["Build","Design and development with progress updates."],["Launch & handover","Deployment, basic SEO, and how to update your site."]].map(([t,d],i)=>
<li key={t} className="grid md:grid-cols-[220px_1fr] gap-2 ruled-b py-4"><span className="font-semibold"><span className="accent mr-2">{String(i+1).padStart(2,"0")}</span>{t}</span><span className="muted">{d}</span></li>)}</ol></section>
</main>; }
