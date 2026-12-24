import type { Metadata } from "next";
import PublicProfileScreen from "@/components/connect/screens/public-profile-screen";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  return { title: `@${username}` };
}

export default async function Page({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  return <PublicProfileScreen username={decodeURIComponent(username)} />;
}
