// Drives the built site in a real browser and checks "More projects": 10 rapid presses each
// way, swipes, the keyboard, reduced motion, the zoom into the next page and Back.
// Run after a build:  npm run build && npm run check-carousel
// Needs Playwright with Chromium (npx playwright install chromium), so CI doesn't run it.
// CI tests the same numbers without a browser, in carousel-loop.test.mjs.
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
  await page.locator(".carousel-track").scrollIntoViewIfNeeded();
  return page;
}

const idle = (page) => page.waitForFunction(() => !document.querySelector("[data-carousel][data-moving]"));
/** The card in front, by its page, and how far its middle is from the track's. */
const front = (page) =>
  page.evaluate(() => {
    const track = document.querySelector(".carousel-track").getBoundingClientRect();
    const card = document.querySelector(".carousel-card[data-front]");
    const box = card.getBoundingClientRect();
    return { href: card.getAttribute("href"), off: Math.abs(box.left + box.width / 2 - (track.left + track.width / 2)) };
  });
const hrefs = (page) => page.$$eval("a.carousel-card", (cards) => cards.map((c) => c.getAttribute("href")));
const noSidewaysScroll = async (page) =>
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, "the page scrolls sideways");

async function expectFront(page, index, what) {
  await idle(page);
  const got = await front(page);
  assert.equal(got.href, (await hrefs(page))[index], what);
  assert.ok(got.off < 1, `${what}: front card is ${got.off}px off centre`);
}

for (const width of [390, 768, 1280]) {
  const page = await open(width);
  await noSidewaysScroll(page);
  assert.equal(await page.getByRole("link", { name: /^Next:/ }).count(), 0);
  const count = (await hrefs(page)).length;
  const wrap = (i) => ((i % count) + count) % count;
  let at = 0;
  // 10 is twice round; 13 ends somewhere else. Each burst is fired with no gap at all.
  for (const [name, by, presses] of [["Next project", 1, 10], ["Previous project", -1, 10], ["Next project", 1, 13], ["Previous project", -1, 7]]) {
    await page.getByRole("button", { name }).evaluate((button, n) => {
      for (let i = 0; i < n; i++) button.click();
    }, presses);
    at = wrap(at + by * presses);
    await expectFront(page, at, `${width}px, ${presses} x ${name}`);
  }
  // Real presses while it's still moving.
  for (let i = 0; i < 10; i++) await page.getByRole("button", { name: "Next project" }).click({ delay: 10 });
  at = wrap(at + 10);
  await expectFront(page, at, `${width}px, 10 quick clicks`);
  await noSidewaysScroll(page);
  console.log(`ok ${width}px: rapid presses both ways`);
  await page.context().close();
}

// Swipes, as real touch events.
{
  const page = await open(390, { hasTouch: true, isMobile: true });
  const cdp = await page.context().newCDPSession(page);
  const box = await page.locator(".carousel-track").boundingBox();
  const y = box.y + 60;
  async function swipe(from, to) {
    const touch = (type, x) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y }] });
    await touch("touchStart", from);
    for (let i = 1; i <= 5; i++) await touch("touchMove", from + ((to - from) * i) / 5);
    await touch("touchEnd");
  }
  const url = page.url();
  for (let i = 0; i < 6; i++) await swipe(300, 120);
  await expectFront(page, 1, "6 fast swipes left, round past the last project");
  for (let i = 0; i < 3; i++) await swipe(100, 280);
  await expectFront(page, 3, "3 fast swipes right");
  assert.equal(page.url(), url, "a swipe opened a card");
  const frontWidth = (await page.locator(".carousel-card[data-front]").boundingBox()).width;
  assert.ok(Math.abs(frontWidth / 390 - 0.82) < 0.01, `front card is ${frontWidth}px`);
  const whole = (await page.locator("[data-carousel]").boundingBox()).height;
  assert.ok(whole <= 844 * 0.6, `the carousel is ${whole}px tall`);
  console.log(`ok swipes; front card ${Math.round(frontWidth)}px, carousel ${Math.round(whole)}px of 844`);
  await page.context().close();
}

// Keyboard only: Tab to the next project's card, open it, then go Back.
for (const [label, options] of [["motion", {}], ["reduced motion", { reducedMotion: "reduce" }]]) {
  const page = await open(1280, options);
  const links = await hrefs(page);
  await page.evaluate(() => scrollTo(0, 0));
  const focusedHref = () => page.evaluate(() => document.activeElement.getAttribute("href"));
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    if (await page.evaluate(() => document.activeElement.matches(".carousel-card"))) break;
  }
  assert.equal(await focusedHref(), links[0], "Tab didn't reach the first card");
  await page.keyboard.press("Tab");
  assert.equal(await focusedHref(), links[1], "Tab didn't reach the next project");
  if (label === "motion") await expectFront(page, 1, "focus brings the card forward");
  await page.keyboard.press("Enter");
  await page.waitForURL(`**${links[1]}`);
  // The new page came through the router and its carousel works.
  await page.waitForSelector("[data-carousel][data-ready]");
  assert.equal((await hrefs(page))[0], links[1]);
  await page.waitForTimeout(600);
  await page.goBack();
  await page.waitForURL(start);
  await page.waitForFunction((first) => document.querySelector("a.carousel-card")?.getAttribute("href") === first, links[0]);
  await page.waitForTimeout(600);
  assert.ok(await page.evaluate(() => scrollY > 0), "Back lost the scroll position");
  if (label === "motion") {
    await page.getByRole("button", { name: "Next project" }).click();
    await expectFront(page, 1, "arrows work after Back");
  } else {
    assert.equal(await page.locator(".is-cover").count(), 0);
    const left = () => page.$eval(".carousel-track", (track) => track.scrollLeft);
    for (let i = 0; i < 10; i++) await page.getByRole("button", { name: "Next project" }).click();
    await page.waitForTimeout(200);
    const end = await page.$eval(".carousel-track", (track) => track.scrollWidth - track.clientWidth);
    assert.ok(Math.abs((await left()) - end) < 2, "10 presses didn't reach the last project");
    for (let i = 0; i < 10; i++) await page.getByRole("button", { name: "Previous project" }).click();
    await page.waitForTimeout(200);
    assert.ok((await left()) < 2, "10 presses back didn't reach the first project");
  }
  console.log(`ok keyboard, ${label}: Tab, Enter, Back`);
  await page.context().close();
}

// A click on the front card names its image and the new header, so one grows into the other.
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
    window.seen = { stayed: true, animations: [] };
    const note = () => {
      window.seen.animations.push(...document.getAnimations().map((a) => a.animationName));
      requestAnimationFrame(note);
    };
    note();
    document.addEventListener("astro:after-swap", () => {
      window.seen.hero = document.querySelector("[data-hero]").style.viewTransitionName;
    });
  });
  // Brings the next project forward and clicks its card. The plain row has no front card.
  async function openNext() {
    await page.locator(".carousel-track").scrollIntoViewIfNeeded();
    const href = (await hrefs(page))[1];
    if (label !== "reduced motion") {
      await page.getByRole("button", { name: "Next project" }).click();
      await idle(page);
      assert.equal((await front(page)).href, href);
    }
    await page.locator(`a.carousel-card[href="${href}"]`).click();
    await page.waitForURL(`**${href}`);
    await page.waitForTimeout(900);
  }
  await openNext();
  const seen = await page.evaluate(() => window.seen);
  assert.ok(seen?.stayed, `${label}: the page reloaded`);
  assert.equal(seen.hero === "case-hero", named, `${label}: hero named "${seen.hero}"`);
  for (const name of fades) assert.ok(seen.animations.includes(name), `${label}: no ${name} animation`);
  if (!named) assert.ok(!seen.animations.some((a) => a?.startsWith("zoom")), `${label}: something zoomed`);
  assert.equal(await page.$eval("[data-hero]", (el) => el.style.viewTransitionName), "", "name left behind");
  assert.equal(await page.evaluate(() => scrollY), 0);
  // And again from the new page, which needs the last names gone.
  await openNext();
  console.log(`ok zoom, ${label}`);
  await page.context().close();
}

await browser.close();
server.close();
assert.deepEqual(errors, []);
console.log("Carousel checks passed.");
