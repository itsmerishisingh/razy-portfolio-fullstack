"use client"; import { useState } from "react"; import { faqs } from "@/lib/data/faq";
export default function FaqAccordion(){
  const [open,setOpen]=useState<number|null>(0);
  return <div className="divide-y ruled">{faqs.map((f,i)=>(
    <div key={f.q}><button type="button" className="w-full text-left py-4 flex justify-between gap-4 font-medium" aria-expanded={open===i} onClick={()=>setOpen(open===i?null:i)}>
      <span>{f.q}</span><span aria-hidden="true" className="accent">{open===i?"−":"+"}</span></button>
      {open===i?<p className="muted pb-5 leading-7">{f.a}</p>:null}</div>))}</div>;
}
