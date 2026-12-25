import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata=pageMetadata({title:"Copyright Notice",description:"Copyright notice for RAZY (RISHII STUDIOS) website content and brand assets.",path:"/copyright"});
export default function Page(){ return <LegalLayout slug="copyright"/>; }
