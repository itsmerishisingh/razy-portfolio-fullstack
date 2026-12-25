import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next"; import Image from "next/image";
import { profile } from "@/lib/data/profile"; import SectionHeading from "@/components/section-heading";
export const metadata:Metadata=pageMetadata({title:"About Rishi Singh — Website Developer in Ranchi",description:"About Rishi Singh, founder of RAZY (RISHII STUDIOS) in Ranchi, Jharkhand — Full Stack Developer and Product & Brand Designer building websites and apps since 2025, remote worldwide.",path:"/about"});
export default function About(){ return <main className="wrap py-12">
  <p className="eyebrow">About</p><h1 className="display text-4xl md:text-5xl font-semibold mt-2">{profile.name}</h1>
  <div className="grid md:grid-cols-[240px_1fr] gap-10 mt-10 items-start">
    <figure className="card p-3"><Image src="/rishi.jpg" alt="Portrait of Rishi Singh" width={150} height={150} className="w-full"/>
    <figcaption className="muted text-sm mt-3 px-1 pb-1">{profile.location}</figcaption></figure>
    <div className="space-y-5 leading-8"><p className="text-lg">{profile.role}. Founder of RAZY under {profile.studio}, working since 2025 from {profile.location}, {profile.availability.toLowerCase()}.</p>
    <p className="muted">{profile.summary}</p>
    <p className="muted">Alongside client work I build my own products — chat apps, games, dashboards and brand sites — and ship daily GitHub projects with releases.</p>
    <p>Email: <a className="link" href={`mailto:${profile.email}`}>{profile.email}</a></p>
    <ul className="flex flex-wrap gap-3">{profile.socials.map(s=><li key={s.label}><a className="chip" href={s.url} target="_blank" rel="noreferrer">{s.label} · {s.handle} ↗</a></li>)}</ul></div>
  </div>
  <section className="mt-16"><SectionHeading index="01" eyebrow="Brands" title="One studio, separate brands"/>
    <div>{profile.brands.map(b=><div key={b.name} className="grid md:grid-cols-[260px_1fr] gap-2 ruled-b py-4">
      <h3 className="display text-lg font-semibold">{b.name}</h3><p className="muted">{b.note}</p></div>)}</div></section>
</main>; }
