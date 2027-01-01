// The home page's opening: the initials C, T and P draw themselves, turn into the boat as the
// same three shapes the whole way, and the boat sails into the "Navigate my work" button. Its
// wake fades behind it. Drawn on one canvas that is removed at the end.
// It never plays under prefers-reduced-motion, on Back, or when coming from another page of
// the site (see the inline script in index.astro, which adds .intro). Then the button just
// has its boat, as it does without JavaScript.
import { boat } from "../lib/boat.mjs";

type Point = [number, number];

const root = document.documentElement;
const hero = document.querySelector<HTMLElement>("[data-hero]");
const stage = document.querySelector<HTMLElement>("[data-stage]");
const dock = document.querySelector<HTMLElement>("[data-dock]");
const berth = dock?.querySelector<SVGSVGElement>("svg");

// Seconds.
const drawn = 0.9;
const turning = 1.5;
const turned = 2.6;
const docked = 4.5;
const wakeLife = 1.3;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
/** Arrives a touch too far and settles, like something floating. */
const settle = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const part = (t: number, from: number, to: number) => clamp((t - from) / (to - from));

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

const rotate = ([x, y]: Point, angle: number): Point => [
  x * Math.cos(angle) - y * Math.sin(angle),
  x * Math.sin(angle) + y * Math.cos(angle),
];

/**
 * One initial: its strokes as a letter (1 high, around 0,0) and as its part of the boat, in
 * the same order and turned back by `turn`. So the shape can change while the whole letter turns.
 */
function makeParts() {
  const middle: Point = [252, 188];
  const build = (pivot: Point, turn: number, strokes: { letter: Point[]; boat: Point[] }[]) => ({
    offset: [pivot[0] - middle[0], pivot[1] - middle[1]] as Point,
    turn,
    strokes: strokes.map((s) => ({
      letter: s.letter,
      boat: s.boat.map(([x, y]) => rotate([x - pivot[0], y - pivot[1]], -turn)),
    })),
  });
  const line = (a: Point, b: Point) =>
    Array.from({ length: samples + 1 }, (_, i): Point => [mix(a[0], b[0], i / samples), mix(a[1], b[1], i / samples)]);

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

function play(hero: HTMLElement, stage: HTMLElement, dock: HTMLElement, berth: SVGSVGElement) {
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d");
  const box = hero.getBoundingClientRect();
  const at = stage.getBoundingClientRect();
  const end = berth.getBoundingClientRect();
  if (!pen) return root.classList.remove("intro");

  const scale = Math.min(2, devicePixelRatio);
  canvas.width = box.width * scale;
  canvas.height = box.height * scale;
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "intro-canvas";
  hero.append(canvas);
  berth.style.visibility = "hidden";

  const style = getComputedStyle(root);
  const gold = style.getPropertyValue("--color-accent");
  const water = style.getPropertyValue("--color-silver");
  const parts = makeParts();

  // The letters start at the left on a wide screen, and at the right above the button on a
  // phone, so the boat always has some water to cross.
  const wide = at.bottom < end.top && at.left < end.left - 200;
  const height = at.height * 0.86;
  const pitch = height * 1.05;
  const size = height * 1.25;
  const from: Point = [
    (wide ? at.left + height / 2 + pitch : at.right - height / 2 - pitch) - box.left,
    at.top + at.height / 2 - box.top,
  ];
  const to: Point = [end.left + end.width / 2 - box.left, end.top + end.height / 2 - box.top];
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const bend: [Point, Point] = wide
    ? [[from[0] + dx * 0.45, from[1] - 12], [to[0] - 120, to[1] - 100]]
    : [[from[0] + dx * 0.4, from[1] - dy * 0.35], [to[0] + 10, to[1] - dy * 0.9]];
  const course = (t: number): Point =>
    [0, 1].map((i) => (1 - t) ** 3 * from[i] + 3 * (1 - t) ** 2 * t * bend[0][i] + 3 * (1 - t) * t * t * bend[1][i] + t ** 3 * to[i]) as Point;

  const wake: { x: number; y: number; born: number; size: number }[] = [];
  let time = 0;
  let last = performance.now();
  let frame = 0;

  const drawStroke = (points: Point[], share: number) => {
    const until = share * (points.length - 1);
    pen.beginPath();
    points.forEach(([x, y], i) => {
      if (i === 0) pen.moveTo(x, y);
      else if (i <= until) pen.lineTo(x, y);
      else if (i - 1 < until) {
        const [px, py] = points[i - 1];
        pen.lineTo(mix(px, x, until - i + 1), mix(py, y, until - i + 1));
      }
    });
    pen.stroke();
  };

  const drawWake = () => {
    pen.strokeStyle = water;
    pen.lineCap = "round";
    wake.forEach((drop, i) => {
      const age = (time - drop.born) / wakeLife;
      if (age >= 1) return;
      const fade = (1 - age) ** 1.5;
      // Two lines spreading from the stern...
      const next = wake[i + 1];
      if (next) {
        const older = drop.size * (0.16 + age * 0.34);
        const newer = next.size * (0.16 + ((time - next.born) / wakeLife) * 0.34);
        pen.lineWidth = 1.5;
        pen.globalAlpha = 0.5 * fade;
        for (const side of [-1, 1]) {
          pen.beginPath();
          pen.moveTo(drop.x, drop.y + side * older * 0.6);
          pen.lineTo(next.x, next.y + side * newer * 0.6);
          pen.stroke();
        }
      }
      // ...and a small wave here and there between them.
      if (i % 7 === 3) {
        const half = drop.size * (0.12 + age * 0.2);
        pen.lineWidth = 1.2;
        pen.globalAlpha = 0.55 * fade;
        pen.beginPath();
        pen.moveTo(drop.x - half, drop.y);
        pen.quadraticCurveTo(drop.x - half / 2, drop.y - half * 0.4, drop.x, drop.y);
        pen.quadraticCurveTo(drop.x + half / 2, drop.y + half * 0.4, drop.x + half, drop.y);
        pen.stroke();
      }
    });
    pen.globalAlpha = 1;
  };

  const drawBoat = () => {
    const sailing = ease(part(time, turned, docked));
    const [cx, cy] = course(sailing);
    const now = mix(size, end.width, sailing);
    const unit = now / 290;
    const afloat = part(time, drawn, turning) * (1 - part(time, docked - 0.5, docked));
    const rock = Math.sin(time * 4.2) * 0.07 * afloat * part(time, turned - 0.3, turned + 0.3);
    const bob = Math.sin(time * 3.4) * 2.5 * afloat;

    if (time > turned && time < docked) {
      const moved = wake.at(-1);
      // The waterline, just under the hull.
      const stern: Point = [cx, cy + now * 0.3];
      if (!moved || Math.hypot(stern[0] - moved.x, stern[1] - moved.y) > 5) wake.push({ x: stern[0], y: stern[1], born: time, size: now });
    }

    pen.save();
    pen.translate(cx, cy + bob);
    pen.rotate(rock);
    pen.strokeStyle = gold;
    pen.lineCap = pen.lineJoin = "round";
    // The logo's own weight, and the same from the first letter to the boat.
    pen.lineWidth = 13 * unit;
    parts.forEach((initial, i) => {
      const t = part(time, turning + i * 0.12, turned - (2 - i) * 0.1);
      const move = ease(t);
      const turn = settle(t);
      const drift = Math.sin(time * 2.6 + i * 1.3) * (1 - move) * part(time, drawn - 0.3, turning);
      const x = mix((i - 1) * pitch, initial.offset[0] * unit, move);
      const y = mix(0, initial.offset[1] * unit, move) - Math.sin(Math.PI * move) * height * [0, 0.3, 0.15][i] + drift * 3;
      const share = ease(part(time, i * 0.16, i * 0.16 + drawn - 0.32));
      if (!share) return;
      for (const stroke of initial.strokes) {
        const points = stroke.letter.map((a, n): Point => {
          const b = stroke.boat[n];
          const [px, py] = rotate([mix(a[0] * height, b[0] * unit, move), mix(a[1] * height, b[1] * unit, move)], initial.turn * turn + drift * 0.04);
          return [px + x, py + y];
        });
        drawStroke(points, share);
      }
    });
    pen.restore();
  };

  const finish = () => {
    cancelAnimationFrame(frame);
    removeEventListener("resize", resized);
    berth.style.visibility = "";
    root.classList.remove("intro");
    canvas.remove();
  };

  // A phone also sends "resize" when its address bar hides, and that changes nothing here.
  const width = innerWidth;
  const resized = () => innerWidth !== width && finish();

  const tick = (stamp: number) => {
    // A tab in the background picks up where it left off.
    time += Math.min(0.05, Math.max(0, stamp - last) / 1000);
    last = stamp;
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    pen.clearRect(0, 0, box.width, box.height);
    drawWake();
    if (time < docked) drawBoat();
    else if (berth.style.visibility) {
      // The same boat, in the same place: the page's own takes over.
      berth.style.visibility = "";
      root.classList.remove("intro");
      dock.dataset.docked = "";
    }
    if (time < docked + wakeLife) frame = requestAnimationFrame(tick);
    else finish();
  };

  // The places were measured once, so a new layout ends it.
  addEventListener("resize", resized);
  frame = requestAnimationFrame(tick);
}

if (root.classList.contains("intro") && hero && stage && dock && berth) {
  // On a phone the button may start below the fold: wait until it can be seen.
  const seen = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      play(hero, stage, dock, berth);
    },
    { threshold: 0.9 },
  );
  seen.observe(dock);
}
