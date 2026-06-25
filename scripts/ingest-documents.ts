/**
 * Ingests every .md/.txt file in content/medical-docs/ into the RAG corpus.
 * Run with: npm run ingest
 *
 * Filename (minus extension, with dashes/underscores turned into spaces)
 * becomes the document title. Re-running on a file with the same derived
 * title replaces its previous chunks, so editing a source file and
 * re-running is safe.
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { ingestDocument } from "@/lib/rag/ingest";

const DOCS_DIR = path.join(process.cwd(), "content", "medical-docs");

function titleFromFilename(filename: string): string {
  const base = filename.replace(/\.(md|txt)$/i, "");
  return base
    .replace(/[-_]+/g, " ")
    .replace(/^demo /i, "")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

async function main() {
  const entries = await readdir(DOCS_DIR);
  const files = entries.filter((f) => /\.(md|txt)$/i.test(f));

  if (files.length === 0) {
    console.log(`No .md/.txt files found in ${DOCS_DIR}`);
    return;
  }

  for (const file of files) {
    const fullPath = path.join(DOCS_DIR, file);
    const content = await readFile(fullPath, "utf-8");
    const title = titleFromFilename(file);

    const result = await ingestDocument({ title, source: file, content });
    console.log(`Ingested "${title}" — ${result.chunkCount} chunk(s)`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Ingestion failed:", error);
    process.exit(1);
  });
