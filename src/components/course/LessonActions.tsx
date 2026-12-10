"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, Circle } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useStored } from "@/lib/hooks";
import { STORAGE_KEYS } from "@/lib/storage";

type Ref = { slug: string; title: string } | null;

export function LessonActions({ slug, prev, next }: { slug: string; prev: Ref; next: Ref }) {
  const t = useTranslations("course");
  const [done, setDone] = useStored<string[]>(STORAGE_KEYS.lessons, []);
  const isDone = done.includes(slug);

  const toggle = () =>
    setDone((list) => (list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]));

  return (
    <div className="mt-12 space-y-6 border-t border-line pt-8">
      <button
        type="button"
        onClick={toggle}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-lg font-bold transition sm:w-auto ${
          isDone
            ? "border border-ok/40 bg-ok-soft text-ok"
            : "bg-brand text-white hover:bg-brand-strong dark:text-bg"
        }`}
      >
        {isDone ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
        {isDone ? t("markUndone") : t("markDone")}
      </button>

      <div className="grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link
            href={`/course/${prev.slug}`}
            className="rounded-2xl border border-line bg-card p-4 transition hover:border-brand"
          >
            <span className="inline-flex items-center gap-1 text-sm text-muted">
              <ArrowLeft className="h-4 w-4" />
              {t("prev")}
            </span>
            <span className="mt-1 block font-semibold">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            href={`/course/${next.slug}`}
            className="rounded-2xl border border-line bg-card p-4 text-right transition hover:border-brand"
            onClick={() => {
              if (!isDone) setDone((list) => (list.includes(slug) ? list : [...list, slug]));
            }}
          >
            <span className="inline-flex items-center gap-1 text-sm text-muted">
              {t("next")}
              <ArrowRight className="h-4 w-4" />
            </span>
            <span className="mt-1 block font-semibold">{next.title}</span>
          </Link>
        )}
      </div>
    </div>
  );
}
