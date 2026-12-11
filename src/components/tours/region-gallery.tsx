"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { runViewTransition } from "@/components/shared/view-transitions";
import type { Tour } from "@/shared/tours";

type DayLine = { day: string; text: string };

const SHARED_NAME = "tour-region-photo";

/**
 * The itinerary as five photographs, one per region. The one under the cursor
 * widens; clicking it grows its photograph into a dialog that lists the days,
 * one line each, so the page itself carries almost no text.
 */
export function RegionGallery({ tour }: { tour: Tour }) {
  const t = useTranslations("Tours");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cardPhotos = useRef<(HTMLImageElement | null)[]>([]);
  const dialogPhoto = useRef<HTMLImageElement>(null);
  const [current, setCurrent] = useState(0);
  const region = tour.regions[current] ?? tour.regions[0];
  if (!region) return null;
  const days = t.raw(`${tour.key}.regions.${region.key}.days`) as DayLine[];

  function openRegion(index: number) {
    const card = cardPhotos.current[index];
    if (card) card.style.viewTransitionName = SHARED_NAME;
    runViewTransition(() => {
      if (card) card.style.viewTransitionName = "";
      if (dialogPhoto.current) dialogPhoto.current.style.viewTransitionName = SHARED_NAME;
      setCurrentNow(index);
      dialogRef.current?.showModal();
    });
  }

  function closeRegion() {
    const dialog = dialogRef.current;
    if (!dialog?.open) return;
    const card = cardPhotos.current[current];
    const transition = runViewTransition(() => {
      if (dialogPhoto.current) dialogPhoto.current.style.viewTransitionName = "";
      if (card) card.style.viewTransitionName = SHARED_NAME;
      dialog.close();
    });
    // Released once the morph is over, so reopening another region straight
    // away never finds the name on two photographs at once.
    const release = () => {
      if (card) card.style.viewTransitionName = "";
    };
    if (transition) transition.finished.then(release, release);
    else release();
  }

  function step(offset: number) {
    const count = tour.regions.length;
    // From the latest state, not the render's, so quick clicks each count.
    runViewTransition(() =>
      flushSync(() => setCurrent((index) => (index + offset + count) % count))
    );
  }

  /*
   * A view transition captures the new state as soon as its callback returns,
   * so the region change has to reach the DOM synchronously inside it.
   */
  function setCurrentNow(index: number) {
    flushSync(() => setCurrent(index));
  }

  return (
    <>
      <div className="tour-gallery tour-reveal mt-14">
        {tour.regions.map((item, index) => (
          <button
            aria-haspopup="dialog"
            className="tour-region"
            key={item.key}
            onClick={() => openRegion(index)}
            type="button"
          >
            <Image
              alt=""
              className="tour-region-photo object-cover"
              fill
              ref={(element) => {
                cardPhotos.current[index] = element;
              }}
              sizes="(min-width: 1024px) 40vw, 75vw"
              src={item.image}
            />
            <span className="tour-region-text">
              <span className="block text-[0.72rem] font-bold tracking-[0.14em] text-white/70">
                {t("daysRange", { first: item.firstDay, last: item.lastDay }).toUpperCase()}
              </span>
              <span className="font-display mt-2 block text-[1.6rem] leading-[1.05]">
                {t(`${tour.key}.regions.${item.key}.short`)}
              </span>
              <span className="tour-region-more mt-3 inline-flex items-center gap-2 text-[0.82rem] font-semibold">
                {t("seeDays")} <ArrowRight aria-hidden="true" size={14} />
              </span>
            </span>
          </button>
        ))}
      </div>

      <dialog
        aria-labelledby="tour-region-title"
        className="tour-region-dialog"
        onCancel={(event) => {
          event.preventDefault();
          closeRegion();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeRegion();
        }}
        ref={dialogRef}
      >
        <div className="grid h-full md:grid-cols-[1.05fr_1fr]">
          <div className="relative min-h-48">
            {/* A plain img rather than next/image: its src changes inside the
                transition, and the optimizer's lazy swap would race the capture. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt=""
              className="absolute inset-0 size-full object-cover"
              ref={dialogPhoto}
              src={region.image}
            />
          </div>
          <div className="flex flex-col overflow-auto px-7 pb-7 pt-9 sm:px-11 sm:pt-12">
            <p className="eyebrow">
              {t("daysRange", { first: region.firstDay, last: region.lastDay })}
            </p>
            <h3 className="font-display mt-2 text-[2.4rem] leading-none" id="tour-region-title">
              {t(`${tour.key}.regions.${region.key}.name`)}
            </h3>
            <ol className="mt-7" key={region.key}>
              {days.map((line, index) => (
                <li
                  className="tour-day grid grid-cols-[4.5rem_1fr] gap-3 border-t border-[var(--line)] py-4"
                  key={line.day}
                  style={{ "--i": index } as CSSProperties}
                >
                  <span className="pt-0.5 text-[0.72rem] font-bold tracking-[0.12em] text-[#a4522a]">
                    {t("dayLabel", { day: line.day }).toUpperCase()}
                  </span>
                  <span>{line.text}</span>
                </li>
              ))}
            </ol>
            <p className="mt-auto pt-6 text-sm text-[color:var(--ink-soft)]">
              {t("stay")} ·{" "}
              <span className="font-semibold text-[color:var(--ink)]">
                {t(`${tour.key}.regions.${region.key}.stay`)}
              </span>{" "}
              <span
                aria-label={t("starsLabel", { count: region.stars })}
                className="tracking-[1px] text-[#c99a2e]"
                role="img"
              >
                {"★".repeat(region.stars)}
              </span>
            </p>
            <div className="mt-5 flex gap-2">
              <button
                aria-label={t("previous")}
                className="tour-round"
                onClick={() => step(-1)}
                type="button"
              >
                <ArrowLeft aria-hidden="true" size={17} />
              </button>
              <button
                aria-label={t("next")}
                className="tour-round"
                onClick={() => step(1)}
                type="button"
              >
                <ArrowRight aria-hidden="true" size={17} />
              </button>
            </div>
          </div>
        </div>
        <button
          aria-label={t("close")}
          className="tour-round absolute right-4 top-4 bg-white"
          onClick={closeRegion}
          type="button"
        >
          <X aria-hidden="true" size={17} />
        </button>
      </dialog>
    </>
  );
}
