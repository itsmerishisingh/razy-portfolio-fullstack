import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata=pageMetadata({title:"Privacy Policy",description:"Privacy Policy for RAZY (Rishi Singh) — what data the website and RAZY Connect collect, why, and your choices.",path:"/privacy"});
export default function Page(){ return <LegalLayout slug="privacy"/>; }
