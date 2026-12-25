import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata=pageMetadata({title:"Data Deletion",description:"How to request deletion of your RAZY Connect account and personal data.",path:"/data-deletion"});
export default function Page(){ return <LegalLayout slug="data-deletion"/>; }
