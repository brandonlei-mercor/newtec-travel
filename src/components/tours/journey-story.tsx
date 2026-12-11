"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { Tour } from "@/shared/tours";
import { cn } from "@/shared/utils";

type DayLine = { day: string; text: string };

/**
 * The itinerary told as one continuous story. On a wide screen a photograph
 * stays pinned beside the text and fades into the next place as each chapter
 * reaches the middle of the screen; on a phone each chapter simply carries its
 * own photograph. Nothing needs a click: the days are read by scrolling.
 */
export function JourneyStory({ tour }: { tour: Tour }) {
  const t = useTranslations("Tours");
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);
  // The furthest chapter reached so far. Pinned photographs are only mounted up
  // to one past it, so the next one is ready to fade in without all seven
  // full-size photographs downloading the moment the story comes into view.
  const [reached, setReached] = useState(0);
  const total = tour.chapters.length;

  useEffect(() => {
    // A thin band across the middle of the screen: the chapter inside it is
    // the one being read, so its photograph is the one shown.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const index = Number((entry.target as HTMLElement).dataset.index);
            setActive(index);
            setReached((current) => Math.max(current, index));
          }
        }
      },
      { rootMargin: "-48% 0px -48% 0px" }
    );
    for (const element of chapterRefs.current) if (element) observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const current = tour.chapters[active] ?? tour.chapters[0];

  return (
    <div className="tour-story">
      <div aria-hidden="true" className="tour-story-media">
        <div className="tour-story-frame">
          {tour.chapters.map((chapter, index) =>
            index > reached + 1 ? null : (
              <Image
                alt=""
                className={cn("tour-story-photo object-cover", index === active && "is-active")}
                fill
                key={chapter.key}
                quality={90}
                sizes="(min-width: 1024px) 80vw, 100vw"
                src={chapter.image}
              />
            )
          )}
          <div className="tour-story-shade" />
          <ol className="tour-story-index">
            {tour.chapters.map((chapter, index) => (
              <li className={index === active ? "is-active" : undefined} key={chapter.key}>
                {t(`${tour.key}.chapters.${chapter.key}.name`)}
              </li>
            ))}
          </ol>
          {current ? (
            <p className="tour-story-caption" key={current.key}>
              <span className="tour-story-count">
                {String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
              <span className="font-display block text-[2.4rem] leading-none">
                {t(`${tour.key}.chapters.${current.key}.name`)}
              </span>
            </p>
          ) : null}
        </div>
      </div>

      <div className="tour-story-text">
        {tour.chapters.map((chapter, index) => {
          const days = t.raw(`${tour.key}.chapters.${chapter.key}.days`) as DayLine[];
          const range =
            chapter.firstDay === chapter.lastDay
              ? t("dayLabel", { day: chapter.firstDay })
              : t("daysRange", { first: chapter.firstDay, last: chapter.lastDay });
          return (
            <article
              className={cn("tour-chapter", index === active && "is-active")}
              data-index={index}
              key={chapter.key}
              ref={(element) => {
                chapterRefs.current[index] = element;
              }}
            >
              <div className="tour-chapter-photo">
                <Image
                  alt=""
                  className="object-cover"
                  fill
                  quality={90}
                  sizes="92vw"
                  src={chapter.image}
                />
              </div>
              <p className="eyebrow">{range}</p>
              <h3 className="font-display mt-3 text-[2.4rem] leading-[1.05]">
                {t(`${tour.key}.chapters.${chapter.key}.name`)}
              </h3>
              <p className="font-display mt-3 text-lg italic text-[color:var(--ink-soft)]">
                {t(`${tour.key}.chapters.${chapter.key}.mood`)}
              </p>
              <ol className="mt-7">
                {days.map((line) => (
                  <li className="tour-chapter-day" key={line.day}>
                    <span className="tour-chapter-day-label">
                      {t("dayLabel", { day: line.day })}
                    </span>
                    <span>{line.text}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-sm text-[color:var(--ink-soft)]">
                {t("stay")} ·{" "}
                <span className="font-semibold text-[color:var(--ink)]">
                  {t(`${tour.key}.chapters.${chapter.key}.stay`)}
                </span>{" "}
                <span
                  aria-label={t("starsLabel", { count: chapter.stars })}
                  className="tracking-[1px] text-[#8a6416]"
                  role="img"
                >
                  {"★".repeat(chapter.stars)}
                </span>
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
