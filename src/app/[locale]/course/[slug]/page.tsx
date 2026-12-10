import { ArrowLeft, Clock } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LessonActions } from "@/components/course/LessonActions";
import { PracticeTimer } from "@/components/PracticeTimer";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getLesson, getLessons, getLessonSlugs } from "@/lib/lessons";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  const all = await Promise.all(
    routing.locales.map(async (locale) =>
      (await getLessonSlugs(locale)).map((slug) => ({ locale, slug })),
    ),
  );
  return all.flat();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const lesson = await getLesson(locale, slug);
  if (!lesson) return {};
  return { title: lesson.meta.title, description: lesson.meta.description };
}

export default async function LessonPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale as "kk" | "ru");
  const lesson = await getLesson(locale, slug);
  if (!lesson) notFound();
  const t = await getTranslations("course");
  const lessons = await getLessons(locale);
  const index = lessons.findIndex((l) => l.slug === slug);
  const prev = index > 0 ? lessons[index - 1] : null;
  const next = index < lessons.length - 1 ? lessons[index + 1] : null;

  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/course"
          className="inline-flex items-center gap-2 font-semibold text-brand-strong hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("backToCourse")}
        </Link>
        <PracticeTimer activity="course" />
      </div>
      <p className="text-sm font-semibold uppercase tracking-wide text-gold">
        {t("lessonN", { n: lesson.meta.order })}
      </p>
      <h1 className="mt-2 text-3xl font-extrabold leading-tight md:text-4xl">{lesson.meta.title}</h1>
      <p className="mt-3 text-lg text-muted">{lesson.meta.description}</p>
      <p className="mt-3 inline-flex items-center gap-2 text-sm text-muted">
        <Clock className="h-4 w-4" />
        {t("readTime", { count: lesson.meta.minutes })}
      </p>
      <div className="lesson mt-8 border-t border-line pt-4">{lesson.content}</div>
      <LessonActions
        slug={slug}
        prev={prev ? { slug: prev.slug, title: prev.title } : null}
        next={next ? { slug: next.slug, title: next.title } : null}
      />
    </article>
  );
}
