"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { STORAGE_KEYS, writeJSON } from "@/lib/storage";

const LABELS: Record<Locale, string> = { kk: "ҚАЗ", ru: "РУС" };
const NAMES: Record<Locale, string> = { kk: "Қазақша", ru: "Русский" };

export function LocaleSwitcher() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  // Remember the language the user is currently reading in.
  useEffect(() => {
    writeJSON(STORAGE_KEYS.locale, locale);
  }, [locale]);

  const change = (next: Locale) => {
    if (next === locale) return;
    writeJSON(STORAGE_KEYS.locale, next);
    startTransition(() => {
      router.replace(pathname, { locale: next, scroll: false });
    });
  };

  return (
    <div
      role="group"
      aria-label={t("language")}
      className={`inline-flex rounded-xl border border-line bg-card p-1 ${pending ? "opacity-60" : ""}`}
    >
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          onClick={() => change(l)}
          aria-pressed={l === locale}
          title={NAMES[l]}
          className={`rounded-lg px-2.5 py-1 text-sm font-semibold transition ${
            l === locale ? "bg-brand text-white dark:text-bg" : "text-muted hover:text-fg"
          }`}
        >
          {LABELS[l]}
        </button>
      ))}
    </div>
  );
}
