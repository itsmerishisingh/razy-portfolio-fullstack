import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata={title:"Acceptable Use Policy"};
export default function Page(){ return <LegalLayout slug="acceptable-use"/>; }
