// Drives the built case studies in a real browser: no errors or sideways scrolling at six widths
// with everything open, the boat on the route, the stages, the ledger, the chart slider, moving
// between pages, reduced motion and no JavaScript.
// Run after a build:  npm run build && npm run check-case-studies
// Needs Playwright with Chromium (npx playwright install chromium), so CI doesn't run it.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");

const dist = fileURLToPath(new URL("../dist", import.meta.url));
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp" };
const server = createServer(async (request, response) => {
  let path = new URL(request.url, "http://x").pathname;
  if (!extname(path)) path = join(path, "index.html");
  try {
    const body = await readFile(join(dist, path));
    response.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const site = `http://127.0.0.1:${server.address().port}/work/`;
const slugs = ["databricks-pipeline", "reconciliation", "credit-dragon", "anz-escrow", "decarlos-kitchen"];

const browser = await chromium.launch();
const errors = [];
async function open(slug, width, options = {}) {
  const context = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 800 }, ...options });
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(`${slug}: ${error.message}`));
  page.on("console", (message) => message.type() === "error" && errors.push(`${slug}: ${message.text()}`));
  await page.goto(site + slug, { waitUntil: "networkidle" });
  return page;
}
const scrollTo = (page, top) => page.evaluate((top) => scrollTo({ top, behavior: "instant" }), top);
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

// Every page, with everything open.
for (const slug of slugs) {
  const page = await open(slug, 1280);
  for (const width of [320, 390, 768, 1000, 1280, 1600]) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
    await settle(page);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(wide <= 0, `${slug} scrolls sideways by ${wide}px at ${width}px`);
  }
  assert.equal(await page.locator("h1").count(), 1, `${slug} needs one h1`);
  await page.context().close();
}

// The route: the boat keeps near 45% of the screen on wide screens, and on the screen on a phone.
for (const options of [{}, { reducedMotion: "reduce" }]) {
  const page = await open("credit-dragon", 1280, options);
  for (const top of [700, 1500, 2300]) {
    await scrollTo(page, top);
    await settle(page);
    const y = await page.locator("[data-route-boat]").evaluate((boat) => boat.getBoundingClientRect().top + 28);
    const reach = options.reducedMotion ? 400 : 40;
    assert.ok(Math.abs(y - 360) < reach, `route: the boat is at ${y} after scrolling to ${top}`);
  }
  await page.context().close();
}
{
  const page = await open("decarlos-kitchen", 390);
  for (const top of [0, 1500, 3000]) {
    await scrollTo(page, top);
    const y = await page.locator(".rail > div").evaluate((boat) => boat.getBoundingClientRect().top);
    assert.ok(y > 280 && y < 380, `route on a phone: the boat is at ${y}`);
  }
  await page.context().close();
}

// The stages, by mouse and keyboard.
for (const slug of ["databricks-pipeline", "anz-escrow"]) {
  const page = await open(slug, 1280);
  const shown = () => page.$$eval(".stage-text", (all) => all.flatMap((el, i) => (getComputedStyle(el).display === "none" ? [] : [i])));
  assert.deepEqual(await shown(), [0], `${slug}: the first stage starts open`);
  await page.locator("[data-stage]").nth(2).click();
  assert.deepEqual(await shown(), [2], `${slug}: picking a stage opens it alone`);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  assert.deepEqual(await shown(), [3], `${slug}: stages work from the keyboard`);
  await page.waitForTimeout(1000);
  const off = await page.evaluate(() => {
    const middle = (el) => (({ left, width }) => left + width / 2)(el.getBoundingClientRect());
    return middle(document.querySelector(".stage-boat")) - middle(document.querySelectorAll("[data-stage]")[3]);
  });
  assert.ok(Math.abs(off) < 12, `${slug}: the boat is ${off}px from the open stage`);
  await page.context().close();
}

// The slider, by arrow button, keyboard and scrolling.
for (const width of [390, 1280]) {
  const page = await open("databricks-pipeline", width);
  const at = (text) => page.waitForFunction((text) => document.querySelector("[data-count]").textContent === text, text, { timeout: 4000 }).catch(() => assert.fail(`slider at ${width}px: never got to ${text}`));
  await at("1 of 4");
  await page.locator("[data-slide-by='1']").click();
  await at("2 of 4");
  await page.locator("[data-slides]").focus();
  await page.keyboard.press("ArrowRight");
  await at("3 of 4");
  await page.locator("[data-slides]").evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: "instant" }));
  await at("4 of 4");
  await page.context().close();
}

// The ledger, then a trip to another page and its scripts.
{
  const page = await open("reconciliation", 390);
  const openOnes = () => page.$$eval("[data-entry]", (all) => all.filter((entry) => entry.open).length);
  await page.locator("[data-open-all]").click();
  assert.equal(await openOnes(), 6, "ledger: Open all");
  await page.locator("[data-open-all]").click();
  assert.equal(await openOnes(), 0, "ledger: Close all");
  await page.locator("[data-entry] summary").first().click();
  assert.equal(await openOnes(), 1, "ledger: one line");
  await page.evaluate(() => document.querySelector("a[href='/work/databricks-pipeline']").click());
  await page.waitForURL("**/databricks-pipeline");
  await page.waitForFunction(() => document.querySelector("[data-count]")?.textContent === "1 of 4");
  await page.locator("[data-stage]").nth(1).click();
  assert.equal(await page.locator(".stage-text[data-open]").count(), 1, "stages work after moving between pages");
  await page.context().close();
}

// Without JavaScript everything can be read, and nothing that can't work shows.
for (const slug of slugs) {
  const page = await open(slug, 1280, { javaScriptEnabled: false });
  for (const text of await page.locator(".stage-text").all()) assert.ok(await text.isVisible(), `${slug}: a stage is hidden without JavaScript`);
  for (const control of await page.locator("[data-open-all], [data-slider-controls], [data-route-boat]").all())
    assert.ok(!(await control.isVisible()), `${slug}: a control that needs JavaScript shows without it`);
  await page.context().close();
}

assert.deepEqual(errors, []);
await browser.close();
server.close();
console.log("Case studies: layouts, route, stages, slider, ledger, page changes, reduced motion and no JavaScript all work.");
