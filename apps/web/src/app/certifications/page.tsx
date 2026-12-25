import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next"; import { EmptyState } from "@/components/states";
export const metadata:Metadata=pageMetadata({title:"Certifications",description:"Certifications and learning record of Rishi Singh (RAZY), Full Stack Developer from Ranchi, Jharkhand.",path:"/certifications"});
export default function Certifications(){ return <main className="wrap py-12 max-w-3xl"><p className="eyebrow">Certifications</p>
<h1 className="display text-4xl md:text-5xl font-semibold mt-2">Certifications</h1>
<div className="mt-10"><EmptyState title="No certifications yet — in progress">
<p>Nothing fake here. Skills are currently proven through shipped projects and daily GitHub releases. Real certificates will be listed on this page when earned.</p></EmptyState></div></main>; }
