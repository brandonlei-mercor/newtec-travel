import { TOUR_LIST } from "@/shared/tours";
import { TOUR_PHOTO_MANIFEST } from "@/shared/tour-photo-manifest";

/*
 * Tour photographs are sized ahead of time, not on request. The site runs on a
 * small instance, and having next/image resize a 3200px photograph the first
 * time each width is asked for was enough to run it out of memory and restart
 * it mid-request. `pnpm tours:photos` writes each photograph as WebP at these
 * widths into public/images/sized/, and the page picks among them with srcset,
 * so serving a tour photo is only ever sending a file.
 */
export const TOUR_PHOTO_WIDTHS = [640, 1280, 1920, 2560] as const;

/** Every photograph a tour page or card shows, each listed once. */
export function tourPhotoSources(): string[] {
  const sources = new Set<string>();
  for (const tour of TOUR_LIST) {
    sources.add(tour.heroImage);
    sources.add(tour.closingImage);
    sources.add(tour.cabinImages.economy);
    sources.add(tour.cabinImages.business);
    for (const chapter of tour.chapters) sources.add(chapter.image);
  }
  return [...sources];
}

/** Where the copy of `source` at `width` lives, as a public path. */
export function sizedPhotoPath(source: string, width: number): string {
  const name =
    source
      .split("/")
      .pop()
      ?.replace(/\.[a-z]+$/i, "") ?? "";
  return `/images/sized/${name}-${width}.webp`;
}

export type SizedPhoto = { src: string; srcSet: string };

/**
 * The srcset for a sized photograph, using each copy's real pixel width (a
 * source narrower than 2560px yields a smaller largest copy, and the browser
 * must be told its true width to choose well). Falls back to the original file
 * if a photograph has not been sized, so a missing run degrades to a larger
 * download rather than a broken image; a unit test keeps that from shipping.
 */
export function sizedPhoto(source: string): SizedPhoto {
  const widths = (TOUR_PHOTO_MANIFEST as Record<string, readonly number[] | undefined>)[source];
  if (!widths || widths.length === 0) return { src: source, srcSet: "" };
  const srcSet = TOUR_PHOTO_WIDTHS.map((step, index) => {
    const actual = widths[index] ?? step;
    return `${sizedPhotoPath(source, step)} ${actual}w`;
  }).join(", ");
  // The middle size as the plain src, for anything that ignores srcset.
  return { src: sizedPhotoPath(source, 1280), srcSet };
}
