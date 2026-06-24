import NewChatButton from "@/components/NewChatButton";

export default function Home() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 bg-zinc-50 px-4 text-center animate-fade-in dark:bg-black">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-2xl text-white">
        ✨
      </div>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
          No chat selected
        </h1>
        <p className="max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
          Pick a conversation from the sidebar, or start a new one.
        </p>
      </div>
      <NewChatButton />
    </div>
  );
}
