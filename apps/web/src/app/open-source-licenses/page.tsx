import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata={title:"Open Source Licenses"};
export default function Page(){ return <LegalLayout slug="open-source-licenses"/>; }
