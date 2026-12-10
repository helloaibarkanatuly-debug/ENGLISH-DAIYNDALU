"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useClientValue } from "./client";
import { addPracticeSeconds, type Activity } from "./practice";
import { isRecorderSupported, isSecure } from "./speech";
import { readJSON, subscribeStorage, writeJSON } from "./storage";

const SSR = "\u0000ssr";

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** JSON value in localStorage, kept in sync across components and tabs. */
export function useStored<T>(key: string, fallback: T) {
  const [initial] = useState(fallback);
  const raw = useSyncExternalStore(
    subscribeStorage,
    () => readRaw(key),
    () => SSR,
  );
  const ready = raw !== SSR;

  const value = useMemo<T>(() => {
    if (raw === SSR || raw === null) return initial;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return initial;
    }
  }, [raw, initial]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      const current = readJSON<T>(key, initial);
      const resolved = typeof next === "function" ? (next as (p: T) => T)(current) : next;
      writeJSON(key, resolved);
    },
    [key, initial],
  );

  return [value, update, ready] as const;
}

const IDLE_LIMIT_MS = 2 * 60 * 1000;
const FLUSH_EVERY = 10;

/**
 * Counts practice time while the page is visible and the user has been active
 * (pointer, keyboard, touch, audio playback) during the last two minutes.
 */
export function usePracticeTimer(activity: Activity) {
  const [seconds, setSeconds] = useState(0);
  const [active, setActive] = useState(true);
  const lastActivity = useRef(0);
  const pending = useRef(0);

  useEffect(() => {
    const mark = () => {
      lastActivity.current = Date.now();
    };
    mark();
    const flush = () => {
      if (pending.current > 0) {
        addPracticeSeconds(activity, pending.current);
        pending.current = 0;
      }
    };
    const events = ["pointerdown", "keydown", "touchstart", "scroll", "input"] as const;
    events.forEach((e) => window.addEventListener(e, mark, { passive: true }));

    const tick = window.setInterval(() => {
      const mediaPlaying =
        (typeof window.speechSynthesis !== "undefined" && window.speechSynthesis.speaking) ||
        Array.from(document.querySelectorAll("audio,video")).some(
          (el) => !(el as HTMLMediaElement).paused,
        ) ||
        document.body.dataset.practicePlaying === "1";
      if (mediaPlaying) mark();
      const isActive =
        document.visibilityState === "visible" && Date.now() - lastActivity.current < IDLE_LIMIT_MS;
      setActive(isActive);
      if (!isActive) return;
      setSeconds((s) => s + 1);
      pending.current += 1;
      if (pending.current >= FLUSH_EVERY) flush();
    }, 1000);

    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
      else mark();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);

    return () => {
      window.clearInterval(tick);
      events.forEach((e) => window.removeEventListener(e, mark));
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [activity]);

  return { seconds, active };
}

export type RecorderError = "unsupported" | "insecure" | "denied" | null;

/** Microphone recording via MediaRecorder. Keeps the last recording as an object URL. */
export function useRecorder() {
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<RecorderError>(null);
  const supported = useClientValue(isRecorderSupported, true);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  const start = useCallback(async () => {
    if (!isRecorderSupported()) {
      setError(isSecure() ? "unsupported" : "insecure");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        const url = URL.createObjectURL(blob);
        urlRef.current = url;
        setAudioUrl(url);
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setRecording(false);
      };
      recorderRef.current = recorder;
      recorder.start();
      setError(null);
      setRecording(true);
    } catch {
      setError(isSecure() ? "denied" : "insecure");
      setRecording(false);
    }
  }, []);

  const stop = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  }, []);

  const clear = useCallback(() => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setAudioUrl(null);
  }, []);

  return { recording, audioUrl, error, supported, start, stop, clear };
}
