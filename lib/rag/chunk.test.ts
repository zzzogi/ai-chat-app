import { describe, expect, it } from "vitest";
import { chunkText } from "./chunk";

describe("chunkText", () => {
  it("returns an empty array for empty or whitespace-only input", () => {
    expect(chunkText("")).toEqual([]);
    expect(chunkText("   \n\n  ")).toEqual([]);
  });

  it("returns the whole text as a single chunk when under the size limit", () => {
    const text = "A short paragraph about general wellness.";
    expect(chunkText(text, { chunkSize: 700 })).toEqual([text]);
  });

  it("collapses internal whitespace/newlines", () => {
    const text = "Line one.\n\n\nLine   two.";
    expect(chunkText(text)).toEqual(["Line one. Line two."]);
  });

  it("splits long text into multiple chunks, each within the size bound", () => {
    const sentence = "This is one sentence about general health topics. ";
    const longText = sentence.repeat(40); // ~2000 chars
    const chunks = chunkText(longText, { chunkSize: 300, overlap: 50 });

    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(300);
    }
  });

  it("overlaps consecutive chunks so a boundary fact isn't lost", () => {
    const sentence = "This is one sentence about general health topics. ";
    const longText = sentence.repeat(40);
    const chunks = chunkText(longText, { chunkSize: 300, overlap: 50 });

    for (let i = 1; i < chunks.length; i++) {
      const prevTail = chunks[i - 1].slice(-30);
      expect(chunks[i].includes(prevTail.slice(-15))).toBe(true);
    }
  });

  it("hard-splits a single sentence longer than the chunk size", () => {
    const longWord = "a".repeat(1000);
    const chunks = chunkText(longWord, { chunkSize: 300, overlap: 20 });

    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(300);
    }
  });
});
