"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTourRequest } from "@/components/tours/tour-request";
import { formatUsd } from "@/components/tours/format";
import type { Tour } from "@/shared/tours";
import { cn } from "@/shared/utils";

/**
 * Economy or Business, shown rather than described: the choice crossfades the
 * photograph and the line under it, and carries into the request form so the
 * agency is asked to quote the cabin the customer was looking at. It follows
 * straight on from the journey's last scene, full screen and dark, so the two
 * read as one evening rather than as a panel dropped onto the page.
 */
export function CabinToggle({ tour }: { tour: Tour }) {
  const t = useTranslations("Tours");
  const { business, setBusiness, open } = useTourRequest();

  return (
    <section className="tour-cabin relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-hidden bg-[var(--tour-night)] text-white">
      <Image
        alt=""
        className={cn("tour-cabin-photo -z-20 object-cover", business && "is-off")}
        fill
        quality={90}
        sizes="100vw"
        src={tour.cabinImages.economy}
      />
      <Image
        alt=""
        className={cn("tour-cabin-photo -z-20 object-cover", !business && "is-off")}
        fill
        quality={90}
        sizes="100vw"
        src={tour.cabinImages.business}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(8_12_22/90%)_0%,rgb(8_12_22/55%)_50%,rgb(8_12_22/15%)_100%)]"
      />
      <div className="shell tour-reveal py-24">
        <p className="tour-eyebrow on-dark">{t("upgradeEyebrow")}</p>
        <h2 className="font-display mt-6 text-[clamp(2.8rem,6vw,5rem)] leading-[0.98]">
          {t("upgradeTitle")}
        </h2>
        <p className="font-display mt-4 text-xl italic text-white/85 sm:text-2xl">
          {t("upgradeSubtitle")}
        </p>

        {/* Two pressed-or-not buttons rather than a radio group: each is an
            ordinary tab stop, so the control works from a keyboard without
            reimplementing arrow-key roving. */}
        <div
          aria-label={t("cabinLabel")}
          className={cn("tour-segment mt-12", business && "is-second")}
          role="group"
        >
          <span aria-hidden="true" className="tour-segment-pill" />
          <button aria-pressed={!business} onClick={() => setBusiness(false)} type="button">
            {t("economy")}
          </button>
          <button aria-pressed={business} onClick={() => setBusiness(true)} type="button">
            {t("business")}
          </button>
        </div>

        {/* Both lines stay in the DOM so they can crossfade; the hidden one is
            hidden from assistive technology too, so only one is ever read. */}
        <div className="relative mt-8 h-24">
          <p aria-hidden={business} className={cn("tour-swap", business && "is-off")}>
            <span className="font-display block text-[2.6rem] leading-tight">
              {formatUsd(tour.priceUsd)}
            </span>
            <span className="mt-1 block text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-white/70">
              {t("economyLine")}
            </span>
          </p>
          <p aria-hidden={!business} className={cn("tour-swap", !business && "is-off")}>
            {/* Opens the request form, where Business Class is already
                switched on because it is switched on here. */}
            <button
              className="tour-contact font-display inline-flex items-center gap-4 text-[2.6rem] leading-tight"
              onClick={open}
              type="button"
            >
              {t("businessTitle")}
              <ArrowRight aria-hidden="true" className="tour-arrow" size={26} strokeWidth={1.4} />
            </button>
            <span className="mt-1 block text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-white/70">
              {t("businessLine")}
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
