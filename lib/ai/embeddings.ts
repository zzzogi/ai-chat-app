import { openrouter } from "@openrouter/ai-sdk-provider";

/**
 * Reuses OPENROUTER_API_KEY rather than a separate provider/key.
 * 1536 dimensions — must match the `vector(1536)` column in
 * prisma/schema.prisma if this is ever changed.
 */
export const EMBEDDING_MODEL = "openai/text-embedding-3-small";
export const EMBEDDING_DIMENSIONS = 1536;

export function getEmbeddingModel() {
  return openrouter.textEmbeddingModel(EMBEDDING_MODEL);
}
