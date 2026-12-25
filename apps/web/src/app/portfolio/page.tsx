import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next"; import Link from "next/link";
import { projects } from "@/lib/data/projects"; import { profile } from "@/lib/data/profile";
import ProjectCard from "@/components/project-card"; import SectionHeading from "@/components/section-heading";
export const metadata:Metadata=pageMetadata({title:"Portfolio",description:"Portfolio of Rishi Singh (RAZY), website developer in Ranchi — websites, web apps, Android apps and brand work with live links and honest details.",path:"/portfolio"});
export default function Portfolio(){ return <main className="wrap py-12">
  <p className="eyebrow">Portfolio</p><h1 className="display text-4xl md:text-5xl font-semibold mt-2">Work by {profile.name}</h1>
  <p className="muted mt-4 max-w-2xl leading-7">{profile.role} — {projects.length} projects listed, from client websites to apps, games and dashboards. Demos are labelled as demos; sample content is marked.</p>
  <section className="mt-12"><SectionHeading index="01" eyebrow="All work" title="Projects"/>
  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{projects.map((p,i)=><ProjectCard key={p.slug} project={p} index={i}/>)}</div></section>
  <p className="mt-10">Want something like this? <Link className="link" href="/services">See services & pricing</Link> or <Link className="link" href="/contact">contact me</Link>.</p>
</main>; }
