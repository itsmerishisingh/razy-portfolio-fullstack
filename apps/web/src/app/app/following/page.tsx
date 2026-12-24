import type { Metadata } from "next";
import ListScreen from "@/components/connect/screens/list-screen";

export const metadata: Metadata = { title: "Following" };

export default function Page() {
  return <ListScreen kind="following" />;
}
