import type { Metadata } from "next";
import VerifyScreen from "@/components/connect/screens/verify-screen";

export const metadata: Metadata = { title: "Verify email" };

export default function Page() {
  return <VerifyScreen />;
}
