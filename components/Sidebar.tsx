"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import NewChatButton from "@/components/NewChatButton";
import SignOutButton from "@/components/SignOutButton";
import DeleteChatButton from "@/components/DeleteChatButton";

type SidebarChat = {
  id: string;
  title: string | null;
};

type SidebarProps = {
  chats: SidebarChat[];
  userEmail?: string | null;
};

export default function Sidebar({ chats, userEmail }: SidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile top bar: fixed so it overlays content instead of squeezing the flex row */}
      <div className="fixed inset-x-0 top-0 z-10 flex h-14 items-center justify-between border-b border-zinc-200 bg-white px-3 dark:border-zinc-800 dark:bg-black lg:hidden">
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Open chat list"
          className="rounded p-2 text-xl leading-none text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          ☰
        </button>
        <NewChatButton className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700" />
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 animate-fade-in lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col gap-2 border-r border-zinc-200 bg-zinc-50 p-3 transition-transform dark:border-zinc-800 dark:bg-zinc-950 lg:static lg:z-auto lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <NewChatButton className="hidden rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 lg:block" />

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {chats.map((chat) => {
            const isActive = pathname === `/chat/${chat.id}`;
            return (
              <div
                key={chat.id}
                className={`group flex items-center rounded-lg transition-colors ${
                  isActive
                    ? "bg-blue-100 dark:bg-blue-900/40"
                    : "hover:bg-zinc-100 dark:hover:bg-zinc-900"
                }`}
              >
                <Link
                  href={`/chat/${chat.id}`}
                  onClick={() => setIsOpen(false)}
                  className={`flex-1 truncate px-3 py-2 text-sm ${
                    isActive
                      ? "font-medium text-blue-900 dark:text-blue-100"
                      : "text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {chat.title ?? "New chat"}
                </Link>
                <DeleteChatButton chatId={chat.id} isActive={isActive} className="mr-1" />
              </div>
            );
          })}
        </nav>

        <div className="border-t border-zinc-200 pt-2 dark:border-zinc-800">
          {userEmail && (
            <p className="truncate px-3 pb-1 text-xs text-zinc-500 dark:text-zinc-500">
              {userEmail}
            </p>
          )}
          <SignOutButton className="w-full rounded-lg px-3 py-2 text-left text-sm text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900" />
        </div>
      </aside>
    </>
  );
}
