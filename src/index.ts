#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { makeFlashcards } from "./tools/flashcards.js";
import { makeQuiz } from "./tools/quiz.js";
import { summarizeNotes } from "./tools/summarize.js";
import { makeStudyPlan } from "./tools/studyPlan.js";

function asText(value: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }],
  };
}

const server = new McpServer({ name: "mcp-study-tools", version: "1.0.0" });

server.registerTool(
  "make_flashcards",
  {
    title: "Make Flashcards",
    description:
      "Turn study notes into flashcards. Extracts 'Term: definition' pairs, markdown heading sections, and explicit Q:/A: pairs from the notes text.",
    inputSchema: {
      notes: z.string().min(1).describe("The raw study notes text."),
      maxCards: z
        .number()
        .int()
        .min(1)
        .max(200)
        .optional()
        .describe("Maximum number of flashcards to return (default 50)."),
    },
  },
  async ({ notes, maxCards }) => asText(makeFlashcards({ notes, maxCards })),
);

server.registerTool(
  "make_quiz",
  {
    title: "Make Quiz",
    description:
      "Generate a multiple choice quiz from study notes. Questions are built from the term/definition pairs in the notes and come with an answer key and explanations taken from the source sentences.",
    inputSchema: {
      notes: z.string().min(1).describe("The raw study notes text."),
      count: z
        .number()
        .int()
        .min(1)
        .max(50)
        .optional()
        .describe("Number of questions to generate (default 5)."),
    },
  },
  async ({ notes, count }) => asText(makeQuiz({ notes, count })),
);

server.registerTool(
  "summarize_notes",
  {
    title: "Summarize Notes",
    description:
      "Produce an extractive summary of study notes: the most topical sentences, in their original order, plus the key terms. Length is short, medium, or long.",
    inputSchema: {
      notes: z.string().min(1).describe("The raw study notes text."),
      length: z
        .enum(["short", "medium", "long"])
        .optional()
        .describe("Summary length (default medium)."),
    },
  },
  async ({ notes, length }) => asText(summarizeNotes({ notes, length })),
);

server.registerTool(
  "make_study_plan",
  {
    title: "Make Study Plan",
    description:
      "Split a list of topics across a number of study days into a day by day plan, with review slots for earlier topics and a per day time budget.",
    inputSchema: {
      topics: z
        .array(z.string().min(1))
        .min(1)
        .describe("Topics to cover, in the order they should be studied."),
      days: z.number().int().min(1).max(90).describe("Number of study days available."),
      minutesPerDay: z
        .number()
        .int()
        .min(10)
        .max(600)
        .optional()
        .describe("Study minutes available per day (default 60)."),
      includeReview: z
        .boolean()
        .optional()
        .describe("Add review slots for earlier topics (default true)."),
    },
  },
  async ({ topics, days, minutesPerDay, includeReview }) =>
    asText(makeStudyPlan({ topics, days, minutesPerDay, includeReview })),
);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("mcp-study-tools server running on stdio");
}

main().catch((error: unknown) => {
  console.error("Fatal error starting mcp-study-tools:", error);
  process.exit(1);
});
