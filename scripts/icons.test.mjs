// The committed icons (scripts/make-icons.mjs): the right sizes, no transparency where a home
// screen would turn it black, no metadata, and every link in Base.astro points at a file.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import sharp from "sharp";
import { token } from "../src/lib/design-tokens.mjs";
import { hasMetadata } from "./strip-photo-metadata.mjs";

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

async function check(input, size) {
  const meta = await sharp(input).metadata();
  assert.deepEqual([meta.format, meta.width, meta.height, hasMetadata(meta)], ["png", size, size, false]);
  const { data, info } = await sharp(input).raw().toBuffer({ resolveWithObject: true });
  // A 16px boat is mostly soft edges, so look for pixels near gold, in each half of the icon.
  const gold = rgb(token("--accent"));
  const isGold = (i) => gold.every((c, j) => Math.abs(data[i + j] - c) < 60);
  const half = data.length / 2;
  const count = [0, 0];
  for (let i = 0; i < data.length; i += info.channels) if (isGold(i)) count[i < half ? 0 : 1]++;
  for (const n of count) assert.ok(n > size * size * 0.01, "no boat on the icon");
  return meta;
}

for (const [name, size] of [["apple-touch-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512]]) {
  test(`${name} is ${size}px, opaque and carbon to the corners`, async () => {
    const file = readFileSync(`public/${name}`);
    assert.equal((await check(file, size)).hasAlpha, false);
    const corner = await sharp(file).extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
    assert.deepEqual([...corner], rgb(token("--color-bg")));
  });
}

test("the tab icons are only the boat, with no background", async () => {
  const ico = readFileSync("public/favicon.ico");
  assert.equal(ico.readUInt16LE(4), 2);
  assert.doesNotMatch(readFileSync("public/favicon.svg", "utf8"), /<rect/);
  for (const [i, size] of [16, 32].entries()) {
    const entry = 6 + 16 * i;
    const start = ico.readUInt32LE(entry + 12);
    const png = ico.subarray(start, start + ico.readUInt32LE(entry + 8));
    await check(png, size);
    const corner = await sharp(png).extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
    assert.equal(corner[3], 0);
  }
});

test("every icon link is versioned and points at a file", () => {
  const head = readFileSync("src/layouts/Base.astro", "utf8");
  const manifest = JSON.parse(readFileSync("public/site.webmanifest", "utf8"));
  const links = [
    ...[...head.matchAll(/<link rel="(?:icon|apple-touch-icon|manifest)" href="([^"]+)"/g)].map((m) => m[1]),
    ...manifest.icons.map((icon) => icon.src),
  ];
  assert.equal(links.length, 6);
  for (const link of links) {
    assert.match(link, /\?v=\d+$/);
    assert.ok(existsSync(`public${link.split("?")[0]}`), link);
  }
});
