import { describe, expect, it } from "vitest";
import { makeFlashcards } from "../src/tools/flashcards.js";
import { makeQuiz } from "../src/tools/quiz.js";
import { summarizeNotes } from "../src/tools/summarize.js";
import { makeStudyPlan } from "../src/tools/studyPlan.js";
import { extractTerms } from "../src/lib/text.js";

export const SAMPLE_NOTES = `# Photosynthesis

Photosynthesis is the process plants use to convert sunlight, water, and carbon dioxide into oxygen and glucose. Photosynthesis takes place mainly in the leaves of plants, inside organelles called chloroplasts.

Chlorophyll: the green pigment in chloroplasts that absorbs sunlight for photosynthesis.
Glucose: a simple sugar produced by photosynthesis that plants use as an energy source.
Chloroplast: the organelle inside plant cells where photosynthesis happens.
Stomata: tiny openings on leaves that let carbon dioxide in and oxygen out.
Photosynthesis: the process by which plants convert sunlight, water, and carbon dioxide into oxygen and glucose.

Q: What does chlorophyll absorb?
A: Chlorophyll absorbs sunlight, mainly in the blue and red parts of the spectrum.
`;
