// Checks the link preview of every page in dist/: the Open Graph and Twitter tags are
// there, and og:image is a 1200x630 PNG in dist/ with no metadata and nothing cut off.
// Each case study needs an image of its own. "npm run build" runs it last, so a bad preview can't deploy.
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { token } from "../src/lib/design-tokens.mjs";
import { hasMetadata } from "./strip-photo-metadata.mjs";

const site = "https://decarlostp.github.io";
const required = [
  "og:title",
  "og:description",
  "og:type",
  "og:url",
  "og:image",
  "og:image:width",
  "og:image:height",
  "og:image:alt",
  "twitter:card",
  "twitter:image",
];

/** Every <meta property|name="..."> in the page, as name -> list of values. */
function metaTags(html) {
  const tags = new Map();
  for (const [tag] of html.matchAll(/<meta\s[^>]*>/g)) {
    const key = tag.match(/\s(?:property|name)="([^"]*)"/)?.[1];
    if (!key) continue;
    tags.set(key, [...(tags.get(key) ?? []), tag.match(/\scontent="([^"]*)"/)?.[1] ?? ""]);
  }
  return tags;
}

const margin = 60;
/** The label at the top is in the accent colour too, so only look for the bar near the bottom. */
const barFrom = 420;

/** Text that runs off the image leaves something in the margin, or pushes the accent bar out. */
async function isCutOff(file, accentHex) {
  const bar = [1, 3, 5].map((i) => parseInt(accentHex.slice(i, i + 2), 16));
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  let accent = false;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels;
      const inMargin = x < margin || y < margin || x >= width - margin || y >= height - margin;
      // Every pixel in the margin has to match the top-left corner.
      if (inMargin && [0, 1, 2].some((c) => Math.abs(data[i + c] - data[c]) > 8)) return true;
      accent ||= y >= barFrom && bar.every((c, j) => data[i + j] === c);
    }
  }
  return !accent;
}

async function imageProblem(dist, url, accent) {
  if (!url.startsWith(`${site}/`)) return `og:image isn't an absolute URL on ${site}: ${url}`;
  const path = new URL(url).pathname;
  let file, meta;
  try {
    file = await readFile(join(dist, path));
    meta = await sharp(file).metadata();
  } catch {
    return `og:image ${path} is missing or isn't an image`;
  }
  if (meta.format !== "png") return `og:image ${path} is ${meta.format}, not png`;
  if (meta.width !== 1200 || meta.height !== 630) return `og:image ${path} is ${meta.width}x${meta.height}, not 1200x630`;
  if (hasMetadata(meta)) return `og:image ${path} has metadata`;
  if (await isCutOff(file, accent)) return `og:image ${path} is cut off: something is in the ${margin}px margin, or the accent bar is missing`;
}

/** Returns the number of pages and a list of problems, empty when every preview is fine. */
export async function checkPreviews(dist) {
  const pages = (await readdir(dist, { recursive: true })).filter((f) => f.endsWith(".html")).sort();
  const problems = pages.length ? [] : [`no pages in ${dist}`];
  const usedBy = new Map();
  for (const page of pages) {
    const html = await readFile(join(dist, page), "utf8");
    const tags = metaTags(html);
    // A case study with its own accent sets it on <html>, and its image uses it too.
    const accent = html.match(/<html[^>]*--accent:\s*(#[0-9a-f]{6})/i)?.[1] ?? token("--accent");
    const report = (problem) => problems.push(`${page}: ${problem}`);
    const value = (key) => tags.get(key)?.[0] ?? "";
    for (const key of required) {
      const count = tags.get(key)?.length ?? 0;
      if (count > 1) report(`${key} appears ${count} times`);
      else if (!value(key).trim()) report(`${key} is missing`);
    }
    if (value("og:description") !== value("description")) report("og:description isn't the page's description");
    if (value("twitter:card") !== "summary_large_image") report("twitter:card isn't summary_large_image");
    if (value("og:image:width") !== "1200" || value("og:image:height") !== "630") report("og:image size tags aren't 1200 and 630");
    if (value("twitter:image") !== value("og:image")) report("twitter:image isn't og:image");

    const path = `/${page.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "")}`.replace(/(.)\/$/, "$1");
    if (value("og:url").replace(/\/$/, "") !== `${site}${path}`.replace(/\/$/, "")) report(`og:url is ${value("og:url")}`);

    const image = value("og:image");
    if (!image) continue;
    const problem = await imageProblem(dist, image, accent);
    if (problem) report(problem);
    // The 404 page, the chart and the list share the home image. Case studies can't share one with any page.
    const isCaseStudy = page.startsWith("work/") && !["work/index.html", "work/list/index.html"].includes(page);
    if (usedBy.has(image) && isCaseStudy) report(`has the same og:image as ${usedBy.get(image)}`);
    usedBy.set(image, page);
  }
  return { pages: pages.length, problems };
}

if (import.meta.main) {
  const { pages, problems } = await checkPreviews(fileURLToPath(new URL("../dist", import.meta.url)));
  for (const problem of problems) console.error(problem);
  if (problems.length) process.exit(1);
  console.log(`Link previews: ${pages} pages checked, each with a 1200x630 image.`);
}
