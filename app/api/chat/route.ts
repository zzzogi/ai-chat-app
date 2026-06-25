import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { describeModelError } from "@/lib/errors";
import { getChatModel } from "@/lib/ai/models";
import { HEALTH_ASSISTANT_SYSTEM_PROMPT } from "@/lib/health-assistant/system-prompt";
import { detectEmergencySymptoms } from "@/lib/health-assistant/emergency-guard";
import { buildReferenceBlock, retrieveRelevantChunks } from "@/lib/rag/retrieve";
import { auth } from "@/auth";

export const maxDuration = 30;

function textFromMessage(message: UIMessage) {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("");
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let chatId: string;
  let messages: UIMessage[];

  try {
    const body = await req.json();
    chatId = body.id;
    messages = body.messages;
    if (typeof chatId !== "string" || !Array.isArray(messages)) {
      throw new Error("Malformed request body");
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid request: expected { id, messages }." },
      { status: 400 },
    );
  }

  // Authorization, not just authentication: this chat must actually belong
  // to the signed-in user, or any user could read/write into anyone else's
  // conversation just by sending its id.
  const chat = await prisma.chat.findUnique({ where: { id: chatId } });
  if (!chat || chat.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const lastMessage = messages[messages.length - 1];
  const lastMessageText =
    lastMessage?.role === "user" ? textFromMessage(lastMessage) : "";

  try {
    if (lastMessage?.role === "user") {
      const messageCount = await prisma.message.count({ where: { chatId } });

      await prisma.message.create({
        data: {
          chatId,
          role: "user",
          content: lastMessageText,
        },
      });

      if (messageCount === 0) {
        const title = lastMessageText.slice(0, 40);
        await prisma.chat.update({
          where: { id: chatId },
          data: { title },
        });
      }
    }
  } catch (error) {
    console.error("[api/chat] failed to save user message", { chatId, error });
    return NextResponse.json(
      { error: "Couldn't save your message. Please try again." },
      { status: 500 },
    );
  }

  // Server-side audit log only — this never blocks or replaces the model's
  // reply. The client runs the same check synchronously before this request
  // is even sent, so the user already sees a banner; this is the
  // authoritative record in case the request didn't come from our own UI.
  if (lastMessage?.role === "user") {
    const matches = detectEmergencySymptoms(lastMessageText);
    if (matches.length > 0) {
      console.warn("[api/chat] emergency symptoms detected", {
        chatId,
        symptoms: matches.map((m) => m.id),
      });
    }
  }

  // RAG retrieval never blocks or fails the chat — if it errors or finds
  // nothing relevant, we just fall back to the system prompt alone.
  let systemPrompt = HEALTH_ASSISTANT_SYSTEM_PROMPT;
  if (lastMessage?.role === "user") {
    try {
      const chunks = await retrieveRelevantChunks(lastMessageText);
      if (chunks.length > 0) {
        systemPrompt = `${HEALTH_ASSISTANT_SYSTEM_PROMPT}\n\n${buildReferenceBlock(chunks)}`;
      }
    } catch (error) {
      console.error("[api/chat] RAG retrieval failed", { chatId, error });
    }
  }

  const result = streamText({
    model: getChatModel(),
    system: systemPrompt,
    messages: await convertToModelMessages(messages),
    onFinish: async ({ text }) => {
      try {
        await prisma.message.create({
          data: { chatId, role: "assistant", content: text },
        });
        await prisma.chat.update({
          where: { id: chatId },
          data: { updatedAt: new Date() },
        });
      } catch (error) {
        console.error("[api/chat] failed to save assistant message", {
          chatId,
          error,
        });
      }
    },
  });

  return result.toUIMessageStreamResponse({
    onError: (error) => {
      console.error("[api/chat] model error", { chatId, error });
      return describeModelError(error);
    },
  });
}
