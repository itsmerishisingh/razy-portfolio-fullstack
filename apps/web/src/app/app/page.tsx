import type { Metadata } from "next";
import HomeScreen from "@/components/connect/screens/home-screen";

export const metadata: Metadata = { title: { absolute: "RAZY Connect — Developers & Clients | RAZY" } };

export default function Page() {
  return <HomeScreen />;
}
