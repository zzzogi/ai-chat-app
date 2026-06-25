"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type DeleteChatButtonProps = {
  chatId: string;
  isActive: boolean;
  className?: string;
};

export default function DeleteChatButton({
  chatId,
  isActive,
  className,
}: DeleteChatButtonProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete(e: React.MouseEvent) {
    // The button sits inside the chat's <Link> row — stop it from also
    // triggering navigation.
    e.preventDefault();
    e.stopPropagation();

    if (!window.confirm("Delete this conversation? This can't be undone.")) {
      return;
    }

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/chats/${chatId}`, { method: "DELETE" });
      if (!res.ok) {
        throw new Error("Couldn't delete this conversation. Please try again.");
      }
      if (isActive) {
        router.push("/");
      }
      router.refresh();
    } catch (err) {
      console.error("[DeleteChatButton] failed to delete chat", err);
      window.alert(
        err instanceof Error ? err.message : "Couldn't delete this conversation.",
      );
      setIsDeleting(false);
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      aria-label="Delete conversation"
      className={`rounded p-1 text-zinc-400 opacity-100 transition-opacity hover:bg-red-100 hover:text-red-600 disabled:opacity-50 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 dark:hover:bg-red-950/40 dark:hover:text-red-400 ${className ?? ""}`}
    >
      🗑
    </button>
  );
}
