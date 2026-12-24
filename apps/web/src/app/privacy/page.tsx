import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata={title:"Privacy Policy"};
export default function Page(){ return <LegalLayout slug="privacy"/>; }
