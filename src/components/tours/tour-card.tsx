import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { TransitionLink } from "@/components/shared/view-transitions";
import { formatUsd, tourPhotoTransition, tourTitleTransition } from "@/components/tours/format";
import type { Tour } from "@/shared/tours";

/**
 * The one large photograph a tour is sold on. Clicking it grows the photograph
 * into the tour page's full-screen hero: both carry the same transition name.
 */
export async function TourCard({ tour, priority = false }: { tour: Tour; priority?: boolean }) {
  const t = await getTranslations("Tours");
  const name = t(`${tour.key}.name`);

  return (
    <TransitionLink
      aria-label={t("openLabel", { name })}
      className="tour-card group relative isolate block h-[26rem] overflow-hidden rounded-[28px] bg-[var(--tour-night)] text-white no-underline shadow-[0_30px_80px_rgb(16_35_63/18%)] sm:h-[34rem]"
      href={`/tours/${tour.slug}`}
    >
      <Image
        alt=""
        className="tour-card-photo -z-20 object-cover"
        fill
        priority={priority}
        quality={90}
        sizes="(min-width: 1220px) 1180px, 100vw"
        src={tour.heroImage}
        style={{ viewTransitionName: tourPhotoTransition(tour) }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_35%,rgb(9_23_43/82%))]"
      />
      <span className="tour-glass absolute left-5 top-5 rounded-full px-4 py-2 text-[0.8rem] font-semibold sm:left-7 sm:top-7">
        {t(`${tour.key}.badge`)}
      </span>
      <span className="absolute right-5 top-5 rounded-full bg-[var(--paper)] px-4 py-2 text-[0.82rem] text-[color:var(--ink)] sm:right-7 sm:top-7">
        <span className="font-display text-lg">{formatUsd(tour.priceUsd)}</span> {t("allInclusive")}
      </span>
      <div className="absolute inset-x-6 bottom-7 flex items-end gap-6 sm:inset-x-12 sm:bottom-11">
        <div>
          <h2
            className="font-display w-fit text-[clamp(2.2rem,4.6vw,3.4rem)] leading-none"
            style={{ viewTransitionName: tourTitleTransition(tour) }}
          >
            {name}
          </h2>
          <p className="mt-3 text-white/80">{t(`${tour.key}.summary`)}</p>
        </div>
        <span
          aria-hidden="true"
          className="tour-card-go ml-auto grid size-14 shrink-0 place-items-center rounded-full bg-[var(--paper)] text-[color:var(--ink)] sm:size-16"
        >
          <ArrowRight size={22} strokeWidth={1.8} />
        </span>
      </div>
    </TransitionLink>
  );
}
