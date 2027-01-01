// Works out the contrast of every text and background pair the site uses, and looks for
// colours written outside global.css. Prints the ratios.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { token } from "../src/lib/design-tokens.mjs";

function luminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

const pairs = [
  ...["bg", "card"].flatMap((ground) => ["text", "silver", "label", "accent", "accent-hover"].map((ink) => [ink, ground])),
  ["bg", "accent"], // button
  ["bg", "accent-hover"],
  ["bg", "text"], // skip link
  ["bg", "silver"], // the chosen view on the Work pages
  ["text", "line"], // chart tooltip
  ["silver", "line"],
  ["text", "outline"], // selected text
  ...[1, 2, 3, 4].map((n) => ["bg", `band-${n}`]),
  ["text", "band-5"],
];
for (const [ink, ground] of pairs) {
  // Everything is held to 4.5:1, large text too.
  test(`${ink} on ${ground}`, (t) => {
    const ratio = contrast(token(`--color-${ink}`), token(`--color-${ground}`));
    t.diagnostic(`${ink} on ${ground}: ${ratio.toFixed(2)}:1`);
    assert.ok(ratio >= 4.5, `${ratio.toFixed(2)}:1 is under 4.5:1`);
  });
}

test("the size bands get darker step by step and stand out from the card", () => {
  const bands = [1, 2, 3, 4, 5].map((n) => token(`--color-band-${n}`));
  bands.slice(1).forEach((band, i) => assert.ok(contrast(bands[i], band) >= 1.3, `bands ${i + 1} and ${i + 2} are too close`));
  assert.ok(contrast(bands[4], token("--color-card")) >= 3);
});

test("the chart's marks stand out from the page and the islands", () => {
  for (const n of [1, 2, 3, 4, 5]) {
    for (const ground of ["bg", "card"]) assert.ok(contrast(token(`--color-mark-${n}`), token(`--color-${ground}`)) >= 3);
  }
});

const files = (dir) =>
  readdirSync(dir, { recursive: true })
    .filter((f) => /\.(astro|ts|mjs)$/.test(f))
    .map((f) => join(dir, f));

test("a project's own accent is readable", () => {
  const source = readFileSync("src/data/projects.ts", "utf8");
  for (const [, accent] of source.matchAll(/^\s*accent:\s*["'`]([^"'`]*)/gm)) {
    assert.match(accent, /^#[0-9a-f]{6}$/i);
    for (const ground of ["bg", "card"]) assert.ok(contrast(accent, token(`--color-${ground}`)) >= 4.5, `${accent} on ${ground}`);
  }
});

test("no colours are written outside global.css", () => {
  for (const file of files("src")) {
    // A project's accent is the exception, and the test above checks it.
    const source = readFileSync(file, "utf8").replace(/^\s*accent:\s*"#[0-9a-f]{6}",$/gim, "");
    const found = source.match(/#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgb|hsl|oklch)a?\(/gi);
    assert.equal(found, null, `${file}: ${found}`);
  }
});
