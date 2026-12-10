import { GraduationCap } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CourseList } from "@/components/course/CourseList";
import { PageHeader } from "@/components/PageHeader";
import { getLessons } from "@/lib/lessons";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as "kk" | "ru", namespace: "course" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function CoursePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as "kk" | "ru");
  const t = await getTranslations("course");
  const lessons = await getLessons(locale);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <PageHeader title={t("title")} subtitle={t("subtitle")} icon={GraduationCap} />
      <CourseList lessons={lessons} />
    </div>
  );
}
