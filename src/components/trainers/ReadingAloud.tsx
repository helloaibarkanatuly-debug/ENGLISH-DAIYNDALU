"use client";

import { Mic, PencilLine, RotateCcw, SkipForward, Square } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { Notice } from "@/components/Notice";
import { SpeakButton } from "@/components/SpeakButton";
import { DiffLegend, WordDiff } from "@/components/WordDiff";
import { compareWords, scoreOf, type WordResult } from "@/lib/compare";
import { poolFor } from "@/lib/sentences";
import {
  getRecognitionCtor,
  isSecure,
  stopSpeaking,
  type BrowserSpeechRecognition,
} from "@/lib/speech";
import { useClientValue } from "@/lib/client";
import { TextPicker } from "./TextPicker";

type RecError = "unsupported" | "insecure" | "denied" | "noSpeech" | "network" | null;

export function ReadingAloud() {
  const t = useTranslations("reading");
  const tc = useTranslations("common");
  const tu = useTranslations("unsupported");
  const locale = useLocale();

  const [textId, setTextId] = useState("all");
  const [index, setIndex] = useState(0);
  const [customText, setCustomText] = useState("");
  const [custom, setCustom] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [heard, setHeard] = useState<string | null>(null);
  const [result, setResult] = useState<WordResult[] | null>(null);
  const [error, setError] = useState<RecError>(null);
  const supported = useClientValue(() => !!getRecognitionCtor(), true);
  const recRef = useRef<BrowserSpeechRecognition | null>(null);

  const pool = useMemo(() => poolFor(textId), [textId]);
  const poolSentence = pool[index % pool.length];
  const target = custom ?? poolSentence.en;
  const translation = custom ? null : poolSentence[locale];

  useEffect(() => {
    return () => {
      recRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  const reset = () => {
    recRef.current?.abort();
    setListening(false);
    setInterim("");
    setHeard(null);
    setResult(null);
    setError(null);
  };

  const start = () => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;
    if (!isSecure()) {
      setError("insecure");
      return;
    }
    stopSpeaking();
    reset();
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 5;

    let finals: string[] = [];
    let best: WordResult[] | null = null;
    let bestText = "";
    let bestScore = -1;

    rec.onresult = (e) => {
      let interimText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) {
          // Pick the alternative that matches the target best.
          const alternatives = Array.from({ length: res.length }, (_, k) => res[k].transcript);
          const prefix = finals.join(" ");
          for (const alt of alternatives) {
            const candidate = `${prefix} ${alt}`.trim();
            const r = compareWords(target, candidate);
            const s = scoreOf(r);
            if (s > bestScore) {
              bestScore = s;
              best = r;
              bestText = candidate;
            }
          }
          finals = bestText ? [bestText] : [...finals, alternatives[0] ?? ""];
        } else {
          interimText += res[0]?.transcript ?? "";
        }
      }
      setInterim(`${finals.join(" ")} ${interimText}`.trim());
    };

    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed" || e.error === "audio-capture") {
        setError("denied");
      } else if (e.error === "no-speech") {
        setError("noSpeech");
      } else if (e.error === "network") {
        setError("network");
      }
    };

    rec.onend = () => {
      setListening(false);
      setInterim("");
      if (best) {
        setResult(best);
        setHeard(bestText);
      }
      recRef.current = null;
    };

    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  };

  const stop = () => recRef.current?.stop();

  const next = () => {
    reset();
    setCustom(null);
    setIndex((i) => (i + 1) % pool.length);
  };

  const changeText = (id: string) => {
    reset();
    setCustom(null);
    setTextId(id);
    setIndex(0);
  };

  const score = result ? scoreOf(result) : null;
  const toPractice = result?.filter((r) => r.status === "wrong" || r.status === "missing") ?? [];

  const errorMessage =
    error === "denied"
      ? tu("micDenied")
      : error === "insecure"
        ? tu("insecure")
        : error === "noSpeech"
          ? tu("noSpeech")
          : error === "network"
            ? tu("network")
            : null;

  if (!supported) {
    return (
      <div className="space-y-6">
        <Notice title={tu("title")}>{tu("recognition")}</Notice>
        <div className="rounded-3xl border border-line bg-card p-6">
          <p lang="en" className="text-2xl font-semibold">
            {target}
          </p>
          {translation && <p className="mt-2 text-muted">{translation}</p>}
          <div className="mt-4 flex gap-2">
            <SpeakButton text={target} label={t("listenFirst")} className="px-4">
              {t("listenFirst")}
            </SpeakButton>
            <button
              type="button"
              onClick={next}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 font-semibold hover:border-brand"
            >
              <SkipForward className="h-5 w-5" />
              {t("next")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="min-w-0 space-y-5">
        <TextPicker value={textId} onChange={changeText} />

        <section className="rounded-3xl border border-line bg-card p-5 md:p-7">
          {!custom && (
            <p className="text-sm text-muted">
              {tc("sentenceOf", { current: (index % pool.length) + 1, total: pool.length })}
            </p>
          )}
          <p lang="en" className="mt-3 text-2xl font-semibold leading-snug md:text-3xl">
            {target}
          </p>
          {translation && <p className="mt-2 text-lg text-muted">{translation}</p>}

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {listening ? (
              <button
                type="button"
                onClick={stop}
                className="recording-pulse inline-flex h-14 items-center gap-2 rounded-2xl bg-bad px-6 text-lg font-bold text-white"
              >
                <Square className="h-5 w-5" />
                {t("stop")}
              </button>
            ) : (
              <button
                type="button"
                onClick={start}
                className="inline-flex h-14 items-center gap-2 rounded-2xl bg-brand px-6 text-lg font-bold text-white hover:bg-brand-strong dark:text-bg"
              >
                <Mic className="h-6 w-6" />
                {result ? t("tryAgain") : t("start")}
              </button>
            )}
            <SpeakButton text={target} label={t("listenFirst")} className="h-14 px-4">
              {t("listenFirst")}
            </SpeakButton>
            <SpeakButton text={target} rate={0.7} label={tc("listenSlow")} className="h-14 px-4">
              {tc("listenSlow")}
            </SpeakButton>
            <button
              type="button"
              onClick={next}
              className="inline-flex h-14 items-center gap-2 rounded-2xl border border-line px-4 font-semibold hover:border-brand"
            >
              <SkipForward className="h-5 w-5" />
              {t("next")}
            </button>
          </div>

          {listening && (
            <p className="mt-4 text-brand-strong" aria-live="polite">
              {t("listening")}
              {interim && <span className="mt-1 block text-lg text-fg" lang="en">“{interim}”</span>}
            </p>
          )}

          {errorMessage && (
            <div className="mt-4">
              <Notice>{errorMessage}</Notice>
            </div>
          )}

          {result && (
            <div className="mt-6 space-y-4 border-t border-line pt-5" aria-live="polite">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`font-semibold ${
                    score === 100 ? "text-ok" : (score ?? 0) >= 70 ? "text-brand-strong" : "text-bad"
                  }`}
                >
                  {score === 100 ? t("perfect") : (score ?? 0) >= 70 ? t("good") : t("needsWork")}
                </span>
                <span className="text-lg font-extrabold">{tc("score", { value: score ?? 0 })}</span>
              </div>
              <WordDiff results={result} />
              <DiffLegend />
              {heard && (
                <p className="text-sm text-muted">
                  {t("youSaid")}: <span lang="en">“{heard}”</span>
                </p>
              )}
              {toPractice.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {toPractice.map((r, i) => (
                    <SpeakButton key={`${r.word}-${i}`} text={r.word} rate={0.8} label={r.word} size="sm" className="px-2.5">
                      <span lang="en">{r.word}</span>
                    </SpeakButton>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-fg"
              >
                <RotateCcw className="h-4 w-4" />
                {tc("reset")}
              </button>
            </div>
          )}
        </section>

        <form
          className="rounded-2xl border border-line bg-card p-5"
          onSubmit={(e) => {
            e.preventDefault();
            const value = customText.trim();
            if (!value) return;
            reset();
            setCustom(value);
          }}
        >
          <label className="block">
            <span className="mb-2 flex items-center gap-2 font-semibold">
              <PencilLine className="h-5 w-5 text-brand" />
              {t("custom")}
            </span>
            <textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              rows={2}
              lang="en"
              placeholder={t("customPlaceholder")}
              className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 outline-none focus:border-brand"
            />
          </label>
          <button
            type="submit"
            disabled={!customText.trim()}
            className="mt-3 rounded-xl bg-brand px-4 py-2 font-semibold text-white hover:bg-brand-strong disabled:opacity-40 dark:text-bg"
          >
            {t("useCustom")}
          </button>
        </form>
      </div>

      <aside>
        <Notice tone="info">{t("note")}</Notice>
      </aside>
    </div>
  );
}
