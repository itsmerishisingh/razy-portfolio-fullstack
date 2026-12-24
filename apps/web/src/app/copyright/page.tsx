import type { Metadata } from "next";
import LegalLayout from "@/components/legal-layout";
export const metadata:Metadata={title:"Copyright Notice"};
export default function Page(){ return <LegalLayout slug="copyright"/>; }
