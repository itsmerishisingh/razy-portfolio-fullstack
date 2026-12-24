import type { Metadata } from "next";
import CreateScreen from "@/components/connect/screens/create-screen";

export const metadata: Metadata = { title: "Create account" };

export default function Page() {
  return <CreateScreen />;
}
