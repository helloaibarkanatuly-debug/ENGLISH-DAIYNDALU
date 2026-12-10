import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("footer");
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto max-w-6xl space-y-2 px-4 py-8 text-sm text-muted">
        <p className="font-semibold text-fg">{t("text")}</p>
        <p>{t("privacy")}</p>
        <p>
          {t("inspired")}{" "}
          <a
            href="https://github.com/ZuodaoTech/everyone-can-use-english"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-brand"
          >
            github.com/ZuodaoTech/everyone-can-use-english
          </a>
        </p>
      </div>
    </footer>
  );
}
