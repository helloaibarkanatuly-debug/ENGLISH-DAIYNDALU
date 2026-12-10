"use client";

import { addDays, dateKey } from "./date";
import { readJSON, STORAGE_KEYS, writeJSON } from "./storage";

export const ACTIVITIES = [
  "course",
  "sounds",
  "shadowing",
  "dictation",
  "flashcards",
  "reading",
] as const;

export type Activity = (typeof ACTIVITIES)[number];

export type PracticeData = {
  totalSeconds: number;
  days: Record<string, number>;
  byActivity: Partial<Record<Activity, number>>;
};

export const EMPTY_PRACTICE: PracticeData = {
  totalSeconds: 0,
  days: {},
  byActivity: {},
};

/** Minimum seconds per day for the day to count toward the streak. */
export const STREAK_MIN_SECONDS = 60;

export function getPractice(): PracticeData {
  const data = readJSON<PracticeData>(STORAGE_KEYS.practice, EMPTY_PRACTICE);
  return {
    totalSeconds: data.totalSeconds ?? 0,
    days: data.days ?? {},
    byActivity: data.byActivity ?? {},
  };
}

export function addPracticeSeconds(activity: Activity, seconds: number): void {
  if (seconds <= 0) return;
  const data = getPractice();
  const today = dateKey();
  data.totalSeconds += seconds;
  data.days[today] = (data.days[today] ?? 0) + seconds;
  data.byActivity[activity] = (data.byActivity[activity] ?? 0) + seconds;
  writeJSON(STORAGE_KEYS.practice, data);
}

export function currentStreak(days: Record<string, number>): number {
  const today = dateKey();
  let cursor = (days[today] ?? 0) >= STREAK_MIN_SECONDS ? today : addDays(today, -1);
  let streak = 0;
  while ((days[cursor] ?? 0) >= STREAK_MIN_SECONDS) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function bestStreak(days: Record<string, number>): number {
  const keys = Object.keys(days)
    .filter((k) => days[k] >= STREAK_MIN_SECONDS)
    .sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const k of keys) {
    run = prev && addDays(prev, 1) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return best;
}
