// Removes all metadata (EXIF, GPS location, XMP, IPTC, ICC comments) from the
// photos in src/assets/, rewriting each file in place. Run it before committing
// a photo: npm run strip-photo-metadata
//
// With --check it changes nothing and fails if any photo still has metadata.
// CI runs it that way, so a photo with a location in it can't be merged.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, extname } from "node:path";
import sharp from "sharp";

const root = new URL("../src/assets/", import.meta.url).pathname;
const check = process.argv.includes("--check");
const exts = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);

async function* photos(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return; // no src/assets yet
  }
  for (const e of entries) {
    const path = join(dir, e.name);
    if (e.isDirectory()) yield* photos(path);
    else if (exts.has(extname(e.name).toLowerCase())) yield path;
  }
}

export function hasMetadata(meta) {
  return Boolean(meta.exif || meta.xmp || meta.iptc || meta.comments?.length);
}

/**
 * Re-encodes an image without its metadata. PNGs stay lossless and full colour:
 * passing sharp a `quality` for a PNG makes it write a 256-colour palette, which
 * changes the pixels. Other formats are written at quality 90.
 */
export async function stripMetadata(input) {
  const { format } = await sharp(input).metadata();
  // rotate() applies the EXIF orientation to the pixels, so the photo still
  // stands the right way up once the orientation tag is gone. sharp writes no
  // metadata unless asked to.
  const image = sharp(input).rotate();
  if (format === "png") return image.png().toBuffer();
  return image.toFormat(format === "heif" ? "avif" : format, { quality: 90 }).toBuffer();
}

async function main() {
  let found = 0;
  let dirty = 0;
  for await (const path of photos(root)) {
    found++;
    const input = await readFile(path);
    if (!hasMetadata(await sharp(input).metadata())) continue;
    dirty++;
    if (check) {
      console.error(`Has metadata: ${path}`);
      continue;
    }
    await writeFile(path, await stripMetadata(input));
    console.log(`Stripped: ${path}`);
  }

  if (check && dirty) {
    console.error(`${dirty} photo(s) still have metadata. Run: npm run strip-photo-metadata`);
    process.exit(1);
  }
  console.log(`${found} photo(s) checked${check ? "" : `, ${dirty} stripped`}.`);
}

// Only when run as a script, so the test can import stripMetadata.
if (import.meta.main) await main();
