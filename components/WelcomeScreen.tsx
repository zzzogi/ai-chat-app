const EXAMPLE_PROMPTS = [
  "Explain quantum computing in simple terms",
  "Write a short poem about the ocean",
  "Help me debug a React useEffect issue",
  "Suggest a 3-day itinerary for Tokyo",
];

type WelcomeScreenProps = {
  onSelectPrompt: (prompt: string) => void;
};

export default function WelcomeScreen({ onSelectPrompt }: WelcomeScreenProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 px-4 text-center animate-fade-in">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-2xl text-white">
        ✨
      </div>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
          How can I help you today?
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Ask anything, or try one of these to get started.
        </p>
      </div>
      <div className="grid w-full max-w-xl grid-cols-1 gap-2 sm:grid-cols-2">
        {EXAMPLE_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            onClick={() => onSelectPrompt(prompt)}
            className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-left text-sm text-zinc-700 transition-colors hover:border-blue-300 hover:bg-blue-50 active:scale-[0.98] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:bg-blue-950/40"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
