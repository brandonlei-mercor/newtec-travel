/*
 * Writes every tour photograph as WebP at fixed widths into
 * public/images/sized/, and records each copy's real width in
 * src/shared/tour-photo-manifest.ts. Run it again after adding or replacing a
 * tour photograph:
 *
 *   pnpm tours:photos
 *
 * The site serves these files as they are. Resizing on request through
 * next/image made the small production instance run out of memory on large
 * photographs, so the work happens here, once, instead.
 *
 * sharp is not a dependency of this project; it is loaded through next, which
 * already ships it for its own image optimizer, so this adds nothing to install.
 */
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { sizedPhotoPath, TOUR_PHOTO_WIDTHS, tourPhotoSources } from "../src/shared/tour-photos";

/** The slice of sharp's API this script uses; sharp's own types are not installed here. */
type Pipeline = {
  rotate(): Pipeline;
  resize(options: { width: number; withoutEnlargement: boolean }): Pipeline;
  webp(options: { quality: number; effort: number }): Pipeline;
  toFile(file: string): Promise<{ width: number }>;
};
type Sharp = (input: string) => Pipeline;
const projectRequire = createRequire(path.resolve(process.cwd(), "package.json"));
const sharp = createRequire(projectRequire.resolve("next/package.json"))("sharp") as Sharp;

const PUBLIC = path.resolve(process.cwd(), "public");
const QUALITY = 82;

/** Resolves a public path and refuses anything that would land outside public/. */
function inPublic(publicPath: string): string {
  const resolved = path.resolve(PUBLIC, `.${publicPath}`);
  if (!resolved.startsWith(`${PUBLIC}${path.sep}`)) {
    throw new Error(`refusing a path outside public/: ${publicPath}`);
  }
  return resolved;
}

async function main(): Promise<void> {
  const manifest: Record<string, number[]> = {};
  await mkdir(inPublic("/images/sized"), { recursive: true });

  // Copies are named by file name alone, so two photographs sharing one would
  // overwrite each other; stop rather than ship the wrong photograph.
  const seen = new Map<string, string>();
  for (const source of tourPhotoSources()) {
    const name = sizedPhotoPath(source, 0);
    const earlier = seen.get(name);
    if (earlier) throw new Error(`${source} and ${earlier} share a file name`);
    seen.set(name, source);
  }

  for (const source of tourPhotoSources()) {
    const input = inPublic(source);
    const widths: number[] = [];
    for (const width of TOUR_PHOTO_WIDTHS) {
      const output = inPublic(sizedPhotoPath(source, width));
      const info = await sharp(input)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: QUALITY, effort: 5 })
        .toFile(output);
      widths.push(info.width);
    }
    manifest[source] = widths;
    console.log(`${source}: ${widths.join(", ")}`);
  }

  const body = Object.entries(manifest)
    .map(([source, widths]) => `  ${JSON.stringify(source)}: [${widths.join(", ")}]`)
    .join(",\n");
  const manifestFile = [
    "/*",
    " * Written by `pnpm tours:photos` (scripts/render-tour-photos.ts); do not edit.",
    " * The real pixel width of each sized copy of each tour photograph, in the",
    " * order of TOUR_PHOTO_WIDTHS.",
    " */",
    "export const TOUR_PHOTO_MANIFEST = {",
    body,
    "} as const;",
    ""
  ].join("\n");
  await writeFile(path.resolve(process.cwd(), "src/shared/tour-photo-manifest.ts"), manifestFile);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
