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

function hasMetadata(meta) {
  return Boolean(meta.exif || meta.xmp || meta.iptc || meta.comments?.length);
}

let found = 0;
let dirty = 0;
for await (const path of photos(root)) {
  found++;
  const input = await readFile(path);
  const meta = await sharp(input).metadata();
  if (!hasMetadata(meta)) continue;
  dirty++;
  if (check) {
    console.error(`Has metadata: ${path}`);
    continue;
  }
  // rotate() applies the EXIF orientation to the pixels, so the photo still
  // stands the right way up once the orientation tag is gone. sharp writes no
  // metadata unless asked to.
  const format = meta.format === "heif" ? "avif" : meta.format;
  const output = await sharp(input).rotate().toFormat(format, { quality: 90 }).toBuffer();
  await writeFile(path, output);
  console.log(`Stripped: ${path}`);
}

if (check && dirty) {
  console.error(`${dirty} photo(s) still have metadata. Run: npm run strip-photo-metadata`);
  process.exit(1);
}
console.log(`${found} photo(s) checked${check ? "" : `, ${dirty} stripped`}.`);
