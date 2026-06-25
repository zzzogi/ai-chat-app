"use client";

import { useState, type ReactNode } from "react";

type CodeBlockProps = {
  language: string | null;
  codeText: string;
  children: ReactNode;
};

export default function CodeBlock({ language, codeText, children }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(codeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="my-2 overflow-hidden rounded-lg bg-zinc-900 text-sm">
      <div className="flex items-center justify-between bg-zinc-800 px-3 py-1.5 text-xs text-zinc-400">
        <span>{language ?? "text"}</span>
        <button
          onClick={handleCopy}
          className="rounded px-2 py-0.5 transition-colors hover:bg-zinc-700 hover:text-zinc-100"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 leading-relaxed">{children}</pre>
    </div>
  );
}
