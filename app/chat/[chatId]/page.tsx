import { notFound } from "next/navigation";
import type { UIMessage } from "ai";
import ChatView from "@/components/ChatView";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

type ChatPageProps = {
  params: Promise<{ chatId: string }>;
};

export default async function ChatPage({ params }: ChatPageProps) {
  const { chatId } = await params;
  const session = await auth();

  const chat = await prisma.chat.findUnique({
    where: { id: chatId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });

  // 404 rather than 403 for a chat that exists but belongs to someone else —
  // this avoids confirming to a guessing user that the ID is even valid.
  if (!chat || chat.userId !== session?.user?.id) {
    notFound();
  }

  const initialMessages: UIMessage[] = chat.messages.map((message) => ({
    id: message.id,
    role: message.role,
    parts: [{ type: "text", text: message.content }],
  }));

  return <ChatView chatId={chat.id} initialMessages={initialMessages} />;
}
