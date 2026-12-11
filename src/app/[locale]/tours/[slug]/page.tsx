import Image from "next/image";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Compass,
  Plane,
  Stamp,
  UtensilsCrossed
} from "lucide-react";
import { routing } from "@/i18n/routing";
import { TransitionLink } from "@/components/shared/view-transitions";
import { CabinToggle } from "@/components/tours/cabin-toggle";
import { formatUsd, tourPhotoTransition, tourTitleTransition } from "@/components/tours/format";
import { PriceBar } from "@/components/tours/price-bar";
import { RegionGallery } from "@/components/tours/region-gallery";
import { RequestTourButton, TourRequestProvider } from "@/components/tours/tour-request";
import { COMPANY } from "@/shared/company";
import { isTourOpen, isTourSlug, TOURS, TOUR_SLUGS } from "@/shared/tours";

const HERO_ID = "tour-hero";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => TOUR_SLUGS.map((slug) => ({ locale, slug })));
}

export const dynamicParams = false;

/*
 * Rebuilt hourly so the page stops offering a request once the departure has
 * closed, rather than only at the next deploy.
 */
export const revalidate = 3600;

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale) || !isTourSlug(slug)) notFound();
  const tour = TOURS[slug];
  const t = await getTranslations({ locale, namespace: "Tours" });
  const title = `${t(`${tour.key}.name`)} | ${COMPANY.name}`;
  const description = t(`${tour.key}.metaDescription`);
  const path = `/${locale}/tours/${slug}`;
  return {
    title,
    description,
    alternates: {
      canonical: path,
      languages: Object.fromEntries(
        routing.locales.map((available) => [available, `/${available}/tours/${slug}`])
      )
    },
    openGraph: { title, description, url: path, images: [{ url: tour.heroImage }] }
  };
}

const INCLUDED = [
  { key: "flights", Icon: Plane },
  { key: "visa", Icon: Stamp },
  { key: "hotels", Icon: BedDouble },
  { key: "guides", Icon: Compass },
  { key: "meals", Icon: UtensilsCrossed }
] as const;

export default async function TourPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  if (!isTourSlug(slug)) notFound();
  setRequestLocale(locale);
  const tour = TOURS[slug];
  const t = await getTranslations("Tours");
  const name = t(`${tour.key}.name`);
  // Past the departure the page stays up for anyone with the link, but it
  // points at the inbox instead of a form the contract would refuse.
  const open = isTourOpen(tour);
  const details = [
    { title: t("includedTitle"), items: t.raw(`${tour.key}.includedList`) as string[], open: true },
    { title: t("notIncludedTitle"), items: t.raw(`${tour.key}.notIncludedList`) as string[] },
    { title: t("goodToKnowTitle"), items: t.raw(`${tour.key}.goodToKnowList`) as string[] }
  ];

  return (
    <main id="main-content" className="bg-[var(--ivory)] text-[color:var(--ink)]">
      <TourRequestProvider slug={tour.slug}>
        {/* One photograph, the title, the price and one action: everything
            else waits below the fold. The photograph and the title are the
            same elements the listing card showed, morphed into place. */}
        <section
          className="relative isolate flex min-h-[calc(100svh-4rem-1px)] items-end overflow-hidden text-white"
          id={HERO_ID}
        >
          <Image
            alt=""
            className="tour-hero-photo -z-20 object-cover"
            fill
            priority
            sizes="100vw"
            src={tour.heroImage}
            style={{ viewTransitionName: tourPhotoTransition(tour) }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(9_23_43/30%)_0%,transparent_32%,rgb(9_23_43/80%)_100%)]"
          />
          <div className="shell absolute inset-x-0 top-6">
            <TransitionLink
              className="tour-glass tour-enter inline-flex items-center gap-2 rounded-full py-2.5 pl-3.5 pr-4 text-sm font-semibold text-white no-underline"
              href="/tours"
              style={{ "--d": "0.1s" } as CSSProperties}
            >
              <ArrowLeft aria-hidden="true" size={16} />
              {t("back")}
            </TransitionLink>
          </div>
          <div className="shell flex flex-wrap items-end justify-between gap-x-10 gap-y-8 pb-16 pt-32 sm:pb-20">
            <div>
              <p
                className="tour-enter text-[0.72rem] font-bold uppercase tracking-[0.16em] text-white/75"
                style={{ "--d": "0.15s" } as CSSProperties}
              >
                {t(`${tour.key}.dates`)}
              </p>
              <h1
                className="font-display mt-4 w-fit max-w-[14ch] text-[clamp(3rem,6.4vw,5.6rem)] leading-[0.98]"
                style={{ viewTransitionName: tourTitleTransition(tour) }}
              >
                {name}
              </h1>
              <p
                className="tour-enter font-display mt-5 text-xl italic text-white/85 sm:text-[1.35rem]"
                style={{ "--d": "0.3s" } as CSSProperties}
              >
                {t(`${tour.key}.tagline`)}
              </p>
            </div>
            <div className="tour-enter sm:text-right" style={{ "--d": "0.45s" } as CSSProperties}>
              <p className="text-[0.72rem] font-bold uppercase tracking-[0.14em] text-white/70">
                {t("fromPerPerson")}
              </p>
              <p className="font-display mb-6 mt-1.5 text-[3.4rem] leading-none">
                {formatUsd(tour.priceFromUsd)}
              </p>
              {open ? (
                <RequestTourButton className="tour-pill tour-pill-accent">
                  {t("request")}
                  <ArrowRight aria-hidden="true" className="tour-arrow" size={17} />
                </RequestTourButton>
              ) : (
                <p className="max-w-xs text-sm leading-6 text-white/85">
                  {t("closed")} {t("closedLine")}{" "}
                  <a className="break-all font-semibold text-white" href={COMPANY.email.href}>
                    {COMPANY.email.address}
                  </a>
                </p>
              )}
            </div>
          </div>
          <span aria-hidden="true" className="tour-scroll-cue" />
        </section>

        <section
          aria-label={t("includedLabel")}
          className="border-b border-[var(--line)] bg-[var(--paper)]"
        >
          <ul className="shell grid grid-cols-2 gap-y-2 py-6 sm:grid-cols-3 lg:grid-cols-5 lg:py-2">
            {INCLUDED.map(({ key, Icon }, index) => (
              <li
                className="tour-included tour-reveal flex flex-col items-center px-3 py-6 text-center"
                key={key}
                style={{ "--i": index } as CSSProperties}
              >
                <span className="tour-included-icon grid size-14 place-items-center rounded-full bg-[var(--brand-soft)] text-[color:var(--brand)]">
                  <Icon aria-hidden="true" size={23} strokeWidth={1.7} />
                </span>
                <span className="mt-3.5 text-[0.92rem] font-semibold">
                  {t(`${tour.key}.included.${key}`)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="py-24 sm:py-32">
          <div className="shell">
            <div className="tour-reveal text-center">
              <p className="eyebrow">{t("routeEyebrow")}</p>
              <h2 className="font-display mt-3 text-[clamp(2.2rem,4vw,3rem)] leading-[1.05]">
                {t("routeTitle")}
              </h2>
            </div>
            <ol className="tour-route mt-16">
              <li aria-hidden="true" className="tour-route-track">
                <i />
              </li>
              {tour.stops.map((stop) => (
                <li className={stop.sea ? "tour-stop is-sea" : "tour-stop"} key={stop.key}>
                  <span aria-hidden="true" className="tour-stop-dot" />
                  <span className="font-display mt-4 block text-xl">
                    {t(`${tour.key}.stops.${stop.key}`)}
                  </span>
                  <span className="mt-1 block text-[0.8rem] text-[color:var(--ink-soft)]">
                    {stop.sea ? t("onTheCruise") : t("nights", { count: stop.nights })}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="pb-24 sm:pb-32">
          <div className="shell">
            <div className="tour-reveal text-center">
              <p className="eyebrow">{t("journeyEyebrow")}</p>
              <h2 className="font-display mt-3 text-[clamp(2.2rem,4vw,3rem)] leading-[1.05]">
                {t("journeyTitle")}
              </h2>
            </div>
            <RegionGallery tour={tour} />
          </div>
        </section>

        <CabinToggle tour={tour} />

        <section className="py-24 sm:py-32">
          <div className="shell max-w-3xl">
            <div className="tour-reveal mb-10 text-center">
              <p className="eyebrow">{t("detailsEyebrow")}</p>
              <h2 className="font-display mt-3 text-[clamp(2.2rem,4vw,3rem)] leading-[1.05]">
                {t("detailsTitle")}
              </h2>
            </div>
            {details.map((group, index) => (
              <details className="tour-details tour-reveal" key={group.title} open={group.open}>
                <summary>
                  <span className="font-display text-2xl">{group.title}</span>
                  <span aria-hidden="true" className="tour-plus" />
                </summary>
                <ul className={index === 0 ? "tour-list is-included" : "tour-list"}>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </section>

        <section className="relative isolate grid min-h-[32rem] place-items-center overflow-hidden text-center text-white">
          <Image alt="" className="-z-20 object-cover" fill sizes="100vw" src={tour.closingImage} />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[rgb(9_23_43/55%)]" />
          <div className="tour-reveal px-6 py-20">
            <h2 className="font-display mb-8 text-[clamp(2.4rem,4.6vw,3.4rem)]">
              {t("closingTitle")}
            </h2>
            {open ? (
              <RequestTourButton className="tour-pill tour-pill-light">
                {t("request")}
                <ArrowRight aria-hidden="true" className="tour-arrow" size={17} />
              </RequestTourButton>
            ) : (
              <p className="font-display text-xl">{t("closed")}</p>
            )}
            <p className="mt-6 text-sm text-white/80">
              {open ? t("orWrite") : t("closedLine")}{" "}
              <a className="break-all font-semibold text-white" href={COMPANY.email.href}>
                {COMPANY.email.address}
              </a>
            </p>
          </div>
        </section>

        {open ? <PriceBar heroId={HERO_ID} tour={tour} /> : null}
      </TourRequestProvider>
    </main>
  );
}
