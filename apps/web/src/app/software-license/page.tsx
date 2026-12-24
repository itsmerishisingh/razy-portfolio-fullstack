import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata={title:"Software License"};
export default function Page(){ return <LegalLayout slug="software-license"/>; }
