import { ArrowRight, BookOpen, Ear, Mic, Sparkles, Layers } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { NAV_ITEMS } from "@/lib/nav";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as "kk" | "ru");
  const t = await getTranslations("home");
  const tn = await getTranslations("nav");

  const pillars = [
    { icon: Ear, title: t("pillars.listenTitle"), text: t("pillars.listenText") },
    { icon: BookOpen, title: t("pillars.shadowTitle"), text: t("pillars.shadowText") },
    { icon: Mic, title: t("pillars.readTitle"), text: t("pillars.readText") },
    { icon: Layers, title: t("pillars.wordsTitle"), text: t("pillars.wordsText") },
  ];

  const math = [
    { label: t("math30"), value: t("math30Value"), pct: 18 },
    { label: t("math60"), value: t("math60Value"), pct: 36 },
    { label: t("math180"), value: t("math180Value"), pct: 100 },
  ];

  const tools = NAV_ITEMS.filter(
    (i): i is (typeof NAV_ITEMS)[number] & { key: Exclude<typeof i.key, "home"> } => i.key !== "home",
  );

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 right-[-10%] h-[28rem] w-[28rem] rounded-full bg-brand/15 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 left-[-10%] h-[24rem] w-[24rem] rounded-full bg-gold/15 blur-3xl"
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 md:pb-24 md:pt-20">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1 text-sm text-muted">
            <Sparkles className="h-4 w-4 text-gold" />
            {t("badge")}
          </p>
          <h1 className="mt-6 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
            {t("heroTitle")}
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted md:text-xl">{t("heroText")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/course/01-method"
              className="inline-flex items-center gap-2 rounded-2xl bg-brand px-6 py-3.5 text-lg font-bold text-white shadow-lg shadow-brand/25 transition hover:bg-brand-strong dark:text-bg"
            >
              {t("cta")}
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/course"
              className="inline-flex items-center gap-2 rounded-2xl border border-line bg-card px-6 py-3.5 text-lg font-semibold transition hover:border-brand"
            >
              {t("ctaSecondary")}
            </Link>
          </div>
        </div>
      </section>

      {/* Method */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-2 md:items-start">
          <div>
            <h2 className="text-2xl font-extrabold md:text-3xl">{t("methodTitle")}</h2>
            <p className="mt-4 text-lg text-muted">{t("methodText")}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {pillars.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-line bg-card p-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-strong">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-3 text-lg font-bold">{title}</h3>
                <p className="mt-1 text-[0.95rem] text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Math */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="rounded-3xl border border-line bg-card p-6 md:p-10">
          <h2 className="text-2xl font-extrabold md:text-3xl">{t("mathTitle")}</h2>
          <div className="mt-6 space-y-5">
            {math.map((row) => (
              <div key={row.label}>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-semibold">{row.label}</span>
                  <span className="text-xl font-extrabold text-brand-strong">{row.value}</span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-brand-soft">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand to-gold"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 rounded-2xl bg-gold-soft p-4 text-[0.95rem]">{t("mathNote")}</p>
        </div>
      </section>

      {/* Tools */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-extrabold md:text-3xl">{t("toolsTitle")}</h2>
        <p className="mt-2 text-lg text-muted">{t("toolsText")}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map(({ key, href, icon: Icon }) => (
            <Link
              key={key}
              href={href}
              className="group flex flex-col rounded-2xl border border-line bg-card p-5 transition hover:-translate-y-0.5 hover:border-brand hover:shadow-lg hover:shadow-brand/10"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand-strong">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-lg font-bold">{tn(key)}</h3>
              <p className="mt-1 flex-1 text-[0.95rem] text-muted">{t(`tools.${key}`)}</p>
              <span className="mt-4 inline-flex items-center gap-1 font-semibold text-brand-strong">
                {t("open")}
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="rounded-3xl bg-gradient-to-br from-brand to-brand-strong p-8 text-white md:p-12 dark:text-bg">
          <h2 className="text-2xl font-extrabold md:text-3xl">{t("finalTitle")}</h2>
          <p className="mt-3 max-w-2xl text-lg opacity-90">{t("finalText")}</p>
          <Link
            href="/course/01-method"
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-lg font-bold text-brand-strong transition hover:bg-gold-soft dark:bg-bg dark:text-brand"
          >
            {t("finalCta")}
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
