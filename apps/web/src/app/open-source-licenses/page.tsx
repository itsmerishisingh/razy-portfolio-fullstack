import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata=pageMetadata({title:"Open Source Licenses",description:"Open source licenses for software used in RAZY projects.",path:"/open-source-licenses"});
export default function Page(){ return <LegalLayout slug="open-source-licenses"/>; }
