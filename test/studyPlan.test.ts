import { describe, expect, it } from "vitest";
import { makeStudyPlan } from "../src/tools/studyPlan.js";

const TOPICS = ["Fractions", "Decimals", "Percentages", "Ratios", "Algebra Basics", "Geometry"];

describe("make_study_plan", () => {
  it("covers every topic exactly once across the plan", () => {
    const result = makeStudyPlan({ topics: TOPICS, days: 3 });
    const covered = result.plan.flatMap((d) => d.focus);
    expect(covered.sort()).toEqual([...TOPICS].sort());
    expect(result.totalTopics).toBe(TOPICS.length);
    expect(result.totalDays).toBe(3);
  });

  it("distributes topics as evenly as possible", () => {
    const result = makeStudyPlan({ topics: TOPICS.slice(0, 5), days: 2 });
    expect(result.plan.map((d) => d.focus.length)).toEqual([3, 2]);
  });

  it("adds a review slot for the previous day from day two onward", () => {
    const result = makeStudyPlan({ topics: TOPICS, days: 3 });
    expect(result.plan[0].review).toEqual([]);
    expect(result.plan[1].review).toEqual(result.plan[0].focus);
    expect(result.plan[2].review).toContain(TOPICS[0]);
  });

  it("omits review slots when includeReview is false", () => {
    const result = makeStudyPlan({ topics: TOPICS, days: 3, includeReview: false });
    for (const day of result.plan) expect(day.review).toEqual([]);
  });

  it("uses the requested minutes per day on every day", () => {
    const result = makeStudyPlan({ topics: TOPICS, days: 2, minutesPerDay: 45 });
    expect(result.minutesPerDay).toBe(45);
    for (const day of result.plan) {
      expect(day.minutes).toBe(45);
      expect(day.tasks.length).toBeGreaterThan(0);
    }
  });

  it("handles more days than topics without dropping days", () => {
    const result = makeStudyPlan({ topics: ["Only Topic"], days: 3 });
    expect(result.plan).toHaveLength(3);
    expect(result.plan.flatMap((d) => d.focus)).toEqual(["Only Topic"]);
  });
});
