/**
 * Demo runner: reads examples/sample-notes.md, runs every tool against it,
 * and prints the real output. Run with `npm run build && npm run demo`.
 * The same output is pasted into the README demo section.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { makeFlashcards } from "./tools/flashcards.js";
import { makeQuiz } from "./tools/quiz.js";
import { summarizeNotes } from "./tools/summarize.js";
import { makeStudyPlan } from "./tools/studyPlan.js";
import { extractTerms } from "./lib/text.js";

const here = dirname(fileURLToPath(import.meta.url));
const notes = readFileSync(join(here, "..", "examples", "sample-notes.md"), "utf8");

console.log("=== make_flashcards (maxCards: 4) ===");
console.log(JSON.stringify(makeFlashcards({ notes, maxCards: 4 }), null, 2));

console.log("\n=== make_quiz (count: 3) ===");
console.log(JSON.stringify(makeQuiz({ notes, count: 3 }), null, 2));

console.log("\n=== summarize_notes (length: short) ===");
console.log(JSON.stringify(summarizeNotes({ notes, length: "short" }), null, 2));

console.log("\n=== make_study_plan (topics from the notes, 3 days, 45 min/day) ===");
const topics = extractTerms(notes).map((t) => t.term);
console.log(
  JSON.stringify(makeStudyPlan({ topics, days: 3, minutesPerDay: 45 }), null, 2),
);
