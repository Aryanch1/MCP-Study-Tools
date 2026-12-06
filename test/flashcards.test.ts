import { describe, expect, it } from "vitest";
import { makeFlashcards } from "../src/tools/flashcards.js";
import { SAMPLE_NOTES } from "./fixtures.js";

describe("make_flashcards", () => {
  it("extracts term/definition pairs as term cards", () => {
    const result = makeFlashcards({ notes: SAMPLE_NOTES });
    const chlorophyll = result.flashcards.find((c) => c.front === "Chlorophyll");
    expect(chlorophyll).toBeDefined();
    expect(chlorophyll?.kind).toBe("term");
    expect(chlorophyll?.back).toContain("green pigment");
  });

  it("extracts explicit Q/A pairs as qa cards", () => {
    const result = makeFlashcards({ notes: SAMPLE_NOTES });
    const qa = result.flashcards.find((c) => c.kind === "qa");
    expect(qa?.front).toContain("What does chlorophyll absorb?");
    expect(qa?.back).toContain("absorbs sunlight");
  });

  it("creates a card from a markdown heading section", () => {
    const result = makeFlashcards({ notes: SAMPLE_NOTES });
    const headingCard = result.flashcards.find((c) => c.front === "Photosynthesis");
    expect(headingCard).toBeDefined();
    expect(headingCard?.back).toContain("convert sunlight");
  });

  it("respects maxCards", () => {
    const result = makeFlashcards({ notes: SAMPLE_NOTES, maxCards: 2 });
    expect(result.count).toBe(2);
    expect(result.flashcards).toHaveLength(2);
  });

  it("returns no cards for notes with no extractable structure", () => {
    const result = makeFlashcards({ notes: "Just a plain sentence with nothing in it." });
    expect(result.count).toBe(0);
  });

  it("deduplicates a term that appears twice", () => {
    const notes = "Osmosis: the movement of water across a membrane.\nOsmosis: the movement of water across a membrane.";
    const result = makeFlashcards({ notes });
    expect(result.flashcards.filter((c) => c.front === "Osmosis")).toHaveLength(1);
  });
});
