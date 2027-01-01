// Renders the home page's social preview image (public/og.png, 1200x630) from the headline, in the site's
// dark style. The icons are made by scripts/make-icons.mjs, which "npm run social-images" runs next.
// Run after changing the headline or the colours:  npm run social-images
// Needs Playwright with Chromium (npx playwright install chromium).
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { profile } from "../src/data/profile.ts";
import { boat } from "../src/lib/boat.mjs";
import { token } from "../src/lib/design-tokens.mjs";

// require() so a globally installed Playwright (NODE_PATH) also works.
const { chromium } = createRequire(import.meta.url)("playwright");

const root = fileURLToPath(new URL("..", import.meta.url));
// Inlined as a data URL: a page loaded with setContent can't read file:// fonts.
const font = async (name) =>
  `data:font/woff2;base64,${(await readFile(`${root}node_modules/@fontsource-variable/${name}/files/${name}-latin-wght-normal.woff2`)).toString("base64")}`;
const [sans, mono] = [await font("geist"), await font("geist-mono")];

const [bg, text, silver, track, accent] = ["--color-bg", "--color-text", "--color-silver", "--color-outline", "--accent"].map(token);

const { headline } = profile;
const tagline = "IT student at Griffith University · Cloud, data and security";

const page = (body, size) => `<!doctype html><html><head><style>
@font-face { font-family: Geist; src: url("${sans}") format("woff2"); font-weight: 100 900; }
@font-face { font-family: "Geist Mono"; src: url("${mono}") format("woff2"); font-weight: 100 900; }
html, body { margin: 0; width: ${size.width}px; height: ${size.height}px; background: ${bg}; }
body { font-family: Geist, sans-serif; color: ${text}; -webkit-font-smoothing: antialiased; }
</style></head><body>${body}</body></html>`;

const og = page(
  `<div style="box-sizing:border-box;width:1200px;height:630px;padding:80px 88px;display:flex;flex-direction:column;justify-content:space-between;">
    <div style="display:flex;align-items:center;gap:18px;font-family:'Geist Mono';font-size:22px;color:${accent};letter-spacing:0.08em;text-transform:uppercase;"><svg width="44" height="44" viewBox="${boat.viewBox}" fill="none" stroke="${accent}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="${boat.hull}${boat.deck}${boat.flag}"/></svg>Portfolio · Work and case studies</div>
    <div style="font-size:72px;line-height:1.08;font-weight:400;letter-spacing:-0.035em;">${headline}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;font-size:24px;letter-spacing:-0.01em;color:${silver};">
      <span>${tagline}</span>
      <span style="display:block;width:140px;height:10px;border-radius:5px;background:${track};overflow:hidden;"><span style="display:block;width:50%;height:10px;background:${accent};"></span></span>
    </div>
  </div>`,
  { width: 1200, height: 630 },
);

const browser = await chromium.launch();
async function shot(html, size, path) {
  const p = await browser.newPage({ viewport: size, deviceScaleFactor: 1 });
  await p.setContent(html, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path, omitBackground: false });
  await p.close();
}
await shot(og, { width: 1200, height: 630 }, `${root}public/og.png`);
await browser.close();

console.log("Wrote public/og.png");
