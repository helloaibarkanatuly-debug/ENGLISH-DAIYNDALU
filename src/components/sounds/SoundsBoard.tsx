"use client";

import { AlertCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { SpeakButton } from "@/components/SpeakButton";
import { SOUNDS, type SoundGroup } from "@/data/sounds";
import { renderEmphasis } from "@/lib/format";

const GROUPS: SoundGroup[] = ["vowels", "diphthongs", "consonants"];

export function SoundsBoard() {
  const t = useTranslations("sounds");
  const locale = useLocale();
  const [onlyHard, setOnlyHard] = useState(false);

  const visible = SOUNDS.filter((s) => !onlyHard || s.hardFor.includes(locale));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-line bg-card p-1" role="group">
          {[false, true].map((hard) => (
            <button
              key={String(hard)}
              type="button"
              onClick={() => setOnlyHard(hard)}
              aria-pressed={onlyHard === hard}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                onlyHard === hard ? "bg-brand text-white dark:text-bg" : "text-muted hover:text-fg"
              }`}
            >
              {hard ? t("filterHard") : t("filterAll")}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted">{t("voiceNote")}</p>
      </div>

      {GROUPS.map((group) => {
        const items = visible.filter((s) => s.group === group);
        if (!items.length) return null;
        return (
          <section key={group} className="mb-10">
            <h2 className="mb-4 flex items-baseline gap-3 text-2xl font-extrabold">
              {t(group)}
              <span className="text-base font-medium text-muted">{t("count", { count: items.length })}</span>
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((sound) => {
                const hard = sound.hardFor.includes(locale);
                return (
                  <article
                    key={sound.id}
                    className={`flex flex-col rounded-2xl border bg-card p-5 ${
                      hard ? "border-gold/60" : "border-line"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="ipa text-5xl font-bold leading-none text-brand-strong" lang="en">
                        /{sound.ipa}/
                      </span>
                      {hard && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-2.5 py-1 text-xs font-semibold text-gold">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {t("hard")}
                        </span>
                      )}
                    </div>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">
                      {t("examples")}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {sound.examples.map((word) => (
                        <SpeakButton
                          key={word}
                          text={word}
                          rate={0.85}
                          label={t("playWord", { word })}
                          className="px-3"
                        >
                          <span lang="en" className="text-base">
                            {word}
                          </span>
                        </SpeakButton>
                      ))}
                    </div>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">{t("tip")}</p>
                    <p className="mt-1 text-[0.95rem] leading-relaxed">{renderEmphasis(sound.tip[locale])}</p>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
