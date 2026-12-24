import type { Metadata } from "next";
import ChatThreadScreen from "@/components/connect/screens/chat-thread-screen";

export const metadata: Metadata = { title: "Conversation" };

export default async function Page({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const { conversationId } = await params;
  return <ChatThreadScreen conversationId={decodeURIComponent(conversationId)} />;
}
