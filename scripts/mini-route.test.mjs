// The mini chart's numbers (src/lib/mini-route.ts). scripts/check-mini-chart.mjs tries the
// chart itself in a browser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { across, nextStop, openness, placeAt, routeY } from "../src/lib/mini-route.ts";

const count = 5;

test("a place and its share of the width go both ways", () => {
  for (const at of [0, 1, 2.5, 4]) assert.ok(Math.abs(placeAt(across(at, count), count) - at) < 1e-9);
});

test("the boat can't leave the chart", () => {
  assert.equal(placeAt(-3, count), 0);
  assert.equal(placeAt(0, count), 0);
  assert.equal(placeAt(1, count), count - 1);
  assert.equal(placeAt(9, count), count - 1);
});

test("one card at a time, and none half way between two islands", () => {
  assert.equal(openness(0), 1);
  assert.equal(openness(0.2), 1);
  assert.equal(openness(0.5), 0);
  for (let at = 0; at <= count - 1; at += 0.05) {
    const open = Array.from({ length: count }, (_, i) => openness(i - at)).filter((o) => o > 0);
    assert.ok(open.length <= 1, `${open.length} cards open at ${at}`);
  }
});

test("the route passes islands on alternate sides", () => {
  assert.ok(routeY(0) > 50 && routeY(1) < 50 && routeY(2) > 50);
});

test("the first trip goes to the next project, and round from the last", () => {
  assert.equal(nextStop(0, count), 1);
  assert.equal(nextStop(count - 1, count), 0);
});
