import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata={title:"Disclaimer"};
export default function Page(){ return <LegalLayout slug="disclaimer"/>; }
