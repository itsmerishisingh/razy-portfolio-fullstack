import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata=pageMetadata({title:"Acceptable Use Policy",description:"Acceptable Use Policy for RAZY Connect and RAZY services.",path:"/acceptable-use"});
export default function Page(){ return <LegalLayout slug="acceptable-use"/>; }
