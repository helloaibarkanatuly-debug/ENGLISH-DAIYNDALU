"use client";

import { CheckCircle2, Layers, PartyPopper, Plus, Sparkles, Trash2, User, Volume2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { Notice } from "@/components/Notice";
import { SpeakButton } from "@/components/SpeakButton";
import { WORDS, type Word } from "@/data/words";
import type { Locale } from "@/i18n/routing";
import { dateKey } from "@/lib/date";
import { useStored } from "@/lib/hooks";
import { GRADES, isLearned, review, type CardState, type Grade } from "@/lib/sm2";
import { isTTSSupported, speak } from "@/lib/speech";
import { STORAGE_KEYS } from "@/lib/storage";
import { useClientValue } from "@/lib/client";

type Deck = "top" | "custom";
type ExtraNew = { date: string; count: number };

const NEW_PER_DAY_OPTIONS = [10, 20, 30, 50];

export function Flashcards() {
  const t = useTranslations("flashcards");
  const tc = useTranslations("common");
  const tu = useTranslations("unsupported");
  const locale = useLocale();
  const other: Locale = locale === "kk" ? "ru" : "kk";

  const [deck, setDeck] = useState<Deck>("top");
  const [states, setStates, ready] = useStored<Record<string, CardState>>(STORAGE_KEYS.cards, {});
  const [customCards, setCustomCards] = useStored<Word[]>(STORAGE_KEYS.customCards, []);
  const [newPerDay, setNewPerDay] = useStored<number>(STORAGE_KEYS.newPerDay, 20);
  const [extra, setExtra] = useStored<ExtraNew>(STORAGE_KEYS.extraNew, { date: "", count: 0 });
  const [flipped, setFlipped] = useState(false);
  const [relearn, setRelearn] = useState<string[]>([]);
  const today = useClientValue(() => dateKey(), "");
  const ttsSupported = useClientValue(isTTSSupported, true);

  const cards = deck === "top" ? WORDS : customCards;

  const queue = useMemo(() => {
    if (!today) return [] as Word[];
    const due = cards
      .filter((c) => states[c.id] && states[c.id].due <= today && !relearn.includes(c.id))
      .sort((a, b) => states[a.id].due.localeCompare(states[b.id].due));
    const introducedToday = cards.filter((c) => states[c.id]?.added === today).length;
    const extraToday = extra.date === today ? extra.count : 0;
    const allowance = Math.max(0, newPerDay + extraToday - introducedToday);
    const fresh = cards.filter((c) => !states[c.id]).slice(0, allowance);
    const again = relearn.map((id) => cards.find((c) => c.id === id)).filter((c): c is Word => !!c);
    return [...due, ...fresh, ...again];
  }, [cards, states, today, newPerDay, extra, relearn]);

  const current = queue[0];
  const currentState = current ? states[current.id] : undefined;
  const isRelearn = !!current && relearn.includes(current.id) && !!currentState && currentState.due > today;

  const dueCount = today ? cards.filter((c) => states[c.id] && states[c.id].due <= today).length : 0;
  const newCount = queue.filter((c) => !states[c.id]).length;
  const learnedCount = cards.filter((c) => isLearned(states[c.id])).length;
  const startedCount = cards.filter((c) => states[c.id]).length;

  const grade = (g: Grade) => {
    if (!current) return;
    if (isRelearn) {
      setRelearn((list) => {
        const rest = list.filter((id) => id !== current.id);
        return g < 3 ? [...rest, current.id] : rest;
      });
    } else {
      const next = review(states[current.id], g, today);
      setStates((prev) => ({ ...prev, [current.id]: next }));
      if (g < 3) setRelearn((list) => [...list.filter((id) => id !== current.id), current.id]);
    }
    setFlipped(false);
  };

  const studyMore = () => {
    setExtra((prev) => ({ date: today, count: (prev.date === today ? prev.count : 0) + 10 }));
  };

  // Keyboard shortcuts
  const keyRef = useRef({ flipped, grade, current });
  useEffect(() => {
    keyRef.current = { flipped, grade, current };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) return;
      const k = keyRef.current;
      if (!k.current) return;
      if (!k.flipped && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        setFlipped(true);
      } else if (k.flipped && ["1", "2", "3", "4"].includes(e.key)) {
        k.grade(GRADES[Number(e.key) - 1].grade);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const preview = (g: Grade) => {
    if (isRelearn) return g < 3 ? "↻" : "✓";
    const next = review(currentState, g, today || dateKey());
    return next.interval <= 1 ? t("tomorrow") : t("inDays", { count: next.interval });
  };

  return (
    <div className="space-y-6">
      {/* Deck switch + stats */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="inline-flex self-start rounded-xl border border-line bg-card p-1" role="tablist">
          {(
            [
              ["top", t("deckTop"), Layers],
              ["custom", t("deckCustom"), User],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={deck === key}
              onClick={() => {
                setDeck(key);
                setFlipped(false);
                setRelearn([]);
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                deck === key ? "bg-brand text-white dark:text-bg" : "text-muted hover:text-fg"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <Stat tone="gold">{t("due", { count: dueCount })}</Stat>
          <Stat tone="brand">{t("new", { count: newCount })}</Stat>
          <Stat tone="ok">{t("learned", { count: learnedCount })}</Stat>
        </div>
      </div>

      {!ttsSupported && <Notice title={tu("title")}>{tu("tts")}</Notice>}

      {/* Card */}
      {ready && today && cards.length > 0 && (
        <section className="mx-auto max-w-2xl">
          {current ? (
            <div key={`${current.id}-${flipped}`} className="flip-enter rounded-3xl border border-line bg-card p-6 text-center shadow-sm md:p-10">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted">
                <span>{!currentState ? t("new", { count: newCount }) : t("due", { count: dueCount })}</span>
                <span>{t("progressOf", { done: startedCount, total: cards.length })}</span>
              </div>
              <div className="mt-6 flex items-center justify-center gap-3">
                <p lang="en" className="text-4xl font-extrabold md:text-5xl">
                  {current.en}
                </p>
                <SpeakButton text={current.en} label={tc("listen")} />
              </div>

              {flipped ? (
                <div className="mt-6 space-y-3">
                  <p className="text-2xl font-bold text-brand-strong">{current[locale] || current[other]}</p>
                  {current[other] && current[locale] && (
                    <p className="text-muted" lang={other}>
                      {current[other]}
                    </p>
                  )}
                  {current.ex && (
                    <div className="mx-auto mt-4 flex max-w-lg items-start justify-center gap-2 rounded-2xl bg-bg p-4 text-left">
                      <p lang="en" className="text-lg italic">
                        {current.ex}
                      </p>
                      <button
                        type="button"
                        onClick={() => speak(current.ex, { rate: 0.9 })}
                        aria-label={tc("listen")}
                        className="shrink-0 rounded-lg p-1.5 text-muted hover:text-brand"
                      >
                        <Volume2 className="h-5 w-5" />
                      </button>
                    </div>
                  )}
                  <p className="pt-4 text-sm font-semibold text-muted">{t("howWell")}</p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {GRADES.map(({ grade: g, key }, i) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => grade(g)}
                        className={`rounded-2xl border px-3 py-3 font-bold transition ${
                          key === "again"
                            ? "border-bad/40 bg-bad-soft text-bad"
                            : key === "hard"
                              ? "border-gold/40 bg-gold-soft text-gold"
                              : key === "good"
                                ? "border-ok/40 bg-ok-soft text-ok"
                                : "border-brand/40 bg-brand-soft text-brand-strong"
                        }`}
                      >
                        <span className="block">
                          <span className="mr-1 text-xs opacity-60">{i + 1}</span>
                          {t(key)}
                        </span>
                        <span className="block text-xs font-medium opacity-80">{preview(g)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setFlipped(true)}
                  className="mt-8 inline-flex h-14 items-center gap-2 rounded-2xl bg-brand px-8 text-lg font-bold text-white hover:bg-brand-strong dark:text-bg"
                >
                  {t("showAnswer")}
                </button>
              )}
              <p className="mt-6 hidden text-xs text-muted md:block">{t("keyboardHint")}</p>
            </div>
          ) : (
            <div className="rounded-3xl border border-line bg-card p-8 text-center">
              <PartyPopper className="mx-auto h-12 w-12 text-gold" />
              <h2 className="mt-4 text-2xl font-extrabold">{t("sessionDone")}</h2>
              <p className="mt-2 text-muted">{t("sessionDoneText")}</p>
              {cards.some((c) => !states[c.id]) && (
                <button
                  type="button"
                  onClick={studyMore}
                  className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-brand px-6 py-3 font-bold text-white hover:bg-brand-strong dark:text-bg"
                >
                  <Sparkles className="h-5 w-5" />
                  {t("studyMore")}
                </button>
              )}
            </div>
          )}

          <div className="mt-4 flex justify-center">
            <label className="flex items-center gap-2 text-sm text-muted">
              <select
                value={newPerDay}
                onChange={(e) => setNewPerDay(Number(e.target.value))}
                className="rounded-lg border border-line bg-card px-2 py-1"
              >
                {NEW_PER_DAY_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {t("newPerDay", { count: n })}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>
      )}

      {deck === "custom" && (
        <CustomCards
          cards={customCards}
          onAdd={(card) => setCustomCards((list) => [...list, card])}
          onDelete={(id) => {
            setCustomCards((list) => list.filter((c) => c.id !== id));
            setStates((prev) => {
              const copy = { ...prev };
              delete copy[id];
              return copy;
            });
          }}
        />
      )}
    </div>
  );
}

function Stat({ tone, children }: { tone: "gold" | "brand" | "ok"; children: React.ReactNode }) {
  const cls =
    tone === "gold" ? "bg-gold-soft text-gold" : tone === "brand" ? "bg-brand-soft text-brand-strong" : "bg-ok-soft text-ok";
  return <span className={`rounded-full px-3 py-1 font-semibold ${cls}`}>{children}</span>;
}

function CustomCards({
  cards,
  onAdd,
  onDelete,
}: {
  cards: Word[];
  onAdd: (card: Word) => void;
  onDelete: (id: string) => void;
}) {
  const t = useTranslations("flashcards");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [en, setEn] = useState("");
  const [kk, setKk] = useState("");
  const [ru, setRu] = useState("");
  const [ex, setEx] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!en.trim() || (!kk.trim() && !ru.trim())) {
      setMessage({ ok: false, text: t("required") });
      return;
    }
    onAdd({
      id: `c:${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      en: en.trim(),
      kk: kk.trim(),
      ru: ru.trim(),
      ex: ex.trim(),
    });
    setEn("");
    setKk("");
    setRu("");
    setEx("");
    setMessage({ ok: true, text: t("added") });
  };

  const input =
    "w-full rounded-xl border border-line bg-bg px-3 py-2.5 outline-none focus:border-brand";

  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
      <form onSubmit={submit} className="space-y-3 rounded-2xl border border-line bg-card p-5">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Plus className="h-5 w-5 text-brand" />
          {t("addTitle")}
        </h2>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">{t("front")}</span>
          <input value={en} onChange={(e) => setEn(e.target.value)} lang="en" className={input} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">{t("backKk")}</span>
          <input value={kk} onChange={(e) => setKk(e.target.value)} lang="kk" className={input} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">{t("backRu")}</span>
          <input value={ru} onChange={(e) => setRu(e.target.value)} lang="ru" className={input} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">{t("example")}</span>
          <textarea value={ex} onChange={(e) => setEx(e.target.value)} lang="en" rows={2} className={input} />
        </label>
        {message && (
          <p className={`flex items-center gap-2 text-sm font-semibold ${message.ok ? "text-ok" : "text-bad"}`}>
            {message.ok && <CheckCircle2 className="h-4 w-4" />}
            {message.text}
          </p>
        )}
        <button
          type="submit"
          className="rounded-xl bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-strong dark:text-bg"
        >
          {t("add")}
        </button>
      </form>

      <div className="rounded-2xl border border-line bg-card p-5">
        <h2 className="mb-3 text-lg font-bold">{t("myCards", { count: cards.length })}</h2>
        {cards.length === 0 ? (
          <p className="text-muted">{t("emptyCustom")}</p>
        ) : (
          <ul className="max-h-96 divide-y divide-line overflow-y-auto">
            {cards.map((card) => (
              <li key={card.id} className="flex items-start justify-between gap-3 py-2.5">
                <div>
                  <p lang="en" className="font-semibold">
                    {card.en}
                  </p>
                  <p className="text-sm text-muted">{card[locale] || card.kk || card.ru}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(t("deleteConfirm"))) onDelete(card.id);
                  }}
                  aria-label={tc("delete")}
                  title={tc("delete")}
                  className="rounded-lg p-2 text-muted hover:bg-bad-soft hover:text-bad"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
