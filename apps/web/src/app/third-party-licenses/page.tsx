import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata=pageMetadata({title:"Third-Party Licenses",description:"Third-party licenses and attributions for assets used on the RAZY website.",path:"/third-party-licenses"});
export default function Page(){ return <LegalLayout slug="third-party-licenses"/>; }
