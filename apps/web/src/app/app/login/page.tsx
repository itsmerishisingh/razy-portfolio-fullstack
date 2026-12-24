import type { Metadata } from "next";
import LoginScreen from "@/components/connect/screens/login-screen";

export const metadata: Metadata = { title: "Log in" };

export default function Page() {
  return <LoginScreen />;
}
