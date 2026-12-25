import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata=pageMetadata({title:"Accessibility Statement",description:"Accessibility statement for the RAZY website — commitment, known limits and contact for issues.",path:"/accessibility"});
export default function Page(){ return <LegalLayout slug="accessibility"/>; }
