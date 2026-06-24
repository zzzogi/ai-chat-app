import { notFound } from "next/navigation";
import type { UIMessage } from "ai";
import ChatView from "@/components/ChatView";
import { prisma } from "@/lib/prisma";

type ChatPageProps = {
  params: Promise<{ chatId: string }>;
};

export default async function ChatPage({ params }: ChatPageProps) {
  const { chatId } = await params;

  const chat = await prisma.chat.findUnique({
    where: { id: chatId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });

  if (!chat) {
    notFound();
  }

  const initialMessages: UIMessage[] = chat.messages.map((message) => ({
    id: message.id,
    role: message.role,
    parts: [{ type: "text", text: message.content }],
  }));

  return <ChatView chatId={chat.id} initialMessages={initialMessages} />;
}
