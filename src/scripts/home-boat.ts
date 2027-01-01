// The home page's boats.
// 1. On arrival: P, T and C light up in the name, in that order, drop into the open water under
//    the header and become the boat, from right to left. It sails to "Navigate my work", which appears as the boat slows down.
// 2. Then, about every 30 seconds: another boat, made from C, T and P, cruises round the hero.
//    Further down the page a boat crosses the nearest gap between two sections instead.
// The boats sail behind the text, on a canvas that only exists while one is out.
// The button in the header pauses them. Nothing here runs under prefers-reduced-motion, and
// the arrival doesn't play on Back or from another page here (the inline script in index.astro
// decides, by adding .intro). Without JavaScript the logo and the button are just there.
import { createArtist, ease, mix, part, plotCourse, type Drop, type Letter, type Point } from "../lib/boat-drawing";

const root = document.documentElement;
const header = document.querySelector<HTMLElement>("[data-header]")!;
const logo = header.querySelector<SVGSVGElement>("svg")!;
const initials = [...header.querySelectorAll<HTMLElement>("[data-initial]")];
const hero = document.querySelector<HTMLElement>("[data-hero]")!;
const dock = document.querySelector<HTMLElement>("[data-dock]")!;
const berth = dock.querySelector<SVGSVGElement>("svg")!;
const toggle = document.querySelector<HTMLButtonElement>("[data-boat-toggle]")!;
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/** Seconds from the start of one cruise to the start of the next. */
const period = 30;
/** When each letter drops from the name and when it turns into the boat, in seconds. */
const drops = { first: 0.45, gap: 0.24, takes: 0.85 };
const forms = { first: 1.75, gap: 0.14, takes: 1.05 };
const whole = forms.first + forms.gap * 2 + forms.takes;

interface Voyage {
  course: ReturnType<typeof plotCourse>;
  /** Seconds under way, once the boat is whole. */
  sails: number;
  /** How far along it is, from 0 to 1, at a share of that time. */
  pace: (t: number) => number;
  size: [number, number];
  wakeLife: number;
  /** The letters it's made from, and the order they go in. None when it starts off screen. */
  made?: { from: Letter[]; to: Letter[]; order: number[] };
  moved?: (progress: number) => void;
  arrived?: () => void;
  ended: () => void;
}

/** Where an element is on the page, not on the screen. */
const spot = (el: Element) => {
  const { left, right, top, bottom, width } = el.getBoundingClientRect();
  return { left, right, top: top + scrollY, bottom: bottom + scrollY, width, x: left + width / 2, y: (top + bottom) / 2 + scrollY };
};
const findLetters = (): Letter[] =>
  initials.map((el) => {
    const { x, y } = spot(el);
    return { x, y, height: parseFloat(getComputedStyle(el).fontSize) * 0.7 };
  });

/** Puts a boat to sea. Returns what moves it on, and what takes it away early. */
function launch(voyage: Voyage) {
  const { course, sails, pace, size, wakeLife, made } = voyage;
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d")!;
  const forming = made ? whole : 0;

  // Only as tall as this trip needs.
  const ys = Array.from({ length: 41 }, (_, i) => course.at((course.length * i) / 40).y).concat(made?.from.map((l) => l.y) ?? []);
  const top = Math.max(0, Math.min(...ys) - 70);
  const height = Math.min(Math.max(...ys) + 70, document.body.scrollHeight) - top;
  const width = root.clientWidth;
  const scale = Math.min(2, devicePixelRatio);
  canvas.width = width * scale;
  canvas.height = height * scale;
  canvas.className = "sea";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = `top:${top}px;width:${width}px;height:${height}px`;
  document.body.append(canvas);

  const artist = createArtist(pen);
  const wake: Drop[] = [];
  let time = 0;
  let here = false;
  let over = false;

  const end = () => {
    if (over) return;
    over = true;
    canvas.remove();
    initials.forEach((el) => el.removeAttribute("data-lit"));
    voyage.ended();
  };

  return {
    end,
    seen: () => {
      const box = canvas.getBoundingClientRect();
      return box.bottom > 0 && box.top < innerHeight;
    },
    /** False once there's nothing left to draw. */
    tick(step: number) {
      if (over) return false;
      time += step;
      const t = part(time, forming, forming + sails);
      const progress = pace(t);
      pen.setTransform(scale, 0, 0, scale, 0, -top * scale);
      pen.clearRect(0, top, width, height);
      artist.wake(wake, time, wakeLife);

      if (t < 1) {
        const at = course.at(course.length * progress);
        const now = mix(size[0], size[1], progress);
        const afloat = part(time, forming - 0.3, forming + 0.4) * (voyage.arrived ? 1 - part(t, 0.85, 1) : 1);
        const y = at.y + Math.sin(time * 2.4) * now * 0.045 * afloat;
        const letters =
          made?.from.map((from, i) => {
            const turn = made.order.indexOf(i);
            const starts = drops.first + turn * drops.gap;
            // Lit just before it goes, and back to white once it has gone.
            initials[i].toggleAttribute("data-lit", time > starts - 0.4 && time < starts + 0.5);
            return {
              from,
              to: made.to[i],
              dropped: part(time, starts, starts + drops.takes),
              formed: part(time, forms.first + turn * forms.gap, forms.first + turn * forms.gap + forms.takes),
              drift: Math.sin(time * 2.6 + i * 1.3),
            };
          }) ?? [];
        if (t > 0) {
          const last = wake.at(-1);
          const stern = { x: at.x, y: at.y + now * 0.28 };
          if (!last || Math.hypot(stern.x - last.x, stern.y - last.y) > 5) wake.push({ ...stern, angle: at.angle, size: now, born: time });
          while (wake.length && time - wake[0].born > wakeLife) wake.shift();
        }
        // In front of the name while the letters move, behind the text once it sails.
        canvas.toggleAttribute("data-front", time < forming);
        artist.boat(at.x, y, now, Math.sin(time * 2.9) * 0.07 * afloat, letters);
        voyage.moved?.(progress);
        return true;
      }
      if (!here) {
        here = true;
        voyage.arrived?.();
      }
      if (time < forming + sails + wakeLife) return true;
      end();
      return false;
    },
  };
}

/** The open water round the page: between the header and the headline, and down the side. */
function waters() {
  const box = spot(hero);
  const style = getComputedStyle(hero);
  const text = box.right - parseFloat(style.paddingRight);
  return {
    wide: root.clientWidth >= 960,
    band: box.top + parseFloat(style.paddingTop) / 2,
    // In the margin where there is one, else just inside the edge.
    side: text + (root.clientWidth - text > 60 ? Math.min(50, (root.clientWidth - text) / 2) : root.clientWidth - text - 24),
  };
}
/** C, T and P in a row in that water, under where they stand in the name. */
function row(from: Letter[], band: number, height: number): Letter[] {
  const middle = Math.max(from.reduce((sum, { x }) => sum + x, 0) / 3, spot(logo).left + height * 1.7);
  return from.map((_, i) => ({ x: middle + (i - 1) * height * 1.15, y: band, height }));
}
/** The middle of the gap above each section. */
const gaps = () =>
  [...document.querySelectorAll<HTMLElement>("main > section")]
    .map((el) => spot(el).top + parseFloat(getComputedStyle(el).paddingTop) / 2);

const gone = () => {
  root.classList.remove("intro");
  berth.style.visibility = "";
};

function arrival() {
  const { wide, band, side } = waters();
  const letters = findLetters();
  const places = row(letters, band, wide ? 62 : 36);
  const [from] = places;
  const to = spot(berth);
  const points: Point[] = wide
    ? [[from.x, band], [to.left - 90, band], [to.x, to.y]]
    : // One column: round the headline and in above the button.
      [[from.x, band], [side, band], [side, spot(dock).top - 8], [to.x + 40, spot(dock).top + 4], [to.x, to.y]];
  const course = plotCourse(points, wide ? 90 : 30);
  berth.style.visibility = "hidden";
  return launch({
    course,
    sails: Math.min(3.8, Math.max(2.6, course.length / 300)),
    // Away smoothly, and slowing for longer than it sped up.
    pace: (t) => 1 - (1 - ease(t)) ** 1.6,
    size: [wide ? 78 : 42, to.width],
    wakeLife: 1.5,
    made: { from: letters, to: places, order: [2, 1, 0] },
    moved(progress) {
      if (progress > 0.86) dock.toggleAttribute("data-near", true);
    },
    arrived() {
      // The same boat, in the same place: the page's own takes over.
      gone();
      dock.dataset.docked = "";
    },
    ended: gone,
  });
}

/** An even pace, after a gentle start. */
const setOff = (t: number) => (t < 0.1 ? t * t * 5 : t - 0.05) / 0.95;

function cruise() {
  const { wide, band, side } = waters();
  const middle = scrollY + innerHeight / 2;
  const lanes = gaps();
  const speed = wide ? 115 : 75;
  const size = wide ? 52 : 34;
  const edge = root.clientWidth + size;
  const shared = { pace: (t: number) => t, size: [size, size] as [number, number], wakeLife: 3.2, ended() {} };

  if (scrollY < spot(header).top + 20) {
    const letters = findLetters();
    const places = row(letters, band, wide ? 50 : 32);
    // No margin on a phone: off the edge, and back in between the two rows of buttons.
    const back = spot(dock).top - 16;
    const round: Point[] = wide
      ? [[side, band], [side, lanes[0]], [-size, lanes[0]]]
      : [[edge + 20, band], [edge + 20, back], [-size, back]];
    const course = plotCourse([[places[2].x, band], ...round], wide ? 70 : 26);
    return launch({ ...shared, course, sails: course.length / speed, made: { from: letters, to: places, order: [0, 1, 2] }, pace: setOff });
  }
  const lane = lanes.reduce((a, b) => (Math.abs(b - middle) < Math.abs(a - middle) ? b : a));
  if (Math.abs(lane - middle) > innerHeight * 0.42) return;
  const course = plotCourse([[-size, lane], [edge / 2, lane + 8], [edge, lane]], 200);
  return launch({ ...shared, course, sails: course.length / speed });
}

function start() {
  let out: ReturnType<typeof launch> | undefined;
  let clock = 0;
  let next = 2.5;
  let last = performance.now();
  let frame = 0;
  let timer = 0;
  let paused = false;

  if (root.classList.contains("intro")) {
    // A reload can land further down, where the header can't be seen.
    if (scrollY < 40) {
      out = arrival();
      next = Infinity;
    } else gone();
  }

  const tick = (now: number) => {
    // A tab in the background picks up where it left off.
    const step = Math.min(0.05, Math.max(0, now - last) / 1000);
    last = now;
    clock += step;
    if (out && !out.seen()) out.end();
    if (out && !out.tick(step)) {
      out = undefined;
      next = next === Infinity ? clock + 2 : Math.max(next, clock + 4);
    }
    if (out) frame = requestAnimationFrame(tick);
    else rest();
  };
  const go = () => {
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  /** Nothing is drawn between boats: a timer waits for the next one. */
  const rest = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (document.hidden) return rest();
      clock = Math.max(clock, next);
      out = cruise();
      // No open water on screen: look again soon.
      next = clock + (out ? period : 1.5);
      if (out) go();
      else rest();
    }, Math.max(0, next - clock) * 1000);
  };
  const halt = () => {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
  };

  const setPaused = (value: boolean) => {
    paused = value;
    toggle.toggleAttribute("data-paused", paused);
    toggle.setAttribute("aria-label", paused ? "Play the boat animation" : "Pause the boat animation");
    halt();
    if (paused) {
      // Never stop with the button still hidden.
      if (root.classList.contains("intro")) {
        out?.end();
        out = undefined;
        next = clock + 2;
      }
    } else if (out) go();
    else rest();
  };
  toggle.addEventListener("click", () => setPaused(!paused));

  // The places were measured once, so a new width ends the trip. A phone also sends "resize"
  // when its address bar hides, and that changes nothing here.
  let width = innerWidth;
  const stop = () => {
    halt();
    out?.end();
    out = undefined;
    next = clock + 3;
  };
  addEventListener("resize", () => {
    if (innerWidth === width) return;
    width = innerWidth;
    stop();
    if (!paused && !calm.matches) rest();
  });
  calm.addEventListener("change", () => {
    root.classList.toggle("sails", !calm.matches);
    stop();
    if (!paused && !calm.matches) rest();
  });

  if (calm.matches) return;
  if (out) go();
  else rest();
}

// The letters are measured from the page, so their font has to be there first.
document.fonts.ready.then(start);
