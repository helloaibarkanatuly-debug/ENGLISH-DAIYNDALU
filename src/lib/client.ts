"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/**
 * Reads a browser-only value (feature detection, today's date…) without a hydration mismatch:
 * the server snapshot is used during SSR and hydration, the real value right after.
 */
export function useClientValue<T extends string | number | boolean | null>(read: () => T, serverValue: T): T {
  return useSyncExternalStore(noopSubscribe, read, () => serverValue);
}

/** Marks that audio/video is playing in an iframe so the practice timer keeps counting. */
export function setPracticePlaying(on: boolean): void {
  if (typeof document === "undefined") return;
  if (on) document.body.dataset.practicePlaying = "1";
  else delete document.body.dataset.practicePlaying;
}
