// Makes every icon from one SVG, public/favicon.svg: the gold boat on its own, in the colours of
// src/styles/global.css. Run with "npm run social-images" after changing the colours, then
// raise the ?v= on the icon links (Base.astro and the manifest below) so browsers fetch them.
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { profile } from "../src/data/profile.ts";
import { boat } from "../src/lib/boat.mjs";
import { token } from "../src/lib/design-tokens.mjs";

const out = (name) => fileURLToPath(new URL(`../public/${name}`, import.meta.url));
const version = "?v=4";
const [bg, accent] = ["--color-bg", "--accent"].map(token);

// Heavier than the logo, so it still shows at 16px, and as big as the tab allows.
const mark = (x, size) =>
  `<svg x="${x}" y="${x}" width="${size}" height="${size}" viewBox="110 46 284 284" fill="none" stroke="${accent}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"><path d="${boat.hull}${boat.deck}${boat.flag}"/></svg>`;
const icon = (content) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${content}</svg>\n`;
const svg = icon(mark(0, 32));
await writeFile(out("favicon.svg"), svg);

// sharp writes no metadata unless asked to. 72dpi draws the SVG at 32px, so scale that up.
const draw = (size, source = svg) => sharp(Buffer.from(source), { density: (72 * size) / 32 }).resize(size, size);
// Home screens cut their own corners and show transparency as black, so these keep the carbon
// background and leave the boat some room.
for (const [name, size] of [["apple-touch-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512]]) {
  await writeFile(out(name), await draw(size, icon(mark(4, 24))).flatten({ background: bg }).png().toBuffer());
}

// favicon.ico holding a 16px and a 32px PNG (ICO files may embed PNG data as-is).
const sizes = [16, 32];
const images = await Promise.all(sizes.map((size) => draw(size).ensureAlpha().png().toBuffer()));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(sizes.length, 4);
let at = header.length;
images.forEach((image, i) => {
  const entry = 6 + 16 * i;
  header.writeUInt8(sizes[i], entry); // width
  header.writeUInt8(sizes[i], entry + 1); // height
  header.writeUInt16LE(1, entry + 4); // colour planes
  header.writeUInt16LE(32, entry + 6); // bits per pixel
  header.writeUInt32LE(image.length, entry + 8);
  header.writeUInt32LE(at, entry + 12);
  at += image.length;
});
await writeFile(out("favicon.ico"), Buffer.concat([header, ...images]));

const manifest = {
  name: profile.name,
  start_url: "/",
  display: "browser",
  background_color: bg,
  theme_color: bg,
  icons: [192, 512].map((size) => ({ src: `/icon-${size}.png${version}`, sizes: `${size}x${size}`, type: "image/png" })),
};
await writeFile(out("site.webmanifest"), `${JSON.stringify(manifest, null, 2)}\n`);

console.log("Wrote public/favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png and site.webmanifest");
