"use client";

/* Thin wrappers around the Web Speech API (synthesis + recognition). */

export function isTTSSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance !== "undefined"
  );
}

const PREFERRED_VOICES = [
  "Google US English",
  "Microsoft Aria",
  "Microsoft Jenny",
  "Microsoft Guy",
  "Samantha",
  "Alex",
];

let voiceCache: SpeechSynthesisVoice | null = null;

export function getEnglishVoice(): SpeechSynthesisVoice | null {
  if (!isTTSSupported()) return null;
  if (voiceCache) return voiceCache;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const us = voices.filter((v) => v.lang.replace("_", "-").toLowerCase() === "en-us");
  const byName = (list: SpeechSynthesisVoice[]) =>
    PREFERRED_VOICES.map((name) => list.find((v) => v.name.includes(name))).find(Boolean) ?? null;
  voiceCache =
    byName(us) ??
    us.find((v) => v.localService) ??
    us[0] ??
    voices.find((v) => v.lang.toLowerCase().startsWith("en")) ??
    null;
  return voiceCache;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  window.speechSynthesis.addEventListener?.("voiceschanged", () => {
    voiceCache = null;
    getEnglishVoice();
  });
}

export type SpeakOptions = {
  rate?: number;
  onEnd?: () => void;
};

export function speak(text: string, { rate = 1, onEnd }: SpeakOptions = {}): void {
  if (!isTTSSupported()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = rate;
  const voice = getEnglishVoice();
  if (voice) utterance.voice = voice;
  let finished = false;
  const done = () => {
    if (finished) return;
    finished = true;
    onEnd?.();
  };
  utterance.onend = done;
  utterance.onerror = done;
  // Chrome sometimes ignores speak() right after cancel(); a tiny delay avoids it.
  window.setTimeout(() => synth.speak(utterance), 30);
}

export function stopSpeaking(): void {
  if (isTTSSupported()) window.speechSynthesis.cancel();
}

/* ---------- Speech recognition ---------- */

export type RecognitionAlternative = { transcript: string; confidence: number };
export type RecognitionResultEvent = {
  resultIndex: number;
  results: ArrayLike<ArrayLike<RecognitionAlternative> & { isFinal: boolean }>;
};
export type RecognitionErrorEvent = { error: string };

export interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onerror: ((e: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

type RecognitionCtor = new () => BrowserSpeechRecognition;

export function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isRecorderSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.MediaRecorder !== "undefined" &&
    !!navigator.mediaDevices?.getUserMedia
  );
}

export function isSecure(): boolean {
  return typeof window !== "undefined" && window.isSecureContext;
}
