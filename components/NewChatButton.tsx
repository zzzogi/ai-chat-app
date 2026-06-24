"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type NewChatButtonProps = {
  className?: string;
};

export default function NewChatButton({ className }: NewChatButtonProps) {
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setIsCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/chats", { method: "POST" });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? "Couldn't start a new chat.");
      }
      const chat: { id: string } = await res.json();
      router.push(`/chat/${chat.id}`);
      router.refresh();
    } catch (err) {
      console.error("[NewChatButton] failed to create chat", err);
      setError(err instanceof Error ? err.message : "Couldn't start a new chat.");
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        onClick={handleClick}
        disabled={isCreating}
        className={`transition-all active:scale-95 disabled:active:scale-100 ${
          className ??
          "rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        }`}
      >
        + New Chat
      </button>
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
