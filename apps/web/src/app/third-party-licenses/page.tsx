import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata={title:"Third-Party Licenses"};
export default function Page(){ return <LegalLayout slug="third-party-licenses"/>; }
