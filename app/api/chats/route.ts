import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const chats = await prisma.chat.findMany({
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true, updatedAt: true },
    });
    return NextResponse.json(chats);
  } catch (error) {
    console.error("[api/chats] failed to list chats", error);
    return NextResponse.json(
      { error: "Couldn't load your chats. Please try again." },
      { status: 500 },
    );
  }
}

export async function POST() {
  try {
    const chat = await prisma.chat.create({ data: {} });
    return NextResponse.json(chat);
  } catch (error) {
    console.error("[api/chats] failed to create chat", error);
    return NextResponse.json(
      { error: "Couldn't start a new chat. Please try again." },
      { status: 500 },
    );
  }
}
