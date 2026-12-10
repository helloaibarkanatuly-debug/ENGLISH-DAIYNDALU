"use client";

import { useTranslations } from "next-intl";
import type { WordResult } from "@/lib/compare";

const STYLES: Record<WordResult["status"], string> = {
  correct: "bg-ok-soft text-ok",
  wrong: "bg-bad-soft text-bad underline decoration-wavy decoration-2 underline-offset-4",
  missing: "bg-gold-soft text-gold line-through decoration-2",
  extra: "bg-line/60 text-muted line-through",
};

export function WordDiff({ results }: { results: WordResult[] }) {
  const t = useTranslations("dictation");
  return (
    <p className="flex flex-wrap gap-1.5 text-lg leading-relaxed">
      {results.map((r, i) => (
        <span
          key={`${r.word}-${i}`}
          className={`rounded-lg px-1.5 py-0.5 font-medium ${STYLES[r.status]}`}
          title={r.status === "wrong" && r.given ? t("typedAs", { word: r.given }) : undefined}
        >
          {r.word}
          {r.status === "wrong" && r.given && (
            <span className="ml-1 text-sm font-normal opacity-80 no-underline">({r.given})</span>
          )}
        </span>
      ))}
    </p>
  );
}

export function DiffLegend() {
  const t = useTranslations("dictation");
  const items: [WordResult["status"], string][] = [
    ["correct", t("legendCorrect")],
    ["wrong", t("legendWrong")],
    ["missing", t("legendMissing")],
    ["extra", t("legendExtra")],
  ];
  return (
    <div className="flex flex-wrap gap-2 text-sm">
      {items.map(([status, label]) => (
        <span key={status} className={`rounded-lg px-2 py-0.5 ${STYLES[status]}`}>
          {label}
        </span>
      ))}
    </div>
  );
}
