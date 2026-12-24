import type { Metadata } from "next"; import FaqAccordion from "@/components/faq-accordion";
export const metadata:Metadata={title:"FAQ"};
export default function Faq(){ return <main className="wrap py-12 max-w-3xl"><p className="eyebrow">FAQ</p>
<h1 className="display text-4xl md:text-5xl font-semibold mt-2">Questions, answered</h1>
<div className="mt-10"><FaqAccordion/></div></main>; }
