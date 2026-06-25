import { embedMany } from "ai";
import pgvector from "pgvector";
import { getEmbeddingModel } from "@/lib/ai/embeddings";
import { prisma } from "@/lib/prisma";
import { chunkText } from "@/lib/rag/chunk";

export type SourceDocument = {
  title: string;
  source?: string;
  content: string;
};

export type IngestResult = {
  documentId: string;
  chunkCount: number;
};

/**
 * Replaces any existing chunks for a document with the same title (so
 * re-running ingestion on an updated file doesn't duplicate it), then
 * chunks, embeds, and stores the new content.
 */
export async function ingestDocument(doc: SourceDocument): Promise<IngestResult> {
  const chunks = chunkText(doc.content);
  if (chunks.length === 0) {
    throw new Error(`Document "${doc.title}" produced no chunks (empty content?)`);
  }

  await prisma.document.deleteMany({ where: { title: doc.title } });

  const document = await prisma.document.create({
    data: { title: doc.title, source: doc.source },
  });

  const { embeddings } = await embedMany({
    model: getEmbeddingModel(),
    values: chunks,
  });

  for (let i = 0; i < chunks.length; i++) {
    const id = crypto.randomUUID();
    const vector = pgvector.toSql(embeddings[i]);
    await prisma.$executeRaw`
      INSERT INTO "DocumentChunk" ("id", "documentId", "content", "embedding", "createdAt")
      VALUES (${id}, ${document.id}, ${chunks[i]}, ${vector}::vector, now())
    `;
  }

  return { documentId: document.id, chunkCount: chunks.length };
}
