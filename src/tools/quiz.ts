import {
  extractTerms,
  seededShuffle,
  splitSentences,
  type TermDefinition,
} from "../lib/text.js";

export interface QuizQuestion {
  question: string;
  choices: string[];
  /** Index into `choices` of the correct answer. */
  answerIndex: number;
  correctAnswer: string;
  explanation: string;
}

export interface MakeQuizInput {
  notes: string;
  count?: number;
}

export interface MakeQuizResult {
  count: number;
  questions: QuizQuestion[];
  answerKey: string[];
}

function explanationFor(term: TermDefinition, notes: string): string {
  const needle = term.term.toLowerCase();
  const sentence = splitSentences(notes).find((s) =>
    s.toLowerCase().includes(needle),
  );
  return sentence ?? `${term.term}: ${term.definition}`;
}

/**
 * Build a multiple choice quiz from the term/definition pairs in notes.
 * Each question asks for the definition of one term; the three distractors
 * are definitions of other terms from the same notes, chosen with a
 * deterministic seeded shuffle so repeated runs give the same quiz.
 * Falls back gracefully: with fewer than two terms there is no quiz.
 */
export function makeQuiz(input: MakeQuizInput): MakeQuizResult {
  const terms = extractTerms(input.notes);
  const requested = Math.max(1, Math.min(input.count ?? 5, 50));
  if (terms.length < 2) return { count: 0, questions: [], answerKey: [] };

  const questions: QuizQuestion[] = [];
  for (const term of terms.slice(0, requested)) {
    const others = terms.filter((t) => t.term !== term.term);
    const distractors = seededShuffle(
      others.map((t) => t.definition),
      `distractors:${term.term}`,
    ).slice(0, 3);
    const choices = seededShuffle(
      [term.definition, ...distractors],
      `choices:${term.term}`,
    );
    questions.push({
      question: `Which statement best defines "${term.term}"?`,
      choices,
      answerIndex: choices.indexOf(term.definition),
      correctAnswer: term.definition,
      explanation: explanationFor(term, input.notes),
    });
  }

  return {
    count: questions.length,
    questions,
    answerKey: questions.map(
      (q, i) => `${i + 1}. ${String.fromCharCode(65 + q.answerIndex)} — ${q.correctAnswer}`,
    ),
  };
}
