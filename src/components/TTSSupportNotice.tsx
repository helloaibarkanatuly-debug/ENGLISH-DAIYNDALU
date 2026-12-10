"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useClientValue } from "@/lib/client";
import { isTTSSupported } from "@/lib/speech";
import { Notice } from "./Notice";

/** Shows a localized message when speech synthesis is not available. */
export function TTSSupportNotice() {
  const t = useTranslations("unsupported");
  const supported = useClientValue(isTTSSupported, true);
  const [failed, setFailed] = useState(false);
  const show = !supported || failed;

  useEffect(() => {
    const onUnsupported = () => setFailed(true);
    window.addEventListener("eng1000:tts-unsupported", onUnsupported);
    return () => window.removeEventListener("eng1000:tts-unsupported", onUnsupported);
  }, []);

  if (!show) return null;
  return (
    <div className="mb-6">
      <Notice title={t("title")}>{t("tts")}</Notice>
    </div>
  );
}
