"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import type { Tour } from "@/shared/tours";

type DayLine = { day: string; text: string };

/**
 * The itinerary as a sequence of full-screen scenes, one per place. Each scene
 * is pinned under the header and the next slides up over it, so the journey
 * plays like a film: the photograph settles in, then the number, the place and
 * its days rise into view line by line. Nothing needs a click.
 *
 * Motion is added, never required: the words are in the page from the first
 * render, and only once this component has mounted, and the reader has not
 * asked for less motion, are scenes that have not been reached held back.
 */
export function JourneyStory({ tour }: { tour: Tour }) {
  const t = useTranslations("Tours");
  const rootRef = useRef<HTMLDivElement>(null);
  const total = tour.chapters.length;

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scenes = [...root.querySelectorAll<HTMLElement>(".tour-scene")];
    // A scene already on screen when the page loads is shown as it is; only
    // the ones still below wait to arrive.
    for (const scene of scenes) {
      if (scene.getBoundingClientRect().top < window.innerHeight * 0.6)
        scene.classList.add("is-in");
    }
    root.dataset.animate = "on";
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        }
      },
      // Triggered by position rather than by how much of the scene shows, so
      // it fires on any screen height, a phone on its side included.
      { threshold: 0, rootMargin: "0px 0px -25% 0px" }
    );
    for (const scene of scenes) if (!scene.classList.contains("is-in")) observer.observe(scene);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="tour-journey" ref={rootRef}>
      {tour.chapters.map((chapter, index) => {
        const days = t.raw(`${tour.key}.chapters.${chapter.key}.days`) as DayLine[];
        const range =
          chapter.firstDay === chapter.lastDay
            ? t("dayLabel", { day: chapter.firstDay })
            : t("daysRange", { first: chapter.firstDay, last: chapter.lastDay });
        // Each line arrives a beat after the one above it.
        let beat = 0;
        const line = (): CSSProperties => ({ "--i": beat++ }) as CSSProperties;
        return (
          <Fragment key={chapter.key}>
            <article className="tour-scene" style={{ zIndex: index + 1 }}>
              <div className="tour-scene-photo">
                <Image
                  alt=""
                  className="object-cover"
                  fill
                  quality={90}
                  sizes="100vw"
                  src={chapter.image}
                />
              </div>
              <div aria-hidden="true" className="tour-scene-shade" />
              <div className="tour-scene-body">
                <p aria-hidden="true" className="tour-scene-number tour-scene-line" style={line()}>
                  {String(index + 1).padStart(2, "0")}
                </p>
                <p className="tour-eyebrow on-dark tour-scene-line mt-4" style={line()}>
                  {range}
                </p>
                <h3 className="font-display tour-scene-title tour-scene-line mt-4" style={line()}>
                  {t(`${tour.key}.chapters.${chapter.key}.name`)}
                </h3>
                <p className="tour-scene-mood tour-scene-line mt-4" style={line()}>
                  {t(`${tour.key}.chapters.${chapter.key}.mood`)}
                </p>
                <ol className="tour-scene-days mt-7">
                  {days.map((day) => (
                    <li className="tour-scene-line" key={day.day} style={line()}>
                      <span>{t("dayLabel", { day: day.day })}</span>
                      <span>{day.text}</span>
                    </li>
                  ))}
                </ol>
                <p className="tour-scene-stay tour-scene-line mt-6" style={line()}>
                  {t("starsLabel", { count: chapter.stars })} ·{" "}
                  <b>{t(`${tour.key}.chapters.${chapter.key}.stay`)}</b>
                </p>
              </div>
              <ol aria-hidden="true" className="tour-scene-progress">
                {tour.chapters.map((other, otherIndex) => (
                  <li className={otherIndex === index ? "is-current" : undefined} key={other.key} />
                ))}
              </ol>
            </article>
            {index < total - 1 ? <div aria-hidden="true" className="tour-scene-pause" /> : null}
          </Fragment>
        );
      })}
    </div>
  );
}
