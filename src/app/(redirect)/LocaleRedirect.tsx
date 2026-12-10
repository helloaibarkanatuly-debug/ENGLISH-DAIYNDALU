"use client";

import { useEffect } from "react";
import { routing } from "@/i18n/routing";
import { readJSON, STORAGE_KEYS } from "@/lib/storage";

/** Sends the visitor to the language saved in localStorage (or guessed from the browser). */
export function LocaleRedirect() {
  useEffect(() => {
    const saved = readJSON<string | null>(STORAGE_KEYS.locale, null);
    let locale: string = routing.defaultLocale;
    if (saved && (routing.locales as readonly string[]).includes(saved)) {
      locale = saved;
    } else {
      const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
      const first = langs.map((l) => l.toLowerCase().slice(0, 2)).find((l) => l === "kk" || l === "ru");
      if (first) locale = first;
    }
    window.location.replace(`/${locale}${window.location.search}${window.location.hash}`);
  }, []);
  return null;
}
