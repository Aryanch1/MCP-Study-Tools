import { describe, expect, it } from "vitest";
import { summarizeNotes } from "../src/tools/summarize.js";
import { SAMPLE_NOTES } from "./fixtures.js";

describe("summarize_notes", () => {
  it("returns a non-empty summary with key terms for real notes", () => {
    const result = summarizeNotes({ notes: SAMPLE_NOTES });
    expect(result.summary.length).toBeGreaterThan(40);
    expect(result.sentenceCount).toBeGreaterThan(0);
    expect(result.keyTerms.length).toBeGreaterThan(0);
    expect(result.keyTerms).toContain("photosynthesis");
  });

  it("keeps summary sentences in their original order", () => {
    const result = summarizeNotes({ notes: SAMPLE_NOTES, length: "long" });
    const positions = result.summary
      .split(/(?<=[.!?])\s+/)
      .map((s) => SAMPLE_NOTES.indexOf(s.slice(0, 30)));
    const sorted = [...positions].sort((a, b) => a - b);
    expect(positions).toEqual(sorted);
  });

  it("makes long summaries at least as long as short ones", () => {
    const short = summarizeNotes({ notes: SAMPLE_NOTES, length: "short" });
    const long = summarizeNotes({ notes: SAMPLE_NOTES, length: "long" });
    expect(long.sentenceCount).toBeGreaterThanOrEqual(short.sentenceCount);
  });

  it("handles empty input gracefully", () => {
    const result = summarizeNotes({ notes: "   " });
    expect(result.summary).toBe("");
    expect(result.sentenceCount).toBe(0);
  });
});
