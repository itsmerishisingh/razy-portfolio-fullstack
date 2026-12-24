import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata={title:"Terms of Service"};
export default function Page(){ return <LegalLayout slug="terms"/>; }
