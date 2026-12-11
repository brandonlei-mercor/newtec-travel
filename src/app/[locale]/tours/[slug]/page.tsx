import Image from "next/image";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { routing } from "@/i18n/routing";
import { TransitionLink } from "@/components/shared/view-transitions";
import { CabinToggle } from "@/components/tours/cabin-toggle";
import { formatUsd, tourPhotoTransition, tourTitleTransition } from "@/components/tours/format";
import { JourneyStory } from "@/components/tours/journey-story";
import { PriceBar } from "@/components/tours/price-bar";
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
  const goodToKnow = t.raw(`${tour.key}.goodToKnowList`) as string[];

  return (
    <main id="main-content" className="bg-[var(--ivory)] text-[color:var(--ink)]">
      <TourRequestProvider slug={tour.slug}>
        {/* One photograph, the title, the price and one action. The photograph
            and the title are the same elements the listing card showed,
            morphed into place. */}
        <section
          className="relative isolate flex min-h-[calc(100svh-4rem-1px)] items-end overflow-hidden bg-[var(--tour-night)] text-white"
          id={HERO_ID}
        >
          <Image
            alt=""
            className="tour-hero-photo -z-20 object-cover"
            fill
            priority
            quality={90}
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
                className="tour-enter tour-eyebrow on-dark"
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
                className="tour-enter font-display mt-5 text-xl italic text-white/90 sm:text-[1.4rem]"
                style={{ "--d": "0.3s" } as CSSProperties}
              >
                {t(`${tour.key}.tagline`)}
              </p>
            </div>
            <div className="tour-enter sm:text-right" style={{ "--d": "0.45s" } as CSSProperties}>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-white/75">
                {t("perPersonAllInclusive")}
              </p>
              <p className="font-display mb-6 mt-1.5 text-[3.4rem] leading-none">
                {formatUsd(tour.priceUsd)}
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

        {/* What the price covers, said as one sentence rather than a grid of
            icons: each thing included is underlined in gold as it scrolls in. */}
        <section className="tour-included-band">
          <div className="shell max-w-4xl py-28 text-center sm:py-40">
            <p className="tour-eyebrow is-centered tour-reveal">{t("includedEyebrow")}</p>
            <h2 className="tour-reveal font-display mt-6 text-[clamp(2.6rem,5vw,4rem)] leading-[1.02]">
              {t("includedTitle")}
            </h2>
            <p className="tour-reveal font-display mt-12 text-[clamp(1.35rem,2.3vw,1.85rem)] leading-[1.75] text-[color:var(--ink)]">
              {t.rich(`${tour.key}.included`, {
                hl: (chunks) => <span className="tour-hl">{chunks}</span>
              })}
            </p>
            <p className="tour-reveal mx-auto mt-10 max-w-2xl text-lg leading-8 text-[color:var(--ink-soft)]">
              {t(`${tour.key}.includedCloser`)}
            </p>
          </div>
        </section>

        <section>
          <div className="shell tour-reveal pb-20 pt-4 text-center sm:pb-28">
            <p className="tour-eyebrow is-centered">{t("journeyEyebrow")}</p>
            <h2 className="font-display mt-6 text-[clamp(2.6rem,5vw,4rem)] leading-[1.02]">
              {t("journeyTitle")}
            </h2>
          </div>
          {/* Edge to edge: each place fills the screen. */}
          <JourneyStory tour={tour} />
        </section>

        <CabinToggle tour={tour} />

        <section className="py-24 sm:py-32">
          <div className="shell max-w-2xl text-center">
            <p className="tour-eyebrow is-centered tour-reveal">{t("goodToKnowTitle")}</p>
            <ul className="tour-reveal mt-8 leading-7 text-[color:var(--ink-soft)]">
              {goodToKnow.map((line) => (
                <li className="border-t border-[var(--line)] py-4 first:border-t-0" key={line}>
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="tour-closing relative isolate grid min-h-[34rem] place-items-center overflow-hidden bg-[var(--tour-night)] text-center text-white">
          <Image
            alt=""
            className="-z-20 object-cover"
            fill
            quality={90}
            sizes="100vw"
            src={tour.closingImage}
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[rgb(9_23_43/50%)]" />
          <div className="tour-reveal px-6 py-24">
            <h2 className="font-display mb-10 text-[clamp(2.6rem,5vw,4rem)] leading-[1.02]">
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
            <p className="mt-6 text-sm text-white/85">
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
