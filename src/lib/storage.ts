"use client";

export const STORAGE_KEYS = {
  locale: "eng1000:locale",
  theme: "eng1000:theme",
  practice: "eng1000:practice",
  cards: "eng1000:cards",
  customCards: "eng1000:custom-cards",
  newPerDay: "eng1000:new-per-day",
  extraNew: "eng1000:extra-new",
  lessons: "eng1000:lessons",
} as const;

const CHANGE_EVENT = "eng1000:storage";

export function readJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: key }));
  } catch {
    // Storage may be full or disabled (private mode); progress is then kept only in memory.
  }
}

export function removeKey(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: key }));
  } catch {
    // ignore
  }
}

/** Subscribe to changes of our keys (same tab and other tabs). */
export function subscribeStorage(callback: () => void): () => void {
  const onCustom = () => callback();
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key.startsWith("eng1000:")) callback();
  };
  window.addEventListener(CHANGE_EVENT, onCustom);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onCustom);
    window.removeEventListener("storage", onStorage);
  };
}
