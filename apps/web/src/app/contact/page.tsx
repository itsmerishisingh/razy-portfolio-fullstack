import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next"; import Link from "next/link"; import { profile } from "@/lib/data/profile"; import ContactForm from "@/components/contact-form";
export const metadata:Metadata=pageMetadata({title:"Contact — Start a Website Project",description:"Contact Rishi Singh (RAZY), website developer in Ranchi, to start a website or app project. Websites from ₹5,999, scope and price confirmed before work starts.",path:"/contact"});
export default function Contact(){ return <main className="wrap py-12"><p className="eyebrow">Contact</p>
<h1 className="display text-4xl md:text-5xl font-semibold mt-2">Start a project</h1>
<section className="card mt-8 p-6 md:p-8 reveal"><p className="eyebrow">RAZY Connect</p><h2 className="display text-2xl md:text-3xl font-semibold mt-2">Chat in RAZY Connect</h2><p className="muted mt-2 max-w-xl leading-7">Fastest way to start: create a free account and message RAZY directly. Prefer email? The form below still works.</p><p className="mt-5"><Link href="/app" className="btn-accent">Open RAZY Connect</Link></p></section>
<div className="grid md:grid-cols-[1fr_320px] gap-10 mt-10 items-start">
<ContactForm/>
<aside className="space-y-6"><div className="card p-6"><p className="eyebrow">Email</p>
<p className="mt-2"><a className="link break-all" href={`mailto:${profile.email}`}>{profile.email}</a></p>
<p className="muted text-sm mt-3 leading-6">{profile.location} · {profile.availability}. Websites from ₹5,999 — scope and final price confirmed first.</p></div>
<div className="card p-6"><p className="eyebrow">Elsewhere</p><ul className="mt-3 space-y-2 text-sm">
{profile.socials.map(s=><li key={s.label}><a className="link" href={s.url} target="_blank" rel="noreferrer">{s.label} · {s.handle} ↗</a></li>)}</ul></div></aside>
</div></main>; }
