import type { CSSProperties } from "react";
import { sizedPhoto } from "@/shared/tour-photos";
import { cn } from "@/shared/utils";

/**
 * A tour photograph filling its (positioned) parent, served from the copies
 * `pnpm tours:photos` sized ahead of time. A plain img rather than next/image
 * on purpose: next/image would resize the photograph on request, and doing that
 * to large photographs is what ran the production instance out of memory. Here
 * the browser simply chooses one of the ready-made files from the srcset.
 */
export function TourPhoto({
  src,
  sizes,
  className,
  style,
  priority = false
}: {
  src: string;
  sizes: string;
  className?: string;
  style?: CSSProperties;
  /** The first photograph on screen: fetched at once and first, not lazily. */
  priority?: boolean;
}) {
  const photo = sizedPhoto(src);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- deliberate, see above
    <img
      alt=""
      className={cn("absolute inset-0 size-full object-cover", className)}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      loading={priority ? "eager" : "lazy"}
      sizes={sizes}
      src={photo.src}
      srcSet={photo.srcSet || undefined}
      style={style}
    />
  );
}
