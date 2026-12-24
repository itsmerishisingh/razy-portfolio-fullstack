import type { Metadata } from "next";
import SearchScreen from "@/components/connect/screens/search-screen";

export const metadata: Metadata = { title: "Search" };

export default function Page() {
  return <SearchScreen />;
}
