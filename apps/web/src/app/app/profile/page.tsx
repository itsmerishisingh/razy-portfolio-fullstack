import type { Metadata } from "next";
import ProfileScreen from "@/components/connect/screens/profile-screen";

export const metadata: Metadata = { title: "Your profile" };

export default function Page() {
  return <ProfileScreen />;
}
