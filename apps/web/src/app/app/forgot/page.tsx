import type { Metadata } from "next";
import ForgotScreen from "@/components/connect/screens/forgot-screen";

export const metadata: Metadata = { title: "Reset password" };

export default function Page() {
  return <ForgotScreen />;
}
