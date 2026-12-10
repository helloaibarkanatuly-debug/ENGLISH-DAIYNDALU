import { addDays } from "./date";

/** SM-2 spaced repetition state for one card. */
export type CardState = {
  ef: number;
  interval: number;
  reps: number;
  due: string;
  lapses: number;
  last: string;
  /** Date the card was first studied. */
  added: string;
};

export type Grade = 1 | 3 | 4 | 5;

export const GRADES: { grade: Grade; key: "again" | "hard" | "good" | "easy" }[] = [
  { grade: 1, key: "again" },
  { grade: 3, key: "hard" },
  { grade: 4, key: "good" },
  { grade: 5, key: "easy" },
];

/** A card counts as learned after two successful reviews in a row (interval ≥ 6 days). */
export function isLearned(state: CardState | undefined): boolean {
  return !!state && state.reps >= 2;
}

export function review(prev: CardState | undefined, grade: Grade, today: string): CardState {
  const ef0 = prev?.ef ?? 2.5;
  let reps = prev?.reps ?? 0;
  let interval = prev?.interval ?? 0;
  let lapses = prev?.lapses ?? 0;

  if (grade < 3) {
    reps = 0;
    interval = 1;
    lapses += 1;
  } else {
    if (reps === 0) interval = grade === 5 ? 4 : 1;
    else if (reps === 1) interval = grade === 3 ? 3 : 6;
    else interval = Math.round(interval * ef0 * (grade === 3 ? 0.8 : grade === 5 ? 1.3 : 1));
    interval = Math.max(1, interval);
    reps += 1;
  }

  const ef = Math.max(1.3, ef0 + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)));

  return {
    ef: Math.round(ef * 100) / 100,
    interval,
    reps,
    due: addDays(today, interval),
    lapses,
    last: today,
    added: prev?.added ?? today,
  };
}
