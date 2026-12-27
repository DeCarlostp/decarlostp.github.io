// The "More projects" carousel's numbers (src/lib/carousel-loop.ts): rapid presses, the
// wrap from last to first, and swipes. scripts/check-carousel.mjs does the same in a browser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createLoop, offset, swipeSteps, wrap } from "../src/lib/carousel-loop.ts";

const count = 5;
const frame = 1 / 60;

/** Runs frames until it arrives, returning every position drawn. */
function settle(loop, path = [loop.position]) {
  for (let i = 0; i < 1000; i++) {
    const moving = loop.tick(frame);
    path.push(loop.position);
    if (!moving) return path;
  }
  assert.fail("never arrived");
}

for (const [name, by] of [["next", 1], ["previous", -1]]) {
  // 10 presses is twice round; 12 and 13 end away from where they started.
  for (const presses of [1, 7, 10, 12, 13]) {
    test(`${presses} rapid presses of ${name} move ${presses} projects, never backwards`, () => {
      const loop = createLoop(count);
      const path = [loop.position];
      for (let i = 0; i < presses; i++) {
        loop.step(by);
        loop.tick(frame);
        path.push(loop.position);
      }
      settle(loop, path);
      assert.equal(loop.index, wrap(by * presses, count));
      assert.equal(loop.position, by * presses);
      for (let i = 1; i < path.length; i++) {
        const moved = (path[i] - path[i - 1]) * by;
        assert.ok(moved >= -1e-9, "rewound");
        assert.ok(moved < 0.5, `jumped ${moved} cards in one frame`);
      }
    });
  }
}

test("10 rapid presses one way and 10 back end where they started", () => {
  const loop = createLoop(count);
  for (let i = 0; i < 10; i++) loop.step(1);
  loop.tick(frame);
  for (let i = 0; i < 10; i++) loop.step(-1);
  settle(loop);
  assert.equal(loop.index, 0);
  assert.equal(loop.position, 0);
});

test("a card only changes side while it's out of sight", () => {
  for (let at = 0; at < count * 2; at += 0.01) {
    for (let i = 0; i < count; i++) {
      const [a, b] = [offset(i, at, count), offset(i, at + 0.01, count)];
      // Cards fade out completely at 2.5 places from the middle.
      if (Math.abs(a - b) > 1) assert.ok(Math.abs(a) > 2.48 && Math.abs(b) > 2.48, `${a} -> ${b}`);
    }
  }
});

test("goTo takes the short way round, from wherever it has got to", () => {
  const loop = createLoop(count);
  loop.goTo(4);
  assert.equal(loop.target, -1);
  loop.goTo(1);
  assert.equal(loop.target, 1);
  loop.step(10);
  loop.goTo(2);
  assert.equal(loop.target, 12);
});

test("a swipe moves one project, a long drag several, a nudge none", () => {
  assert.equal(swipeSteps(0.05, 0), 0);
  assert.equal(swipeSteps(0.3, 0), 1);
  assert.equal(swipeSteps(0.1, 1.2), 1);
  assert.equal(swipeSteps(-0.1, -1.2), -1);
  assert.equal(swipeSteps(2.2, 0), 2);
  // Flicked back the other way before letting go.
  assert.equal(swipeSteps(0.1, -1.2), 0);
});
