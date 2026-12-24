import Link from "next/link"; import Image from "next/image";
import { profile } from "@/lib/data/profile"; import { featuredProjects } from "@/lib/data/projects";
import { services, pricingNote } from "@/lib/data/services"; import { skillGroups } from "@/lib/data/skills";
import ProjectCard from "@/components/project-card"; import SectionHeading from "@/components/section-heading";
export default function Home(){ return <main>
  <section className="wrap pt-14 pb-16 grid md:grid-cols-[1fr_280px] gap-10 items-start">
    <div className="reveal"><p className="eyebrow">Ranchi, India — Remote worldwide</p>
    <h1 className="display text-5xl md:text-6xl font-semibold leading-[1.05] mt-4">Websites & apps,<br/>built properly<span className="accent">.</span></h1>
    <p className="muted text-lg leading-8 mt-6 max-w-xl">I am {profile.name}, founder of <strong>RAZY</strong> ({profile.studio}) — {profile.role}. {profile.summary}</p>
    <div className="flex flex-wrap items-center gap-3 mt-8"><Link href="/app" className="btn-accent">Build with RAZY</Link><Link href="/projects" className="btn-outline">See projects</Link><Link href="/contact" className="link text-sm">or use the contact form</Link></div>
    <p className="muted text-sm mt-6">Websites from ₹5,999 · With admin panel ₹12,999 · Full-stack SaaS ₹25,000+</p></div>
    <figure className="card p-3 reveal"><Image src="/rishi.jpg" alt="Portrait of Rishi Singh" width={150} height={150} className="w-full" priority/>
    <figcaption className="text-sm muted mt-3 px-1 pb-1">{profile.name} — {profile.brand}, since 2025</figcaption></figure>
  </section>
  <section className="wrap py-10"><SectionHeading index="01" eyebrow="Selected work" title="Featured projects"/>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{featuredProjects.map((p,i)=><ProjectCard key={p.slug} project={p} index={i}/>)}</div>
    <p className="mt-6"><Link className="link" href="/projects">All projects →</Link></p></section>
  <section className="wrap py-10"><SectionHeading index="02" eyebrow="Services & pricing" title="Clear prices, scope first">{pricingNote}</SectionHeading>
    <div className="grid md:grid-cols-3 gap-4">{services.map(s=><article key={s.slug} className="card p-6 reveal">
      <p className="eyebrow">{s.name}</p><p className="display text-4xl font-semibold mt-2">{s.priceLabel}</p>
      <p className="muted text-sm leading-6 mt-3">{s.note}</p>
      <ul className="mt-4 space-y-2 text-sm">{s.includes.map(x=><li key={x}>— {x}</li>)}</ul></article>)}</div></section>
  <section className="wrap py-10"><SectionHeading index="03" eyebrow="Skills" title="What I work with"/>
    <div className="space-y-5">{skillGroups.map(g=><div key={g.name} className="grid md:grid-cols-[180px_1fr] gap-3 ruled-b pb-5">
      <h3 className="font-semibold">{g.name}</h3><div className="flex flex-wrap gap-2">{g.skills.map(s=><span key={s} className="chip">{s}</span>)}</div></div>)}</div></section>
  <section className="wrap py-10"><div className="card p-8 md:p-10 reveal"><p className="eyebrow">Next step</p>
    <h2 className="display text-3xl md:text-4xl font-semibold mt-2">Tell me what you want to build.</h2>
    <p className="muted mt-3">Email <a className="link" href={`mailto:${profile.email}`}>{profile.email}</a> or use the contact form. Scope and price are confirmed before work starts.</p>
    <p className="mt-6 flex flex-wrap items-center gap-3"><Link href="/app" className="btn-accent">Chat in RAZY Connect</Link><Link href="/contact" className="link text-sm">or use the contact form</Link></p></div></section>
</main>; }
