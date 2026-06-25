import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const chats = await prisma.chat.findMany({
      where: { userId: session.user.id },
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
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const chat = await prisma.chat.create({
      data: { userId: session.user.id },
    });
    return NextResponse.json(chat);
  } catch (error) {
    console.error("[api/chats] failed to create chat", error);
    return NextResponse.json(
      { error: "Couldn't start a new chat. Please try again." },
      { status: 500 },
    );
  }
}
