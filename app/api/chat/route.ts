import { google } from "@ai-sdk/google";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { describeModelError } from "@/lib/errors";

export const maxDuration = 30;

function textFromMessage(message: UIMessage) {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("");
}

export async function POST(req: Request) {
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

  const lastMessage = messages[messages.length - 1];

  try {
    if (lastMessage?.role === "user") {
      const messageCount = await prisma.message.count({ where: { chatId } });

      await prisma.message.create({
        data: {
          chatId,
          role: "user",
          content: textFromMessage(lastMessage),
        },
      });

      if (messageCount === 0) {
        const title = textFromMessage(lastMessage).slice(0, 40);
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

  const result = streamText({
    model: google("gemini-2.5-flash"),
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
        // The response has already been streamed to the client at this point,
        // so there's nothing left to show them — just make sure it's logged.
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
