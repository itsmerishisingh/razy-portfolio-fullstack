import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata=pageMetadata({title:"Disclaimer",description:"Disclaimer for the RAZY website by Rishi Singh, Ranchi.",path:"/disclaimer"});
export default function Page(){ return <LegalLayout slug="disclaimer"/>; }
