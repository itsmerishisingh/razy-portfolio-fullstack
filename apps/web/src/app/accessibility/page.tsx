import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata={title:"Accessibility Statement"};
export default function Page(){ return <LegalLayout slug="accessibility"/>; }
