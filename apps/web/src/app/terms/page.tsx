import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata=pageMetadata({title:"Terms of Service",description:"Terms of Service for RAZY (Rishi Singh) websites, apps and design services.",path:"/terms"});
export default function Page(){ return <LegalLayout slug="terms"/>; }
