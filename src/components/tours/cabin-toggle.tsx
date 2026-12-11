"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useTourRequest } from "@/components/tours/tour-request";
import { formatUsd } from "@/components/tours/format";
import type { Tour } from "@/shared/tours";
import { cn } from "@/shared/utils";

/**
 * Economy or Business, shown rather than described: the switch crossfades the
 * photograph and the line under it, and the choice carries into the request
 * form so the agency is asked to quote the cabin the customer was looking at.
 */
export function CabinToggle({ tour }: { tour: Tour }) {
  const t = useTranslations("Tours");
  const { business, setBusiness } = useTourRequest();

  return (
    <section className="tour-cabin relative isolate flex min-h-[38rem] items-center overflow-hidden text-white">
      <Image
        alt=""
        className={cn("tour-cabin-photo -z-20 object-cover", business && "is-off")}
        fill
        sizes="100vw"
        src={tour.cabinImages.economy}
      />
      <Image
        alt=""
        className={cn("tour-cabin-photo -z-20 object-cover", !business && "is-off")}
        fill
        sizes="100vw"
        src={tour.cabinImages.business}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(8_18_34/88%)_0%,rgb(8_18_34/42%)_60%,transparent)]"
      />
      <div className="shell tour-reveal py-20">
        <p className="eyebrow !text-[#e3c27a]">{t("upgradeEyebrow")}</p>
        <h2 className="font-display mt-4 text-[clamp(2.4rem,4.6vw,3.6rem)] leading-[1.02]">
          {t("upgradeTitle")}
        </h2>
        <p className="font-display mt-3 text-xl italic text-white/80">{t("upgradeSubtitle")}</p>

        {/* Two pressed-or-not buttons rather than a radio group: each is an
            ordinary tab stop, so the control works from a keyboard without
            reimplementing arrow-key roving. */}
        <div
          aria-label={t("cabinLabel")}
          className={cn("tour-segment mt-10", business && "is-second")}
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
        <div className="relative mt-7 h-20">
          <p aria-hidden={business} className={cn("tour-swap", business && "is-off")}>
            <span className="font-display block text-[2.2rem] leading-tight">
              <span className="font-sans text-base text-white/70">{t("from")} </span>
              {formatUsd(tour.priceFromUsd)}
            </span>
            <span className="block text-sm text-white/70">{t("economyLine")}</span>
          </p>
          <p aria-hidden={!business} className={cn("tour-swap", !business && "is-off")}>
            <span className="font-display block text-[2.2rem] leading-tight">
              {t("businessTitle")}
            </span>
            <span className="block text-sm text-white/70">{t("businessLine")}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
