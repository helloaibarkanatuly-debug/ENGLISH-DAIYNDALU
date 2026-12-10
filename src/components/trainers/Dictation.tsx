"use client";

import { CheckCircle2, Eye, Lightbulb, RotateCcw, SkipForward, Turtle, Volume2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { Notice } from "@/components/Notice";
import { DiffLegend, WordDiff } from "@/components/WordDiff";
import { compareWords, scoreOf, type WordResult } from "@/lib/compare";
import { poolFor } from "@/lib/sentences";
import { useClientValue } from "@/lib/client";
import { isTTSSupported, speak, stopSpeaking } from "@/lib/speech";
import { TextPicker } from "./TextPicker";

export function Dictation() {
  const t = useTranslations("dictation");
  const tc = useTranslations("common");
  const tu = useTranslations("unsupported");
  const locale = useLocale();

  const [textId, setTextId] = useState("all");
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<WordResult[] | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [scores, setScores] = useState<number[]>([]);
  const ttsSupported = useClientValue(isTTSSupported, true);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const pool = useMemo(() => poolFor(textId), [textId]);
  const sentence = pool[index % pool.length];

  useEffect(() => () => stopSpeaking(), []);

  const play = (rate: number) => {
    if (!ttsSupported) return;
    speak(sentence.en, { rate });
    inputRef.current?.focus();
  };

  const check = () => {
    if (!input.trim()) return;
    const r = compareWords(sentence.en, input);
    setResult(r);
    setScores((s) => [...s, scoreOf(r)]);
  };

  const next = () => {
    stopSpeaking();
    const nextIndex = (index + 1) % pool.length;
    setIndex(nextIndex);
    setInput("");
    setResult(null);
    setRevealed(false);
    if (isTTSSupported()) speak(pool[nextIndex].en, { rate: 1 });
    inputRef.current?.focus();
  };

  const retry = () => {
    setInput("");
    setResult(null);
    inputRef.current?.focus();
  };

  const changeText = (id: string) => {
    stopSpeaking();
    setTextId(id);
    setIndex(0);
    setInput("");
    setResult(null);
    setRevealed(false);
  };

  const score = result ? scoreOf(result) : null;
  const perfect = !!result && result.every((r) => r.status === "correct");
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="min-w-0 space-y-5">
        <TextPicker value={textId} onChange={changeText} />
        {!ttsSupported && <Notice title={tu("title")}>{tu("tts")}</Notice>}

        <section className="rounded-3xl border border-line bg-card p-5 md:p-7">
          <div className="flex items-center justify-between text-sm text-muted">
            <span>{tc("sentenceOf", { current: (index % pool.length) + 1, total: pool.length })}</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => play(1)}
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-5 font-semibold text-white hover:bg-brand-strong dark:text-bg"
            >
              <Volume2 className="h-5 w-5" />
              {tc("listen")}
            </button>
            <button
              type="button"
              onClick={() => play(0.7)}
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-line px-4 font-semibold hover:border-brand"
            >
              <Turtle className="h-5 w-5" />
              {tc("listenSlow")}
            </button>
          </div>

          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (result) next();
                else check();
              }
            }}
            rows={3}
            lang="en"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder={t("placeholder")}
            className="mt-5 w-full rounded-2xl border border-line bg-bg px-4 py-3 text-xl outline-none focus:border-brand"
          />

          <div className="mt-4 flex flex-wrap gap-2">
            {!result ? (
              <button
                type="button"
                onClick={check}
                disabled={!input.trim()}
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-5 font-semibold text-white hover:bg-brand-strong disabled:opacity-40 dark:text-bg"
              >
                <CheckCircle2 className="h-5 w-5" />
                {t("check")}
              </button>
            ) : (
              <button
                type="button"
                onClick={retry}
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-line px-4 font-semibold hover:border-brand"
              >
                <RotateCcw className="h-5 w-5" />
                {t("tryAgain")}
              </button>
            )}
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-line px-4 font-semibold hover:border-brand"
            >
              <Eye className="h-5 w-5" />
              {t("showAnswer")}
            </button>
            <button
              type="button"
              onClick={next}
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-line px-4 font-semibold hover:border-brand"
            >
              <SkipForward className="h-5 w-5" />
              {t("next")}
            </button>
          </div>

          {result && (
            <div className="mt-6 space-y-3 border-t border-line pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold">{t("result")}</h2>
                <span className={`text-lg font-extrabold ${perfect ? "text-ok" : "text-brand-strong"}`}>
                  {tc("score", { value: score ?? 0 })}
                </span>
              </div>
              {perfect && <p className="font-semibold text-ok">{t("perfect")}</p>}
              <WordDiff results={result} />
              <DiffLegend />
            </div>
          )}

          {(revealed || result) && (
            <div className="mt-6 rounded-2xl bg-bg p-4">
              <p className="text-sm font-semibold text-muted">{t("correctAnswer")}</p>
              <p lang="en" className="mt-1 text-xl font-semibold">
                {sentence.en}
              </p>
              <p className="mt-1 text-muted">{sentence[locale]}</p>
            </div>
          )}
        </section>
      </div>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-line bg-card p-4">
          <p className="flex items-center gap-2 font-bold">
            <Lightbulb className="h-5 w-5 text-gold" />
            {t("tipTitle")}
          </p>
          <p className="mt-2 text-[0.95rem] text-muted">{t("tip")}</p>
        </div>
        {scores.length > 0 && (
          <div className="rounded-2xl border border-line bg-card p-4 text-[0.95rem]">
            {t("session", { done: scores.length, avg })}
          </div>
        )}
      </aside>
    </div>
  );
}
