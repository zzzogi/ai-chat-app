"use client";

import { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import { useRouter } from "next/navigation";
import MessageBubble from "@/components/MessageBubble";
import TypingIndicator from "@/components/TypingIndicator";
import WelcomeScreen from "@/components/WelcomeScreen";
import EmergencyBanner from "@/components/EmergencyBanner";
import {
  detectEmergencySymptoms,
  type EmergencySymptom,
} from "@/lib/health-assistant/emergency-guard";

type ChatViewProps = {
  chatId: string;
  initialMessages: UIMessage[];
};

export default function ChatView({ chatId, initialMessages }: ChatViewProps) {
  const { messages, sendMessage, status, error, regenerate, clearError } =
    useChat({
      id: chatId,
      messages: initialMessages,
      onError: (err) => {
        console.error("[ChatView] chat error", err);
      },
    });
  const [input, setInput] = useState("");
  const [emergencySymptoms, setEmergencySymptoms] = useState<
    EmergencySymptom[]
  >([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const isLoading = status === "submitted" || status === "streaming";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  // Once a reply finishes, the sidebar's title/order may be stale
  // (first message sets the title, every message bumps updatedAt) —
  // re-run the server-side data fetch in layout.tsx to pick that up.
  useEffect(() => {
    if (status === "ready") {
      router.refresh();
    }
  }, [status, router]);

  const visibleMessages = messages.filter((message) => message.role !== "system");

  // Checked synchronously, before the message is sent, so the banner can
  // appear immediately rather than waiting on a round-trip to the server.
  function dispatchMessage(text: string) {
    const matches = detectEmergencySymptoms(text);
    if (matches.length > 0) {
      setEmergencySymptoms(matches);
    }
    sendMessage({ text });
  }

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    dispatchMessage(trimmed);
    setInput("");
  }

  return (
    <div className="flex h-full flex-col bg-zinc-50 dark:bg-black">
      <EmergencyBanner
        symptoms={emergencySymptoms}
        onDismiss={() => setEmergencySymptoms([])}
      />

      <div className="flex-1 overflow-y-auto">
        {visibleMessages.length === 0 ? (
          <WelcomeScreen onSelectPrompt={dispatchMessage} />
        ) : (
          <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
            {visibleMessages.map((message) => (
              <MessageBubble
                key={message.id}
                message={{
                  id: message.id,
                  role: message.role === "user" ? "user" : "assistant",
                  content: message.parts
                    .filter((part) => part.type === "text")
                    .map((part) => part.text)
                    .join(""),
                }}
              />
            ))}
            {status === "submitted" && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {error && (
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 px-4 py-2 text-sm animate-fade-in-up">
          <div className="flex flex-1 items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-red-700 dark:bg-red-950/40 dark:text-red-300">
            <span className="flex-1">{error.message}</span>
            <button
              onClick={() => regenerate()}
              className="font-medium underline transition-opacity hover:no-underline hover:opacity-80"
            >
              Try again
            </button>
            <button
              onClick={() => clearError()}
              aria-label="Dismiss error"
              className="font-medium transition-opacity hover:opacity-70"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSend}
        className="border-t border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-black"
      >
        <div className="mx-auto flex max-w-2xl gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Message ChatGPT..."
            disabled={isLoading}
            className="flex-1 rounded-full border border-zinc-300 px-4 py-2 text-sm outline-none transition-colors focus:border-zinc-400 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-blue-700 active:scale-95 disabled:opacity-50 disabled:active:scale-100"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
