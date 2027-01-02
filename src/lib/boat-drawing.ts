// Draws the boat and its wake on a canvas, and turns the initials C, T and P into the boat as
// the same three shapes the whole way. Used by src/scripts/home-boat.ts.
import { boat } from "./boat.mjs";

export type Point = [number, number];
export type Drop = { x: number; y: number; angle: number; size: number; born: number };
/** A letter in the page's own text: its middle, and the height of its capitals. */
export type Letter = { x: number; y: number; height: number };

/** One initial on its way: `dropped` and `formed` go from 0 to 1, and `drift` is how it floats. */
export type Initial = { from: Letter; to: Letter; dropped: number; formed: number; drift: number };
const nowhere: Letter = { x: 0, y: 0, height: 0 };
const afloat = { from: nowhere, to: nowhere, dropped: 1, formed: 1 };

export const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => t * t * (3 - 2 * t);
export const part = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
/** Arrives a touch too far and settles, like something floating. */
const settle = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

export const splashLife = 1.5;
/** Spray to both sides, the same every time: how far out and up it goes, in boat widths. */
const spray = Array.from({ length: 26 }, (_, i) => {
  const spread = ((i * 7) % 13) / 12;
  return { side: i % 2 ? 1 : -1, out: 0.2 + spread * 1.35, up: 3.3 - spread * 1.3 + ((i * 5) % 4) * 0.12, late: ((i * 3) % 5) * 0.022 };
});

const samples = 40;
function sample(d: string): Point[] {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  const length = path.getTotalLength();
  return Array.from({ length: samples + 1 }, (_, i) => {
    const { x, y } = path.getPointAtLength((length * i) / samples);
    return [x, y];
  });
}

const line = (a: Point, b: Point) =>
  Array.from({ length: samples + 1 }, (_, i): Point => [mix(a[0], b[0], i / samples), mix(a[1], b[1], i / samples)]);

const rotate = ([x, y]: Point, angle: number): Point => [
  x * Math.cos(angle) - y * Math.sin(angle),
  x * Math.sin(angle) + y * Math.cos(angle),
];

/**
 * One initial: its strokes as a letter (1 high, around 0,0) and as its part of the boat, in
 * the same order and turned back by `turn`. So the shape can change while the whole letter turns.
 */
function makeInitials() {
  const middle: Point = [252, 188];
  const build = (pivot: Point, turn: number, strokes: { letter: Point[]; boat: Point[] }[]) => ({
    offset: [pivot[0] - middle[0], pivot[1] - middle[1]] as Point,
    turn,
    strokes: strokes.map((s) => ({
      letter: s.letter,
      boat: s.boat.map(([x, y]) => rotate([x - pivot[0], y - pivot[1]], -turn)),
    })),
  });
  const flag = sample(boat.flag);
  return [
    build([252, 250], -Math.PI / 2, [
      {
        letter: Array.from({ length: samples + 1 }, (_, i): Point => {
          const angle = ((-48 - (264 * i) / samples) * Math.PI) / 180;
          return [0.5 * Math.cos(angle), 0.5 * Math.sin(angle)];
        }),
        boat: sample(boat.hull),
      },
    ]),
    build([252, 150], Math.PI, [
      { letter: line([-0.42, -0.5], [0.42, -0.5]), boat: line([380.5, 216], [123.5, 216]) },
      { letter: line([0, -0.5], [0, 0.5]), boat: line([252, 216], [252, 84.8]) },
    ]),
    build([275, 140], 0, [
      { letter: line([-0.28, 0.5], [-0.28, -0.5]), boat: line([252, 216], [252, 84.8]) },
      { letter: flag.map(([x, y]): Point => [-0.28 + (x - 252) / 105, -0.5 + (y - 84.8) / 130]), boat: flag },
    ]),
  ];
}

export function createArtist(pen: CanvasRenderingContext2D) {
  const style = getComputedStyle(document.documentElement);
  const gold = style.getPropertyValue("--color-accent");
  const water = style.getPropertyValue("--color-silver");
  const initials = makeInitials();

  return {
    /**
     * The boat with its middle at `x`, `y`. Each letter first drops from the name (`from`) into
     * open water (`to`), larger, and then turns into its part of the boat.
     */
    boat(x: number, y: number, size: number, rock: number, letters: Initial[]) {
      const unit = size / 290;
      pen.strokeStyle = gold;
      pen.lineCap = pen.lineJoin = "round";
      pen.lineWidth = Math.max(1.8, 13 * unit);
      initials.forEach((initial, i) => {
        const { from, to, dropped, formed, drift } = letters[i] ?? { ...afloat, drift: 0 };
        if (!dropped) return;
        const drop = ease(dropped);
        const move = ease(formed);
        const height = mix(from.height, to.height, drop);
        const place = rotate([initial.offset[0] * unit, initial.offset[1] * unit], rock);
        const cx = mix(mix(from.x, to.x, drop), x + place[0], move);
        const cy = mix(mix(from.y, to.y, drop) + drift * 2.5, y + place[1], move) - Math.sin(Math.PI * move) * height * [0, 0.3, 0.15][i];
        const turn = initial.turn * settle(formed) + mix(drift * 0.04, rock, move);
        pen.globalAlpha = Math.min(1, dropped * 5);
        for (const stroke of initial.strokes) {
          pen.beginPath();
          stroke.letter.forEach((a, n) => {
            const b = stroke.boat[n];
            const [px, py] = rotate([mix(a[0] * height, b[0] * unit, move), mix(a[1] * height, b[1] * unit, move)], turn);
            pen.lineTo(cx + px, cy + py);
          });
          pen.stroke();
        }
      });
      pen.globalAlpha = 1;
    },

    /** What a boat throws up when it drops in, `age` seconds ago: spray, and rings going out. */
    splash(x: number, y: number, size: number, age: number) {
      if (age < 0 || age > splashLife) return;
      pen.strokeStyle = water;
      pen.lineCap = "round";
      for (const { side, out, up, late } of spray) {
        const t = age - late;
        if (t < 0) continue;
        const px = (at: number) => x + side * size * (0.3 + out * at);
        const py = (at: number) => y - size * (up * at - 3.5 * at * at);
        // Gone once it's back in the water.
        if (py(t) > y + 2) continue;
        pen.globalAlpha = 0.85 * (1 - age / splashLife);
        pen.lineWidth = 2;
        pen.beginPath();
        pen.moveTo(px(Math.max(0, t - 0.045)), py(Math.max(0, t - 0.045)));
        pen.lineTo(px(t), py(t));
        pen.stroke();
      }
      for (const late of [0, 0.16, 0.34]) this.ring(x, y, size, (age - late) / (splashLife - late));
      pen.globalAlpha = 1;
    },

    /** One ring going out over the water, with `t` from 0 to 1. */
    ring(x: number, y: number, size: number, t: number) {
      if (t <= 0 || t >= 1) return;
      const reach = size * (0.45 + 1.15 * (1 - (1 - t) ** 2));
      pen.strokeStyle = water;
      pen.globalAlpha = 0.55 * (1 - t) ** 1.4;
      pen.lineWidth = 1.5;
      pen.beginPath();
      pen.ellipse(x, y, reach, reach * 0.16, 0, 0, Math.PI * 2);
      pen.stroke();
      pen.globalAlpha = 1;
    },

    /** Runs `draw` with everything below the waterline hidden. */
    above(waterline: number, draw: () => void) {
      pen.save();
      pen.beginPath();
      pen.rect(-1e4, -1e4, 2e4, 1e4 + waterline);
      pen.clip();
      draw();
      pen.restore();
    },

    /** The water closing over a sinking boat, `age` seconds after it starts: rings, then bubbles. */
    sinking(x: number, y: number, size: number, age: number) {
      for (const late of [0.2, 0.8, 1.4, 1.9]) this.ring(x, y, size * 0.8, (age - late) / 1.3);
      pen.strokeStyle = water;
      pen.lineWidth = 1.3;
      for (const [late, side, big] of [[1.8, -0.16, 0.05], [1.95, 0.12, 0.07], [2.12, -0.03, 0.045], [2.3, 0.2, 0.04], [2.45, -0.1, 0.06]]) {
        const t = (age - late) / 0.45;
        if (t <= 0 || t >= 1) continue;
        pen.globalAlpha = 0.8 * (1 - t);
        pen.beginPath();
        pen.arc(x + side * size, y - size * 0.16 * t, size * big * (0.6 + 0.6 * t), 0, Math.PI * 2);
        pen.stroke();
      }
      pen.globalAlpha = 1;
    },

    /** Two lines spreading from the stern, with a small wave here and there between them. */
    wake(drops: Drop[], now: number, life: number) {
      pen.strokeStyle = water;
      pen.lineCap = "round";
      drops.forEach((drop, i) => {
        const age = (now - drop.born) / life;
        if (age >= 1) return;
        const fade = (1 - age) ** 1.5;
        const next = drops[i + 1];
        // A course can leave one edge of the screen and come back at another.
        if (next && Math.hypot(next.x - drop.x, next.y - drop.y) < 60) {
          const older = drop.size * (0.1 + age * 0.24);
          const newer = next.size * (0.1 + ((now - next.born) / life) * 0.24);
          pen.lineWidth = 1.5;
          pen.globalAlpha = 0.5 * fade;
          for (const side of [-1, 1]) {
            pen.beginPath();
            pen.moveTo(drop.x - side * older * Math.sin(drop.angle), drop.y + side * older * Math.cos(drop.angle));
            pen.lineTo(next.x - side * newer * Math.sin(next.angle), next.y + side * newer * Math.cos(next.angle));
            pen.stroke();
          }
        }
        if (i % 7 === 3) {
          const half = drop.size * (0.12 + age * 0.14);
          pen.lineWidth = 1.2;
          pen.globalAlpha = 0.5 * fade;
          pen.beginPath();
          pen.moveTo(drop.x - half, drop.y);
          pen.quadraticCurveTo(drop.x - half / 2, drop.y - half * 0.4, drop.x, drop.y);
          pen.quadraticCurveTo(drop.x + half / 2, drop.y + half * 0.4, drop.x + half, drop.y);
          pen.stroke();
        }
      });
      pen.globalAlpha = 1;
    },
  };
}

/**
 * A course through these points, with rounded corners: where the boat is after `s` pixels. Each
 * leg starts where it says, so the boat can leave one edge of the screen and return at another.
 */
export function plotCourse(legs: Point[][], radius: number) {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const towards = (a: Point, b: Point, by: number): Point => {
    const t = Math.min(0.5, by / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1));
    return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  };
  let d = "";
  for (const points of legs) {
    d += `M${points[0]}`;
    for (let i = 1; i < points.length - 1; i++) {
      d += `L${towards(points[i], points[i - 1], radius)}Q${points[i]} ${towards(points[i], points[i + 1], radius)}`;
    }
    d += `L${points.at(-1)}`;
  }
  path.setAttribute("d", d);
  const length = path.getTotalLength();
  return {
    length,
    at(s: number) {
      const here = path.getPointAtLength(s);
      const a = path.getPointAtLength(Math.max(0, s - 2));
      const b = path.getPointAtLength(Math.min(length, s + 2));
      return { x: here.x, y: here.y, angle: Math.atan2(b.y - a.y, b.x - a.x) };
    },
  };
}
