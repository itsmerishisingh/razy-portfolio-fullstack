import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { pricingNote } from "@/lib/data/services";
import { faqs } from "@/lib/data/faq";
import SectionHeading from "@/components/section-heading";
import PricingCards from "@/components/pricing-cards";
import FaqAccordion from "@/components/faq-accordion";
import JsonLd from "@/components/json-ld";
import Breadcrumbs from "@/components/breadcrumbs";
import { breadcrumbSchema, faqSchema, howToSchema, processSteps, serviceSchemas, webPageSchema } from "@/lib/schema";

const description =
  "Website development services by RAZY, Ranchi: single-page website ₹5,999, website with admin panel ₹12,999, full-stack SaaS ₹25,000+. Scope confirmed first, remote worldwide.";
export const metadata: Metadata = pageMetadata({
  title: "Services & Pricing — Websites from ₹5,999",
  description,
  path: "/services",
});

// Pricing questions shown on this page (same answers as /faq, AEO direct-answer format).
const pricingFaqs = faqs.filter((f) =>
  ["How much does a website cost at RAZY?", "What is the difference between the three pricing plans?", "Can I update my website myself after launch?"].includes(f.q),
);

export default function Services() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Services & Pricing", path: "/services" },
  ];
  return (
    <main className="wrap py-12">
      <JsonLd
        data={[
          ...serviceSchemas(),
          howToSchema(),
          faqSchema(pricingFaqs),
          breadcrumbSchema(crumbs),
          webPageSchema({ name: "Services & Pricing — RAZY, Rishi Singh", description, path: "/services" }),
        ]}
      />
      <Breadcrumbs items={crumbs} />
      <p className="eyebrow">Services</p>
      <h1 className="display text-4xl md:text-5xl font-semibold mt-2">Services &amp; pricing</h1>
      <p className="speakable muted mt-4 max-w-2xl leading-7">
        Rishi Singh (RAZY), website developer in Ranchi, Jharkhand, offers three clear plans: a
        single-page website for ₹5,999, a website with an admin panel for ₹12,999, and a
        full-stack SaaS build from ₹25,000+. {pricingNote} Also available: Android apps, UI/UX
        design, logo design and branding — ask for a quote.
      </p>
      <div className="mt-10">
        <PricingCards />
      </div>
      <section className="card mt-12 p-6 md:p-8 reveal">
        <p className="eyebrow">RAZY Connect</p>
        <h2 className="display text-2xl md:text-3xl font-semibold mt-2">Chat before you commit.</h2>
        <p className="muted mt-2 max-w-xl leading-7">
          Create a free RAZY Connect account and message RAZY directly about your website, app or branding.
        </p>
        <p className="mt-5 flex flex-wrap items-center gap-3">
          <Link href="/app" className="btn-accent">Build with RAZY</Link>
          <Link href="/contact" className="link text-sm">or use the contact form</Link>
        </p>
      </section>
      <section className="mt-14" id="how-it-works">
        <SectionHeading index="01" eyebrow="How it works" title="Simple process" />
        <ol className="space-y-0">
          {processSteps.map((s, i) => (
            <li key={s.name} className="grid md:grid-cols-[220px_1fr] gap-2 ruled-b py-4">
              <span className="font-semibold">
                <span className="accent mr-2">{String(i + 1).padStart(2, "0")}</span>
                {s.name}
              </span>
              <span className="muted">{s.text}</span>
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-14 max-w-3xl">
        <SectionHeading index="02" eyebrow="Pricing questions" title="Before you ask" />
        <FaqAccordion items={pricingFaqs} />
        <p className="muted mt-6">
          More answers on the <Link className="link" href="/faq">FAQ page</Link>, or see{" "}
          <Link className="link" href="/projects">examples of past work</Link>.
        </p>
      </section>
    </main>
  );
}
