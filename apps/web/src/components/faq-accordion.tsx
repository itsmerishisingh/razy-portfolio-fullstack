"use client";
import { useState } from "react";
import { faqs } from "@/lib/data/faq";

/**
 * AEO: question is a heading and every answer stays in the DOM
 * (collapsed with CSS, not removed) so search and AI crawlers
 * can read the full answer text without interaction.
 */
export default function FaqAccordion({ limit, items }: { limit?: number; items?: Array<{ q: string; a: string }> }) {
  const [open, setOpen] = useState<number | null>(0);
  const source = items ?? faqs;
  const list = limit ? source.slice(0, limit) : source;
  return (
    <div className="divide-y ruled">
      {list.map((f, i) => (
        <div key={f.q}>
          <h3>
            <button
              type="button"
              className="faq-q w-full text-left py-4 flex justify-between gap-4 font-medium"
              aria-expanded={open === i}
              onClick={() => setOpen(open === i ? null : i)}
            >
              <span>{f.q}</span>
              <span aria-hidden="true" className={`faq-icon accent${open === i ? " open" : ""}`}>+</span>
            </button>
          </h3>
          <div className={`faq-answer${open === i ? " open" : ""}`} aria-hidden={open !== i}>
            <div><p className="muted pb-5 leading-7">{f.a}</p></div>
          </div>
        </div>
      ))}
    </div>
  );
}
