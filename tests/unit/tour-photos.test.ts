import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { TOUR_PHOTO_MANIFEST } from "@/shared/tour-photo-manifest";
import {
  sizedPhoto,
  sizedPhotoPath,
  TOUR_PHOTO_WIDTHS,
  tourPhotoSources
} from "@/shared/tour-photos";

const publicFile = (publicPath: string) => path.resolve(process.cwd(), "public", `.${publicPath}`);

/*
 * The tour pages never resize a photograph on request: they choose among
 * copies made ahead of time by `pnpm tours:photos`. A photograph added to a
 * tour without running it would silently fall back to the full-size original,
 * so this fails instead.
 */
describe("tour photographs", () => {
  it("has every size of every tour photograph on disk and in the manifest", () => {
    const manifest = TOUR_PHOTO_MANIFEST as Record<string, readonly number[] | undefined>;
    for (const source of tourPhotoSources()) {
      expect(manifest[source], `${source} is missing from the manifest`).toHaveLength(
        TOUR_PHOTO_WIDTHS.length
      );
      for (const width of TOUR_PHOTO_WIDTHS) {
        const file = sizedPhotoPath(source, width);
        expect(existsSync(publicFile(file)), `${file} is missing`).toBe(true);
      }
    }
  });

  it("offers the browser each sized copy at its real width", () => {
    const photo = sizedPhoto("/images/travel/phu-quoc-bai-kem.jpg");
    // This source is 2400px wide, so its largest copy must say 2400w, not 2560w.
    expect(photo.srcSet).toContain("/images/sized/phu-quoc-bai-kem-2560.webp 2400w");
    expect(photo.srcSet.split(", ")).toHaveLength(TOUR_PHOTO_WIDTHS.length);
    expect(photo.src).toBe("/images/sized/phu-quoc-bai-kem-1280.webp");
  });

  it("falls back to the original for a photograph that was never sized", () => {
    expect(sizedPhoto("/images/travel/not-sized.jpg")).toEqual({
      src: "/images/travel/not-sized.jpg",
      srcSet: ""
    });
  });
});
