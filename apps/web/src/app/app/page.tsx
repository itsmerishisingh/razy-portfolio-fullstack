import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import HomeScreen from "@/components/connect/screens/home-screen";

export const metadata: Metadata = { ...pageMetadata({ title: "RAZY Connect — Developers & Clients", description: "RAZY Connect by Rishi Singh (RAZY), Ranchi — clients and developers connect, chat and start website/app projects. Websites from ₹5,999.", path: "/app" }), title: { absolute: "RAZY Connect — Developers & Clients | RAZY" }, robots: { index: true, follow: true } };

export default function Page() {
  return <HomeScreen />;
}
