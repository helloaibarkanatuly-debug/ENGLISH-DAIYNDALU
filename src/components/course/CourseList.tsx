"use client";

import { CheckCircle2, ChevronRight, Circle, Clock } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useStored } from "@/lib/hooks";
import type { LessonMeta } from "@/lib/lessons";
import { STORAGE_KEYS } from "@/lib/storage";

export function CourseList({ lessons }: { lessons: LessonMeta[] }) {
  const t = useTranslations("course");
  const [done] = useStored<string[]>(STORAGE_KEYS.lessons, []);
  const doneCount = lessons.filter((l) => done.includes(l.slug)).length;
  const pct = lessons.length ? Math.round((doneCount / lessons.length) * 100) : 0;

  return (
    <div>
      <div className="mb-6 rounded-2xl border border-line bg-card p-5">
        <div className="flex items-center justify-between gap-4 font-semibold">
          <span>{t("completed", { done: doneCount, total: lessons.length })}</span>
          <span className="text-brand-strong">{pct}%</span>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-brand-soft">
          <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${pct}%` }} />
        </div>
        {doneCount === lessons.length && lessons.length > 0 && (
          <p className="mt-3 text-ok">{t("allDone")}</p>
        )}
      </div>

      <ol className="space-y-3">
        {lessons.map((lesson) => {
          const isDone = done.includes(lesson.slug);
          return (
            <li key={lesson.slug}>
              <Link
                href={`/course/${lesson.slug}`}
                className="group flex items-start gap-4 rounded-2xl border border-line bg-card p-5 transition hover:border-brand"
              >
                <span
                  className={`mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold ${
                    isDone ? "bg-ok-soft text-ok" : "bg-brand-soft text-brand-strong"
                  }`}
                >
                  {lesson.order}
                </span>
                <span className="flex-1">
                  <span className="block text-lg font-bold leading-snug">{lesson.title}</span>
                  <span className="mt-1 block text-[0.95rem] text-muted">{lesson.description}</span>
                  <span className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {t("readTime", { count: lesson.minutes })}
                    </span>
                    <span className={`inline-flex items-center gap-1 ${isDone ? "text-ok" : ""}`}>
                      {isDone ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                      {isDone ? t("done") : t("lessonN", { n: lesson.order })}
                    </span>
                  </span>
                </span>
                <ChevronRight className="mt-3 h-5 w-5 text-muted transition group-hover:translate-x-1 group-hover:text-brand" />
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
