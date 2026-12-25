import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next"; import Link from "next/link";
import { pricingNote } from "@/lib/data/services"; import SectionHeading from "@/components/section-heading"; import PricingCards from "@/components/pricing-cards";
export const metadata:Metadata=pageMetadata({title:"Services & Pricing — Websites from ₹5,999",description:"Website development services by RAZY, Ranchi: single-page website ₹5,999, website with admin panel ₹12,999, full-stack SaaS ₹25,000+. Scope confirmed first, remote worldwide.",path:"/services"});
export default function Services(){ return <main className="wrap py-12"><p className="eyebrow">Services</p>
<h1 className="display text-4xl md:text-5xl font-semibold mt-2">Services & pricing</h1>
<p className="muted mt-4 max-w-2xl leading-7">{pricingNote} Also available: Android apps, UI/UX design, logo design and branding — ask for a quote.</p>
<div className="mt-10"><PricingCards/></div>
<section className="card mt-12 p-6 md:p-8 reveal"><p className="eyebrow">RAZY Connect</p><h2 className="display text-2xl md:text-3xl font-semibold mt-2">Chat before you commit.</h2><p className="muted mt-2 max-w-xl leading-7">Create a free RAZY Connect account and message RAZY directly about your website, app or branding.</p><p className="mt-5 flex flex-wrap items-center gap-3"><Link href="/app" className="btn-accent">Build with RAZY</Link><Link href="/contact" className="link text-sm">or use the contact form</Link></p></section>
<section className="mt-14"><SectionHeading index="01" eyebrow="How it works" title="Simple process"/>
<ol className="space-y-0">{[["Enquiry","Tell me what you want to build, by form or email."],["Scope & price","We confirm features, final price and timeline in writing first."],["Build","Design and development with progress updates."],["Launch & handover","Deployment, basic SEO, and how to update your site."]].map(([t,d],i)=>
<li key={t} className="grid md:grid-cols-[220px_1fr] gap-2 ruled-b py-4"><span className="font-semibold"><span className="accent mr-2">{String(i+1).padStart(2,"0")}</span>{t}</span><span className="muted">{d}</span></li>)}</ol></section>
</main>; }
