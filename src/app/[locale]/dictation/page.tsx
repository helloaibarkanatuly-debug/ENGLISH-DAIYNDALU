import { PenLine } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/PageHeader";
import { PracticeTimer } from "@/components/PracticeTimer";
import { Dictation } from "@/components/trainers/Dictation";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as "kk" | "ru", namespace: "dictation" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as "kk" | "ru");
  const t = await getTranslations("dictation");
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader title={t("title")} subtitle={t("subtitle")} icon={PenLine}>
        <PracticeTimer activity="dictation" />
      </PageHeader>
      <Dictation />
    </div>
  );
}
