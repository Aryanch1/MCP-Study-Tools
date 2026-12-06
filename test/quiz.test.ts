import { describe, expect, it } from "vitest";
import { makeQuiz } from "../src/tools/quiz.js";
import { SAMPLE_NOTES } from "./fixtures.js";

describe("make_quiz", () => {
  it("generates the requested number of questions", () => {
    const result = makeQuiz({ notes: SAMPLE_NOTES, count: 3 });
    expect(result.count).toBe(3);
    expect(result.questions).toHaveLength(3);
  });

  it("marks the definition of the asked term as the correct choice", () => {
    const result = makeQuiz({ notes: SAMPLE_NOTES, count: 5 });
    for (const q of result.questions) {
      expect(q.choices[q.answerIndex]).toBe(q.correctAnswer);
      expect(q.question).toContain('"');
    }
  });

  it("gives every question four distinct choices and an explanation from the notes", () => {
    const result = makeQuiz({ notes: SAMPLE_NOTES, count: 4 });
    for (const q of result.questions) {
      expect(q.choices).toHaveLength(4);
      expect(new Set(q.choices).size).toBe(4);
      expect(q.explanation.length).toBeGreaterThan(10);
    }
  });

  it("produces an answer key matching the questions", () => {
    const result = makeQuiz({ notes: SAMPLE_NOTES, count: 2 });
    expect(result.answerKey).toHaveLength(2);
    expect(result.answerKey[0]).toMatch(/^1\. [A-D] — /);
  });

  it("is deterministic: the same notes produce the same quiz twice", () => {
    const first = makeQuiz({ notes: SAMPLE_NOTES, count: 4 });
    const second = makeQuiz({ notes: SAMPLE_NOTES, count: 4 });
    expect(second).toEqual(first);
  });

  it("returns an empty quiz when there are fewer than two terms", () => {
    const result = makeQuiz({ notes: "One lonely sentence about studying." });
    expect(result.count).toBe(0);
    expect(result.questions).toEqual([]);
  });
});
