"use client";

import { CalendarDays, Clock, Flame, GraduationCap, Layers, RotateCcw, Target } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { WORDS, type Word } from "@/data/words";
import { addDays, dateKey } from "@/lib/date";
import { useStored } from "@/lib/hooks";
import {
  ACTIVITIES,
  bestStreak,
  currentStreak,
  EMPTY_PRACTICE,
  type PracticeData,
} from "@/lib/practice";
import { isLearned, type CardState } from "@/lib/sm2";
import { removeKey, STORAGE_KEYS } from "@/lib/storage";
import { useClientValue } from "@/lib/client";

const GOAL_HOURS = 1000;

export function ProgressView({ totalLessons, lessonSlugs }: { totalLessons: number; lessonSlugs: string[] }) {
  const t = useTranslations("progress");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [practice, , readyPractice] = useStored<PracticeData>(STORAGE_KEYS.practice, EMPTY_PRACTICE);
  const [cards] = useStored<Record<string, CardState>>(STORAGE_KEYS.cards, {});
  const [customCards] = useStored<Word[]>(STORAGE_KEYS.customCards, []);
  const [lessons] = useStored<string[]>(STORAGE_KEYS.lessons, []);
  const today = useClientValue(() => dateKey(), "");

  const nf = new Intl.NumberFormat(locale === "kk" ? "kk-KZ" : "ru-RU", { maximumFractionDigits: 1 });
  const nf2 = new Intl.NumberFormat(locale === "kk" ? "kk-KZ" : "ru-RU", { maximumFractionDigits: 2 });

  const days = practice.days ?? {};
  const totalHours = (practice.totalSeconds ?? 0) / 3600;
  const percent = Math.min(100, (totalHours / GOAL_HOURS) * 100);
  const streak = today ? currentStreak(days) : 0;
  const best = bestStreak(days);
  const todayMin = today ? Math.round((days[today] ?? 0) / 60) : 0;

  const last = (n: number) =>
    today ? Array.from({ length: n }, (_, i) => addDays(today, i - n + 1)) : [];
  const last7 = last(7);
  const last14 = last(14);
  const weekSeconds = last7.reduce((sum, d) => sum + (days[d] ?? 0), 0);
  const weekMin = Math.round(weekSeconds / 60);
  const avgMinPerDay = weekSeconds / 7 / 60;
  const remainingHours = Math.max(0, GOAL_HOURS - totalHours);
  const yearsLeft = avgMinPerDay >= 1 ? remainingHours / (avgMinPerDay / 60) / 365 : null;

  const knownIds = new Set([...WORDS.map((w) => w.id), ...customCards.map((c) => c.id)]);
  const cardEntries = Object.entries(cards).filter(([id]) => knownIds.has(id));
  const learned = cardEntries.filter(([, s]) => isLearned(s)).length;
  const inStudy = cardEntries.length - learned;
  const lessonsDone = lessons.filter((s) => lessonSlugs.includes(s)).length;

  const byActivity = practice.byActivity ?? {};
  const maxActivity = Math.max(1, ...ACTIVITIES.map((a) => byActivity[a] ?? 0));
  const max14 = Math.max(1, ...last14.map((d) => days[d] ?? 0));

  const reset = () => {
    if (!window.confirm(t("resetConfirm"))) return;
    [STORAGE_KEYS.practice, STORAGE_KEYS.cards, STORAGE_KEYS.lessons, STORAGE_KEYS.extraNew].forEach(removeKey);
  };

  const hasData = (practice.totalSeconds ?? 0) > 0;

  return (
    <div className="space-y-6">
      {/* Main goal */}
      <section className="rounded-3xl border border-line bg-card p-6 md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 font-semibold text-muted">
              <Target className="h-5 w-5 text-brand" />
              {t("hours")}
            </p>
            <p className="mt-2 text-4xl font-extrabold md:text-5xl">
              {t("hoursOf", { hours: (totalHours < 10 ? nf2 : nf).format(totalHours) })}
            </p>
          </div>
          <p className="text-lg font-bold text-brand-strong">{t("percent", { value: nf2.format(percent) })}</p>
        </div>
        <div
          className="mt-5 h-5 overflow-hidden rounded-full bg-brand-soft"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={GOAL_HOURS}
          aria-valuenow={Math.round(totalHours)}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand to-gold transition-all"
            style={{ width: `${Math.max(percent, hasData ? 0.8 : 0)}%` }}
          />
        </div>
        <div className="mt-3 flex justify-between text-xs text-muted">
          {[0, 250, 500, 750, 1000].map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
        <p className="mt-4 text-[0.95rem] text-muted">
          {yearsLeft !== null
            ? t("forecast", { minutes: Math.round(avgMinPerDay), years: nf.format(yearsLeft) })
            : t("forecastNone")}
        </p>
      </section>

      {readyPractice && !hasData && (
        <p className="rounded-2xl bg-brand-soft p-4 text-[0.95rem]">{t("noData")}</p>
      )}

      {/* Stat tiles */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Tile icon={Flame} label={t("streak")} value={t("streakDays", { count: streak })} sub={t("bestStreak", { count: best })} tone="gold" />
        <Tile icon={Clock} label={t("today")} value={tc("minutes", { count: todayMin })} sub={`${t("week")}: ${tc("minutes", { count: weekMin })}`} tone="brand" />
        <Tile icon={Layers} label={t("cards")} value={String(learned)} sub={t("cardsInStudy", { count: inStudy })} tone="ok" />
        <Tile icon={GraduationCap} label={t("lessons")} value={`${lessonsDone} / ${totalLessons}`} tone="brand" />
      </div>

      <p className="text-sm text-muted">{t("streakNote")}</p>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Last 14 days */}
        <section className="rounded-3xl border border-line bg-card p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <CalendarDays className="h-5 w-5 text-brand" />
            {t("last14")}
          </h2>
          <div className="mt-6 flex h-44 items-end gap-1.5">
            {last14.map((d) => {
              const sec = days[d] ?? 0;
              const min = Math.round(sec / 60);
              const h = (sec / max14) * 100;
              const isToday = d === today;
              return (
                <div key={d} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <span className="text-[0.65rem] text-muted">{min > 0 ? min : ""}</span>
                  <div
                    className={`w-full rounded-t-md ${isToday ? "bg-gold" : "bg-brand"} ${sec === 0 ? "opacity-20" : ""}`}
                    style={{ height: `${Math.max(h, 3)}%` }}
                    title={`${d}: ${tc("minutes", { count: min })}`}
                  />
                  <span className={`text-[0.65rem] ${isToday ? "font-bold text-fg" : "text-muted"}`}>
                    {d.slice(8)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* By activity */}
        <section className="rounded-3xl border border-line bg-card p-6">
          <h2 className="text-lg font-bold">{t("byActivity")}</h2>
          <ul className="mt-5 space-y-3">
            {ACTIVITIES.map((a) => {
              const sec = byActivity[a] ?? 0;
              return (
                <li key={a}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{t(`activities.${a}`)}</span>
                    <span className="text-muted">{t("hoursShort", { value: nf.format(sec / 3600) })}</span>
                  </div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-brand-soft">
                    <div className="h-full rounded-full bg-brand" style={{ width: `${(sec / maxActivity) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-xl border border-bad/40 px-4 py-2 text-sm font-semibold text-bad hover:bg-bad-soft"
        >
          <RotateCcw className="h-4 w-4" />
          {t("reset")}
        </button>
      </div>
    </div>
  );
}

function Tile({
  icon: Icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: typeof Flame;
  label: string;
  value: string;
  sub?: string;
  tone: "gold" | "brand" | "ok";
}) {
  const cls =
    tone === "gold" ? "bg-gold-soft text-gold" : tone === "ok" ? "bg-ok-soft text-ok" : "bg-brand-soft text-brand-strong";
  return (
    <div className="rounded-3xl border border-line bg-card p-5">
      <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${cls}`}>
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-3 text-sm font-semibold text-muted">{label}</p>
      <p className="mt-1 text-3xl font-extrabold">{value}</p>
      {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
    </div>
  );
}
