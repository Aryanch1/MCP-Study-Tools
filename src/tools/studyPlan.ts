export interface StudyPlanDay {
  day: number;
  focus: string[];
  review: string[];
  minutes: number;
  tasks: string[];
}

export interface MakeStudyPlanInput {
  topics: string[];
  days: number;
  minutesPerDay?: number;
  includeReview?: boolean;
}

export interface MakeStudyPlanResult {
  totalDays: number;
  totalTopics: number;
  minutesPerDay: number;
  plan: StudyPlanDay[];
}

/**
 * Split topics across the available days, in order, as evenly as possible.
 * When review is enabled (the default), every day after the first opens
 * with a review slot covering the previous day's topics, and the final
 * day adds a full review of everything covered so far when it has room.
 */
export function makeStudyPlan(input: MakeStudyPlanInput): MakeStudyPlanResult {
  const topics = input.topics.map((t) => t.trim()).filter(Boolean);
  const days = Math.max(1, Math.floor(input.days));
  const minutesPerDay = Math.max(10, input.minutesPerDay ?? 60);
  const includeReview = input.includeReview ?? true;

  // Even distribution: earlier days take the remainder, one extra topic each.
  const base = Math.floor(topics.length / days);
  const remainder = topics.length % days;
  const chunks: string[][] = [];
  let cursor = 0;
  for (let d = 0; d < days; d++) {
    const size = base + (d < remainder ? 1 : 0);
    chunks.push(topics.slice(cursor, cursor + size));
    cursor += size;
  }

  const plan: StudyPlanDay[] = chunks.map((focus, i) => {
    const review: string[] = [];
    if (includeReview && i > 0) review.push(...chunks[i - 1]);
    if (includeReview && i === days - 1 && days > 1) {
      for (const earlier of chunks.slice(0, -1).flat()) {
        if (!review.includes(earlier)) review.push(earlier);
      }
    }

    const reviewMinutes = review.length > 0 ? Math.round(minutesPerDay * 0.25) : 0;
    const focusMinutes = minutesPerDay - reviewMinutes;
    const tasks: string[] = [];
    if (review.length > 0) {
      tasks.push(`Review (${reviewMinutes} min): ${review.join(", ")}`);
    }
    if (focus.length > 0) {
      tasks.push(
        `Learn (${focusMinutes} min): ${focus.join(", ")} — read the notes, make flashcards, then close the notes and recall each idea aloud.`,
      );
      tasks.push("Self check: answer two practice questions per topic before stopping.");
    } else {
      tasks.push("Catch up: finish anything unfinished and re-run the full review.");
    }

    return { day: i + 1, focus, review, minutes: minutesPerDay, tasks };
  });

  return { totalDays: days, totalTopics: topics.length, minutesPerDay, plan };
}
