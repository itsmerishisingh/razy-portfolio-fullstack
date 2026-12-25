import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata=pageMetadata({title:"Software License",description:"Software license terms for RAZY products and deliverables.",path:"/software-license"});
export default function Page(){ return <LegalLayout slug="software-license"/>; }
