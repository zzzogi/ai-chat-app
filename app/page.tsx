"use client";

import { useChat } from "@ai-sdk/react";
import { useState } from "react";

export default function Home() {
  const { messages, sendMessage, status } = useChat();
  const [input, setInput] = useState("");

  return (
    <div className="flex flex-col flex-1 items-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-2xl flex-1 flex-col py-8 px-4">
        <div className="flex-1 space-y-4 overflow-y-auto">
          {messages.map((message) => (
            <div key={message.id} className="whitespace-pre-wrap">
              <span className="font-semibold">
                {message.role === "user" ? "You: " : "AI: "}
              </span>
              {message.parts.map((part, i) =>
                part.type === "text" ? <span key={i}>{part.text}</span> : null
              )}
            </div>
          ))}
        </div>

        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!input.trim()) return;
            sendMessage({ text: input });
            setInput("");
          }}
        >
          <input
            className="flex-1 rounded border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            value={input}
            placeholder="Say something..."
            onChange={(e) => setInput(e.target.value)}
            disabled={status !== "ready"}
          />
          <button
            type="submit"
            className="rounded bg-foreground px-4 py-2 text-background disabled:opacity-50"
            disabled={status !== "ready"}
          >
            Send
          </button>
        </form>
      </main>
    </div>
  );
}
