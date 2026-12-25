import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import FaqAccordion from "@/components/faq-accordion";
import JsonLd from "@/components/json-ld";
import Breadcrumbs from "@/components/breadcrumbs";
import { breadcrumbSchema, faqSchema, webPageSchema } from "@/lib/schema";

const description =
  "Frequently asked questions about building a website with RAZY, Ranchi — price from ₹5,999, admin panel ₹12,999, full-stack SaaS ₹25,000+, process and support.";
export const metadata: Metadata = pageMetadata({
  title: "FAQ — Website Price, Process & Timelines",
  description,
  path: "/faq",
});

export default function Faq() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "FAQ", path: "/faq" },
  ];
  return (
    <main className="wrap py-12 max-w-3xl">
      <JsonLd
        data={[
          faqSchema(),
          breadcrumbSchema(crumbs),
          webPageSchema({ name: "FAQ — RAZY, Rishi Singh", description, path: "/faq" }),
        ]}
      />
      <Breadcrumbs items={crumbs} />
      <p className="eyebrow">FAQ</p>
      <h1 className="display text-4xl md:text-5xl font-semibold mt-2">Questions, answered</h1>
      <p className="speakable muted mt-5 leading-7">
        RAZY is the freelance brand of Rishi Singh, a Full Stack Developer and Product &amp; Brand
        Designer in Ranchi, Jharkhand, India. Websites start at ₹5,999, a website with an admin
        panel is ₹12,999, and a full-stack SaaS build starts at ₹25,000+. Scope and final price
        are confirmed in writing before work begins, and all work is remote, worldwide.
      </p>
      <div className="mt-10">
        <FaqAccordion />
      </div>
      <p className="muted mt-10 leading-7">
        Still deciding? See the <Link className="link" href="/services">services and pricing</Link>,
        browse <Link className="link" href="/projects">past projects</Link>, or{" "}
        <Link className="link" href="/contact">ask a question directly</Link>.
      </p>
    </main>
  );
}
