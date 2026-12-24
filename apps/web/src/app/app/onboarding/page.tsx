import type { Metadata } from "next";
import OnboardingScreen from "@/components/connect/screens/onboarding-screen";

export const metadata: Metadata = { title: "Set up your profile" };

export default function Page() {
  return <OnboardingScreen />;
}
