import { splitSentences, tokenize } from "../lib/text.js";

export type SummaryLength = "short" | "medium" | "long";

export interface SummarizeNotesInput {
  notes: string;
  length?: SummaryLength;
}

export interface SummarizeNotesResult {
  length: SummaryLength;
  sentenceCount: number;
  summary: string;
  keyTerms: string[];
}

const TARGET_FRACTION: Record<SummaryLength, number> = {
  short: 0.15,
  medium: 0.3,
  long: 0.5,
};
const MIN_SENTENCES: Record<SummaryLength, number> = { short: 2, medium: 4, long: 6 };
const MAX_SENTENCES: Record<SummaryLength, number> = { short: 4, medium: 8, long: 14 };

/**
 * Extractive summary: score every sentence by the normalised frequency of
 * the content words it contains (words that repeat across the notes are
 * treated as topical), keep the top sentences, and restore the original
 * reading order. Fully deterministic.
 */
export function summarizeNotes(input: SummarizeNotesInput): SummarizeNotesResult {
  const length = input.length ?? "medium";
  const sentences = splitSentences(input.notes);
  if (sentences.length === 0) {
    return { length, sentenceCount: 0, summary: "", keyTerms: [] };
  }

  const frequency = new Map<string, number>();
  for (const word of tokenize(input.notes)) {
    frequency.set(word, (frequency.get(word) ?? 0) + 1);
  }
  const maxFreq = Math.max(1, ...frequency.values());

  const scored = sentences.map((sentence, index) => {
    const words = tokenize(sentence);
    const raw = words.reduce(
      (sum, w) => sum + (frequency.get(w) ?? 0) / maxFreq,
      0,
    );
    // Mild preference for earlier sentences on ties (topic sentences lead).
    return { sentence, index, score: raw / Math.max(1, words.length) + 1 / (index + 10) };
  });

  const target = Math.max(
    MIN_SENTENCES[length],
    Math.min(
      MAX_SENTENCES[length],
      Math.round(sentences.length * TARGET_FRACTION[length]),
    ),
  );
  const picked = [...scored]
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, Math.min(target, sentences.length))
    .sort((a, b) => a.index - b.index);

  const keyTerms = [...frequency.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([word]) => word);

  return {
    length,
    sentenceCount: picked.length,
    summary: picked.map((p) => p.sentence).join(" "),
    keyTerms,
  };
}
