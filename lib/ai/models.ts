import { openrouter } from "@openrouter/ai-sdk-provider";
import type { LanguageModel } from "ai";

/**
 * Friendly keys -> OpenRouter model slugs. Slugs occasionally change as
 * providers update their catalog — check https://openrouter.ai/models for
 * the current canonical id before adding or changing an entry here.
 */
export const MODELS = {
  "deepseek-chat": "deepseek/deepseek-chat",
  "claude-sonnet": "anthropic/claude-sonnet-4.5",
  "gemini-flash": "google/gemini-2.5-flash",
  qwen: "qwen/qwen-2.5-72b-instruct",
  llama: "meta-llama/llama-3.3-70b-instruct",
} as const satisfies Record<string, string>;

export type ModelKey = keyof typeof MODELS;

/**
 * Change the app's default model by editing this one line — no other
 * file needs to change.
 */
export const DEFAULT_MODEL: ModelKey = "deepseek-chat";

/**
 * Tried in order, server-side by OpenRouter itself, if the default model
 * errors out or is rate-limited. The app never sees the failure or
 * issues a second request — OpenRouter retries before responding.
 */
export const FALLBACK_MODELS: ModelKey[] = ["gemini-flash", "claude-sonnet"];

export function getChatModel(modelKey: ModelKey = DEFAULT_MODEL): LanguageModel {
  const fallbackSlugs = FALLBACK_MODELS.filter((key) => key !== modelKey).map(
    (key) => MODELS[key],
  );

  return openrouter(MODELS[modelKey], {
    models: fallbackSlugs.length > 0 ? fallbackSlugs : undefined,
  });
}
