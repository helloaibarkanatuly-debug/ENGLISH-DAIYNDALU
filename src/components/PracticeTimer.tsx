"use client";

import { Timer } from "lucide-react";
import { useTranslations } from "next-intl";
import { formatClock } from "@/lib/date";
import { usePracticeTimer } from "@/lib/hooks";
import type { Activity } from "@/lib/practice";

export function PracticeTimer({ activity }: { activity: Activity }) {
  const t = useTranslations("timer");
  const { seconds, active } = usePracticeTimer(activity);

  return (
    <div
      className="inline-flex items-center gap-3 self-start rounded-2xl border border-line bg-card px-4 py-2.5 md:self-auto"
      title={t("hint")}
    >
      <span
        className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${
          active ? "bg-ok-soft text-ok" : "bg-gold-soft text-gold"
        }`}
      >
        <Timer className="h-5 w-5" />
      </span>
      <span className="leading-tight">
        <span className="block text-xs text-muted">{t("label")}</span>
        <span className="block font-mono text-lg font-bold tabular-nums">{formatClock(seconds)}</span>
        <span className="block text-xs text-muted">{active ? t("active") : t("paused")}</span>
      </span>
    </div>
  );
}
