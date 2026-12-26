import Link from "next/link";
import { profile } from "@/lib/data/profile"; import { featuredProjects } from "@/lib/data/projects";
import { pricingNote } from "@/lib/data/services"; import { skillGroups } from "@/lib/data/skills";
import ProjectCard from "@/components/project-card"; import PricingCards from "@/components/pricing-cards"; import SectionHeading from "@/components/section-heading";
import JsonLd from "@/components/json-ld"; import FaqAccordion from "@/components/faq-accordion";
import { faqSchema, webPageSchema } from "@/lib/schema"; import { faqs } from "@/lib/data/faq";
const homeFaqs = faqs.slice(0, 3);
export default function Home(){ return <main>
  <JsonLd data={[webPageSchema({name:"RAZY — Rishi Singh | Website Developer in Ranchi",description:"Rishi Singh (RAZY) — website developer in Ranchi, Jharkhand. Full Stack Developer & Product/Brand Designer building websites, web apps and Android apps. Websites from ₹5,999, remote worldwide.",path:"/"}), faqSchema(homeFaqs)]}/>
  <link rel="preload" as="image" href="/razy-hero.svg?v=3" fetchPriority="high"/>
  <section className="wrap pt-14 pb-16 grid md:grid-cols-[1fr_280px] gap-10 items-start">
    <div className="hero-stagger"><p className="eyebrow">Ranchi, India — Remote worldwide</p>
    <h1 className="display text-5xl md:text-6xl font-semibold leading-[1.05] mt-4">Websites & apps,<br/>built properly<span className="accent">.</span></h1>
    <p className="speakable muted text-lg leading-8 mt-6 max-w-xl">I am {profile.name}, founder of <strong>RAZY</strong> ({profile.studio}) — {profile.role}. {profile.summary}</p>
    <div className="flex flex-wrap items-center gap-3 mt-8"><Link href="/app" className="btn-accent">Build with RAZY</Link><Link href="/projects" className="btn-outline">See projects</Link><Link href="/contact" className="link text-sm">or use the contact form</Link></div>
    <p className="muted text-sm mt-6"><Link className="link" href="/services">Websites from ₹5,999 · With admin panel ₹12,999 · Full-stack SaaS ₹25,000+</Link></p></div>
    <figure className="hero-figure max-w-[320px] w-full mx-auto md:mx-0">
    <div className="hero-frame overflow-hidden rounded-t-[999px] rounded-b-[3px] border border-[var(--ink)] bg-[linear-gradient(160deg,#123a9e,#050d33_70%)] shadow-[8px_8px_0_0_var(--accent)]">
    {/* eslint-disable-next-line @next/next/no-img-element */}<img src="/razy-hero.svg?v=3" alt="Blue anime-style character artwork with crown symbol representing RAZY, the brand of Rishi Singh" width={640} height={800} loading="eager" decoding="async" className="hero-img w-full aspect-[4/5] object-cover object-top" fetchPriority="high"/></div>
    <figcaption className="text-sm muted mt-4 px-1 flex items-center gap-2"><span className="pulse-dot inline-block w-2 h-2 rounded-full bg-[var(--accent)]" aria-hidden="true"/>{profile.name} — {profile.brand}, since 2025</figcaption></figure>
  </section>
  <div className="marquee" aria-hidden="true"><div className="marquee-track">
    {[0,1].map(copy=><div key={copy} className="marquee-item display text-lg md:text-xl">
      {["Websites","Web Apps","Android Apps","UI/UX Design","Brand Identity","Admin Panels","Full-Stack SaaS","SEO"].map(w=><span key={w} className="flex items-center gap-11">{w}<span className="sep">✦</span></span>)}
    </div>)}
  </div></div>
  <section className="wrap py-10"><SectionHeading index="01" eyebrow="Selected work" title="Featured projects"/>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{featuredProjects.map((p,i)=><ProjectCard key={p.slug} project={p} index={i}/>)}</div>
    <p className="mt-6"><Link className="link" href="/projects">All projects →</Link></p></section>
  <section className="wrap py-10"><SectionHeading index="02" eyebrow="Services & pricing" title="Clear prices, scope first">{pricingNote}</SectionHeading>
    <PricingCards/></section>
  <section className="wrap py-10"><SectionHeading index="03" eyebrow="Skills" title="What I work with"/>
    <div className="space-y-5">{skillGroups.map(g=><div key={g.name} data-reveal="left" className="grid md:grid-cols-[180px_1fr] gap-3 ruled-b pb-5">
      <h3 className="font-semibold">{g.name}</h3><div className="flex flex-wrap gap-2">{g.skills.map(s=><span key={s} className="chip">{s}</span>)}</div></div>)}</div></section>
  <section className="wrap py-10 max-w-3xl"><SectionHeading index="04" eyebrow="Common questions" title="Quick answers"/>
    <FaqAccordion items={homeFaqs}/>
    <p className="mt-6"><Link className="link" href="/faq">All questions answered →</Link></p></section>
  <section className="wrap py-10"><div className="card p-8 md:p-10 reveal"><p className="eyebrow">Next step</p>
    <h2 className="display text-3xl md:text-4xl font-semibold mt-2">Tell me what you want to build.</h2>
    <p className="muted mt-3">Email <a className="link" href={`mailto:${profile.email}`}>{profile.email}</a> or use the contact form. Scope and price are confirmed before work starts.</p>
    <p className="mt-6 flex flex-wrap items-center gap-3"><Link href="/app" className="btn-accent">Chat in RAZY Connect</Link><Link href="/contact" className="link text-sm">or use the contact form</Link></p></div></section>
</main>; }
