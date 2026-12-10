import { AudioLines } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/PageHeader";
import { PracticeTimer } from "@/components/PracticeTimer";
import { SoundsBoard } from "@/components/sounds/SoundsBoard";
import { TTSSupportNotice } from "@/components/TTSSupportNotice";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as "kk" | "ru", namespace: "sounds" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function SoundsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as "kk" | "ru");
  const t = await getTranslations("sounds");
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader title={t("title")} subtitle={t("subtitle")} icon={AudioLines}>
        <PracticeTimer activity="sounds" />
      </PageHeader>
      <TTSSupportNotice />
      <SoundsBoard />
    </div>
  );
}
