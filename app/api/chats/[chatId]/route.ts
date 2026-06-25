import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

type RouteParams = {
  params: Promise<{ chatId: string }>;
};

export async function DELETE(_req: Request, { params }: RouteParams) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { chatId } = await params;

  const chat = await prisma.chat.findUnique({ where: { id: chatId } });
  // 404 rather than 403 for a chat owned by someone else — same reasoning
  // as the other chat routes: don't confirm the id is even valid.
  if (!chat || chat.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    // Message rows cascade-delete via the schema's onDelete: Cascade.
    await prisma.chat.delete({ where: { id: chatId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[api/chats/:chatId] failed to delete chat", { chatId, error });
    return NextResponse.json(
      { error: "Couldn't delete this conversation. Please try again." },
      { status: 500 },
    );
  }
}
