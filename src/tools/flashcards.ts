import {
  extractQuestionAnswers,
  extractTerms,
  type TermDefinition,
} from "../lib/text.js";

export interface Flashcard {
  front: string;
  back: string;
  kind: "term" | "qa";
  source: string;
}

export interface MakeFlashcardsInput {
  notes: string;
  maxCards?: number;
}

export interface MakeFlashcardsResult {
  count: number;
  flashcards: Flashcard[];
}

/**
 * Build flashcards from notes text.
 * Term/definition pairs become "term -> definition" cards and explicit
 * Q/A pairs become "question -> answer" cards. Term cards come first,
 * in the order they appear in the notes, then Q/A cards.
 */
export function makeFlashcards(input: MakeFlashcardsInput): MakeFlashcardsResult {
  const maxCards = Math.max(1, Math.min(input.maxCards ?? 50, 200));

  const termCards: Flashcard[] = extractTerms(input.notes).map(
    (pair: TermDefinition) => ({
      front: pair.term,
      back: pair.definition,
      kind: "term" as const,
      source: pair.source,
    }),
  );

  const qaCards: Flashcard[] = extractQuestionAnswers(input.notes).map((qa) => ({
    front: qa.question,
    back: qa.answer,
    kind: "qa" as const,
    source: qa.source,
  }));

  const flashcards = [...termCards, ...qaCards].slice(0, maxCards);
  return { count: flashcards.length, flashcards };
}
