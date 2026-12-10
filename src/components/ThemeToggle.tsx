"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { STORAGE_KEYS, writeJSON } from "@/lib/storage";

function subscribeTheme(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function readDark() {
  return document.documentElement.classList.contains("dark");
}

export function ThemeToggle() {
  const t = useTranslations("nav");
  const dark = useSyncExternalStore(subscribeTheme, readDark, () => null);

  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    writeJSON(STORAGE_KEYS.theme, next ? "dark" : "light");
  };

  const label = dark ? t("themeLight") : t("themeDark");

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-card text-fg transition hover:border-brand hover:text-brand"
    >
      {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}
