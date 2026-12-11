"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { RequestTourButton } from "@/components/tours/tour-request";
import { formatUsd } from "@/components/tours/format";
import type { Tour } from "@/shared/tours";
import { cn } from "@/shared/utils";

/**
 * The price and the one action, kept within reach once the hero has scrolled
 * away. It rises in only then, so the first screen stays a single photograph.
 */
export function PriceBar({ tour, heroId }: { tour: Tour; heroId: string }) {
  const t = useTranslations("Tours");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById(heroId);
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry?.isIntersecting));
    observer.observe(hero);
    return () => observer.disconnect();
  }, [heroId]);

  return (
    <div
      aria-hidden={!visible}
      className={cn("tour-bar", visible && "is-visible")}
      inert={!visible}
    >
      <span className="font-display hidden text-lg text-white/85 sm:block">
        {t(`${tour.key}.name`)}
      </span>
      {/* Price and label stack on a narrow phone and sit side by side above
          it, so neither the label nor the button ever breaks across lines. */}
      <span className="ml-auto flex flex-col items-end leading-none sm:flex-row sm:items-baseline sm:gap-2">
        <span className="font-display text-2xl">{formatUsd(tour.priceUsd)}</span>
        <span className="mt-1 whitespace-nowrap text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-white/70 sm:mt-0 sm:text-[0.68rem]">
          {t("allInclusive")}
        </span>
      </span>
      <RequestTourButton className="tour-pill tour-pill-accent h-12 whitespace-nowrap px-5 sm:px-[26px]">
        {t("request")}
      </RequestTourButton>
    </div>
  );
}
