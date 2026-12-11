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
      <span className="hidden text-sm text-white/70 sm:block">{t(`${tour.key}.name`)}</span>
      <span className="ml-auto text-sm text-white/70">{t("from")}</span>
      <span className="font-display -ml-3 text-2xl">{formatUsd(tour.priceFromUsd)}</span>
      <RequestTourButton className="tour-pill tour-pill-accent h-12">
        {t("request")}
      </RequestTourButton>
    </div>
  );
}
