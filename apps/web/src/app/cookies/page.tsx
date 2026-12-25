import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata=pageMetadata({title:"Cookie Policy",description:"Cookie Policy for the RAZY website — cookies used, purpose and how to control them.",path:"/cookies"});
export default function Page(){ return <LegalLayout slug="cookies"/>; }
