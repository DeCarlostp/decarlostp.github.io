// Drives the built site in a real browser and checks the mini chart under each case study: the
// first trip, picking islands, dragging, touch, the keyboard, reduced motion, no JavaScript, the
// zoom into the next page and Back.
// Run after a build:  npm run build && npm run check-mini-chart
// Needs Playwright with Chromium (npx playwright install chromium), so CI doesn't run it.
// CI tests the same numbers without a browser, in mini-route.test.mjs.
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
const site = `http://127.0.0.1:${server.address().port}`;
const start = `${site}/work/reconciliation`;

const browser = await chromium.launch();
const errors = [];

async function open(width, options = {}) {
  const context = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 800 }, ...options });
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  await page.goto(start, { waitUntil: "networkidle" });
  return page;
}

const show = (page) => page.locator("[data-mini-chart]").evaluate((chart) => chart.scrollIntoView({ block: "center" }));
/** The order on the chart. This page is the second. */
const names = (page) => page.$$eval("[data-card]", (cards) => cards.map((card) => card.dataset.name));

/** Waits for the boat to stop at an island, with that island's card, and only that one, open. */
async function expectAt(page, index, what) {
  await page.waitForFunction(
    (i) => !document.querySelector("[data-mini-chart][data-moving]") && document.querySelector("[data-helm]").value === String(i),
    index,
    { timeout: 6000 },
  ).catch(() => assert.fail(`${what}: the boat never got to island ${index}`));
  // Reduced motion gives every change a 0.01ms transition, so it shows a frame later.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  const got = await page.evaluate((i) => {
    const middle = (el) => (({ left, width }) => left + width / 2)(el.getBoundingClientRect());
    return {
      open: [...document.querySelectorAll("[data-card]")].flatMap((card, n) => (getComputedStyle(card).visibility === "visible" ? [n] : [])),
      off: Math.abs(middle(document.querySelector("[data-boat]")) - middle(document.querySelectorAll("[data-island]")[i])),
      sideways: document.documentElement.scrollWidth - innerWidth,
    };
  }, index);
  assert.deepEqual(got.open, [index], `${what}: open cards`);
  assert.ok(got.off < 1.5, `${what}: the boat is ${got.off}px off`);
  assert.equal(got.sideways, 0, `${what}: the page scrolls sideways`);
}

async function islandAt(page, index) {
  const box = await page.locator("[data-island]").nth(index).boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

for (const width of [390, 768, 1280]) {
  const page = await open(width);
  const height = () => page.evaluate(() => document.documentElement.scrollHeight);
  const before = await height();
  await show(page);
  await expectAt(page, 2, `${width}px, the first trip`);
  for (const i of [4, 0, 3]) {
    const { x, y } = await islandAt(page, i);
    await page.mouse.click(x, y);
    await expectAt(page, i, `${width}px, picking island ${i}`);
  }
  // Drag from island 3 to just short of island 1. Island 2 opens on the way past.
  const from = await islandAt(page, 3);
  const by = await islandAt(page, 2);
  const to = await islandAt(page, 1);
  const y = (from.y + by.y) / 2;
  await page.mouse.move(from.x, y);
  await page.mouse.down();
  await page.mouse.move(by.x, y, { steps: 8 });
  await page.waitForFunction(() => document.querySelectorAll("[data-card]")[2].hasAttribute("data-open"));
  await page.mouse.move(to.x + 12, y, { steps: 8 });
  await page.mouse.up();
  await expectAt(page, 1, `${width}px, dragging`);
  assert.equal(await height(), before, "the page changed height");
  console.log(`ok ${width}px: first trip, picking, dragging`);
  await page.context().close();
}

// Touch: a tap, a drag on the water, swipes on the card, and scrolling the page from the chart.
{
  const page = await open(390, { hasTouch: true, isMobile: true });
  await show(page);
  await expectAt(page, 2, "touch, the first trip");
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y }] });
  async function drag(a, b) {
    await touch("touchStart", a.x, a.y);
    for (let i = 1; i <= 8; i++) {
      await touch("touchMove", a.x + ((b.x - a.x) * i) / 8, a.y + ((b.y - a.y) * i) / 8);
      await page.waitForTimeout(16);
    }
    await touch("touchEnd");
  }
  const at = await islandAt(page, 3);
  await page.touchscreen.tap(at.x, at.y);
  await expectAt(page, 3, "a tap");
  await drag(at, { x: (await islandAt(page, 0)).x, y: at.y });
  await expectAt(page, 0, "a drag by touch");
  const url = page.url();
  // From on top of the link, which must not open.
  const link = async (i) => {
    const box = await page.locator("[data-card]").nth(i).locator("a").boundingBox();
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  const l = await link(0);
  await drag({ x: 300, y: l.y }, { x: 120, y: l.y });
  await expectAt(page, 1, "a swipe on the card");
  await drag({ x: 100, y: l.y }, { x: 280, y: l.y });
  await expectAt(page, 0, "a swipe back");
  await drag({ x: 100, y: l.y }, { x: 280, y: l.y });
  await expectAt(page, 0, "a swipe past the first island");
  assert.equal(page.url(), url, "a swipe opened a page");
  const scrolled = await page.evaluate(() => scrollY);
  await drag({ x: 200, y: at.y }, { x: 200, y: at.y + 120 });
  await page.waitForTimeout(300);
  assert.ok((await page.evaluate(() => scrollY)) < scrolled - 50, "the page doesn't scroll from the chart");
  console.log("ok touch: tap, drag, swipe, scroll");
  await page.context().close();
}

// Keyboard only: the arrows steer, Tab goes to the open card's link, Enter opens it, then Back.
for (const [label, options] of [["motion", {}], ["reduced motion", { reducedMotion: "reduce" }]]) {
  const page = await open(1280, options);
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    if (await page.evaluate(() => document.activeElement.matches("[data-helm]"))) break;
  }
  assert.ok(await page.evaluate(() => document.activeElement.matches("[data-helm]")), "Tab didn't reach the boat");
  assert.ok(await page.$eval("[data-boat]", (boat) => getComputedStyle(boat).outlineStyle === "solid"), "no focus ring on the boat");
  await page.keyboard.press("Home");
  await expectAt(page, 0, `${label}, Home`);
  await page.keyboard.press("End");
  await expectAt(page, 4, `${label}, End`);
  await page.keyboard.press("ArrowLeft");
  await expectAt(page, 3, `${label}, left arrow`);
  assert.equal(await page.getAttribute("[data-helm]", "aria-valuetext"), (await names(page))[3]);
  await page.keyboard.press("Tab");
  const href = await page.evaluate(() => document.activeElement.getAttribute("href"));
  assert.equal(href, await page.locator("[data-card]").nth(3).locator("a").getAttribute("href"), "Tab didn't reach the open card's link");
  await page.keyboard.press("Enter");
  await page.waitForURL(`**${href}`);
  // The new page came through the router, and its chart works.
  await page.waitForTimeout(600);
  await show(page);
  await expectAt(page, 4, `${label}, the next page's first trip`);
  await page.goBack();
  await page.waitForURL(start);
  await page.waitForTimeout(600);
  assert.ok(await page.evaluate(() => scrollY > 0), "Back lost the scroll position");
  await page.locator("[data-helm]").focus();
  await page.keyboard.press("Home");
  await expectAt(page, 0, `${label}, after Back`);
  console.log(`ok keyboard, ${label}: arrows, Tab, Enter, Back`);
  await page.context().close();
}

// Without JavaScript: every card shows, and no water.
{
  const page = await open(390, { javaScriptEnabled: false });
  assert.equal(await page.locator("[data-card]:visible").count(), 5);
  assert.equal(await page.locator("[data-sea]:visible").count(), 0);
  console.log("ok no JavaScript");
  await page.context().close();
}

// Opening a project names its card and the new header, so one grows into the other.
// Under reduced motion nothing is named, and without the API the names do nothing: both fade.
for (const [label, options, named, fades] of [
  ["motion", {}, true, ["zoom-into", "zoom-out-of"]],
  ["reduced motion", { reducedMotion: "reduce" }, false, ["page-in", "page-out"]],
  ["no View Transitions API", {}, true, ["page-in", "page-out"]],
]) {
  const page = await open(1280, options);
  if (label.startsWith("no ")) {
    await page.addInitScript(() => (Document.prototype.startViewTransition = undefined));
    await page.reload({ waitUntil: "networkidle" });
  }
  await page.evaluate(() => {
    window.seen = { animations: [] };
    const note = () => {
      window.seen.animations.push(...document.getAnimations().map((a) => a.animationName));
      requestAnimationFrame(note);
    };
    note();
    document.addEventListener("astro:after-swap", () => {
      window.seen.hero = document.querySelector("[data-hero]").style.viewTransitionName;
    });
  });
  // Twice: the second time needs the first one's names gone.
  for (const next of [2, 3]) {
    await show(page);
    await expectAt(page, next, `${label}, before opening`);
    await page.locator("[data-card]").nth(next).locator("a").click();
    await page.waitForTimeout(900);
    const seen = await page.evaluate(() => window.seen);
    assert.ok(seen, `${label}: the page reloaded`);
    assert.equal(seen.hero === "case-hero", named, `${label}: hero named "${seen.hero}"`);
    for (const name of fades) assert.ok(seen.animations.includes(name), `${label}: no ${name} animation`);
    if (!named) assert.ok(!seen.animations.some((a) => a?.startsWith("zoom")), `${label}: something zoomed`);
    assert.equal(await page.$eval("[data-hero]", (el) => el.style.viewTransitionName), "", "name left behind");
    assert.equal(await page.evaluate(() => scrollY), 0);
  }
  console.log(`ok zoom, ${label}`);
  await page.context().close();
}

await browser.close();
server.close();
assert.deepEqual(errors, []);
console.log("Mini chart checks passed.");
