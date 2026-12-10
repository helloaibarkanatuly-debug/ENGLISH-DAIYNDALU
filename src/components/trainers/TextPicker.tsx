"use client";

import { useLocale, useTranslations } from "next-intl";
import { SAMPLE_TEXTS } from "@/data/samples";

export function TextPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const tc = useTranslations("common");
  const ts = useTranslations("shadowing");
  const locale = useLocale();
  return (
    <label className="flex min-w-0 flex-wrap items-center gap-2">
      <span className="font-semibold">{tc("text")}:</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-w-0 max-w-full truncate rounded-xl border border-line bg-card px-3 py-2 outline-none focus:border-brand sm:w-auto"
        aria-label={ts("chooseText")}
      >
        <option value="all">
          {tc("allTexts")}
        </option>
        {SAMPLE_TEXTS.map((s) => (
          <option key={s.id} value={s.id}>
            {s.title.en} — {s.title[locale]} ({tc(`levels.${s.level}`)})
          </option>
        ))}
      </select>
    </label>
  );
}
