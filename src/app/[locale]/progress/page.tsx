import { TrendingUp } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/PageHeader";
import { ProgressView } from "@/components/trainers/ProgressView";
import { getLessonSlugs } from "@/lib/lessons";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as "kk" | "ru", namespace: "progress" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function ProgressPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as "kk" | "ru");
  const t = await getTranslations("progress");
  const slugs = await getLessonSlugs(locale);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader title={t("title")} subtitle={t("subtitle")} icon={TrendingUp} />
      <ProgressView totalLessons={slugs.length} lessonSlugs={slugs} />
    </div>
  );
}
