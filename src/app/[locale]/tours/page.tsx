import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { TourCard } from "@/components/tours/tour-card";
import { COMPANY } from "@/shared/company";
import { openTours } from "@/shared/tours";

/* Rebuilt hourly so a closed departure leaves the list without a deploy. */
export const revalidate = 3600;

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Tours" });
  return {
    title: `${t("indexTitle")} | ${COMPANY.name}`,
    description: t("indexDescription"),
    alternates: {
      canonical: `/${locale}/tours`,
      languages: Object.fromEntries(
        routing.locales.map((available) => [available, `/${available}/tours`])
      )
    }
  };
}

export default async function ToursPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Tours");
  const tours = openTours();

  return (
    <main id="main-content" className="flex-1 bg-[var(--sand-soft)] text-[color:var(--ink)]">
      <div className="shell py-16 sm:py-20">
        <p className="eyebrow">{t("indexEyebrow")}</p>
        <h1 className="font-display mt-3 text-[clamp(2.2rem,4vw,2.8rem)] leading-[1.08]">
          {t("indexTitle")}
        </h1>
        <p className="muted mt-4 max-w-xl leading-7">{t("indexDescription")}</p>
        {tours.length > 0 ? (
          <div className="mt-10 grid gap-8">
            {tours.map((tour, index) => (
              <TourCard key={tour.slug} priority={index === 0} tour={tour} />
            ))}
          </div>
        ) : (
          <p className="mt-10 max-w-xl leading-7">
            {t("indexEmpty")}{" "}
            <a
              className="break-all font-semibold text-[color:var(--brand)]"
              href={COMPANY.email.href}
            >
              {COMPANY.email.address}
            </a>
          </p>
        )}
      </div>
    </main>
  );
}
