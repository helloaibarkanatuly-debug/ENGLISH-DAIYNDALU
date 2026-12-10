import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-brand">404</p>
      <h1 className="mt-4 text-2xl font-bold">{t("title")}</h1>
      <p className="mt-2 text-muted">{t("text")}</p>
      <Link
        href="/"
        className="mt-8 inline-flex rounded-xl bg-brand px-5 py-3 font-semibold text-white dark:text-bg"
      >
        {t("home")}
      </Link>
    </div>
  );
}
