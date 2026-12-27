// Breaks a small built site on purpose, to show the preview check catches it.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { checkPreviews } from "./check-social-previews.mjs";

const site = "https://decarlostp.github.io";
const temp = await mkdtemp(join(tmpdir(), "previews-"));
after(() => rm(temp, { recursive: true }));

/** A dark image with the blue accent bar at `left`, or no bar at all. */
const png = (width, height, left = 500) => {
  const bar = { create: { width: 70, height: 10, channels: 3, background: "#0A84FF" } };
  return sharp({ create: { width, height, channels: 3, background: "#0A0A0B" } })
    .composite(left === null ? [] : [{ input: bar, left, top: 200 }])
    .png();
};
const good = await png(1200, 630).toBuffer();
const clipped = await png(1200, 630, 1130).toBuffer();
const noBar = await png(1200, 630, null).toBuffer();
const small = await png(600, 315).toBuffer();
const tagged = await png(1200, 630).withExif({ IFD0: { Make: "Test camera" } }).toBuffer();
const jpeg = await png(1200, 630).jpeg().toBuffer();

const html = (path, image) => `<head>
<meta name="description" content="A summary">
<meta property="og:title" content="A title"><meta property="og:description" content="A summary">
<meta property="og:type" content="article"><meta property="og:url" content="${site}${path}">
<meta property="og:image" content="${site}${image}"><meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630"><meta property="og:image:alt" content="Alt text">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${site}${image}">
</head>`;

/** Writes a home page and one case study, after `change` has had its way with the files. */
async function problems(change = () => {}) {
  const files = {
    "index.html": html("/", "/og.png"),
    "404.html": html("/404/", "/og.png"),
    "work/a/index.html": html("/work/a/", "/og/a.png"),
    "og.png": good,
    "og/a.png": good,
  };
  change(files);
  const dist = await mkdtemp(join(temp, "dist-"));
  for (const [name, content] of Object.entries(files)) {
    await mkdir(join(dist, name, ".."), { recursive: true });
    await writeFile(join(dist, name), content);
  }
  return (await checkPreviews(dist)).problems.join("\n");
}

test("a good site passes", async () => assert.equal(await problems(), ""));

const page = "work/a/index.html";
const edit = (from, to) => (f) => {
  assert.ok(f[page].includes(from));
  f[page] = f[page].replaceAll(from, to);
};
const broken = {
  "a page with no og:image": [edit('property="og:image"', 'property="x"'), /work\/a.*og:image is missing/],
  "empty alt text": [edit("Alt text", ""), /og:image:alt is missing/],
  "a repeated tag": [edit("</head>", '<meta property="og:title" content="B"></head>'), /og:title appears 2 times/],
  "a relative image URL": [edit(`${site}/og/a.png`, "/og/a.png"), /isn't an absolute URL/],
  "a small Twitter card": [edit("summary_large_image", "summary"), /twitter:card/],
  "the wrong page URL": [edit("/work/a/", "/work/b/"), /og:url is/],
  "a different description": [edit('og:description" content="A summary', 'og:description" content="B'), /og:description isn't/],
  "a case study using the home image": [edit("/og/a.png", "/og.png"), /same og:image as index\.html/],
  "an image that doesn't exist": [(f) => delete f["og/a.png"], /missing or isn't an image/],
  "an image of the wrong size": [(f) => (f["og/a.png"] = small), /600x315/],
  "a JPEG named .png": [(f) => (f["og/a.png"] = jpeg), /is jpeg, not png/],
  "an image with metadata": [(f) => (f["og/a.png"] = tagged), /has metadata/],
  "text running off the edge": [(f) => (f["og/a.png"] = clipped), /cut off/],
  "a bottom row pushed off the image": [(f) => (f["og/a.png"] = noBar), /cut off/],
};
for (const [name, [change, expected]] of Object.entries(broken)) {
  test(`catches ${name}`, async () => assert.match(await problems(change), expected));
}
