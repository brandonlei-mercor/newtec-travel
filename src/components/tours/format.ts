import type { Tour } from "@/shared/tours";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

/** Whole dollars, the way a package price is quoted: $4,200. */
export function formatUsd(amount: number): string {
  return usd.format(amount);
}

/*
 * The names the card on the listing and the hero on the tour page share, so
 * the photograph and the title morph from one into the other on navigation.
 * One per tour, because a name must be unique on the page it is captured from.
 */
export function tourPhotoTransition(tour: Tour): string {
  return `tour-photo-${tour.slug}`;
}

export function tourTitleTransition(tour: Tour): string {
  return `tour-title-${tour.slug}`;
}
