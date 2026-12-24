import type { Metadata } from "next";
import ChatListScreen from "@/components/connect/screens/chat-list-screen";

export const metadata: Metadata = { title: "Chat" };

export default function Page() {
  return <ChatListScreen />;
}
