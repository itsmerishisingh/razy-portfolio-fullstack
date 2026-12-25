import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next"; import FaqAccordion from "@/components/faq-accordion";
export const metadata:Metadata=pageMetadata({title:"FAQ — Website Price, Process & Timelines",description:"Frequently asked questions about building a website with RAZY, Ranchi — price from ₹5,999, process, timelines, admin panel and support.",path:"/faq"});
export default function Faq(){ return <main className="wrap py-12 max-w-3xl"><p className="eyebrow">FAQ</p>
<h1 className="display text-4xl md:text-5xl font-semibold mt-2">Questions, answered</h1>
<div className="mt-10"><FaqAccordion/></div></main>; }
