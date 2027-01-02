// The home page's boats. The name and the logo in the header are where they come from.
// 1. On arrival: C, T and P light up in the name, jump to the left and become the boat in the
//    air. It drops in where the logo sits, with a splash, steadies, and sails to "Navigate my
//    work", which appears as the boat slows down.
// 2. Then the loop, about 30 seconds a round: the boat jumps out again, cruises round the hero,
//    comes back to the name from the right, sinks there, and comes up again as C, T and P.
//    Further down the page, where the name can't be seen, a boat crosses the nearest gap
//    between two sections instead.
// There is only ever one boat: the logo's place is empty water while it's away.
// The boats sail behind the text, on a canvas that only exists while one is out.
// Pressing the name pauses them. Nothing here runs under prefers-reduced-motion, and the
// arrival doesn't play on Back or from another page here (the inline script in index.astro
// decides, by adding .intro). Without JavaScript the logo and the button are just there.
import { createArtist, ease, mix, part, plotCourse, type Drop, type Initial, type Letter, type Point } from "../lib/boat-drawing";

const root = document.documentElement;
const header = document.querySelector<HTMLElement>("[data-header]")!;
const logo = header.querySelector<SVGSVGElement>("svg")!;
const initials = [...header.querySelectorAll<HTMLElement>("[data-initial]")];
const hero = document.querySelector<HTMLElement>("[data-hero]")!;
const dock = document.querySelector<HTMLElement>("[data-dock]")!;
const berth = dock.querySelector<SVGSVGElement>("svg")!;
const toggle = document.querySelector<HTMLButtonElement>("[data-boat-toggle]")!;
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/** Seconds the boat rests in the name before it jumps out again, and between two crossings. */
const rests = 2.2;
const crossings = 26;
/** When each letter jumps, and when it turns into its part of the boat, in seconds. */
const jumps = { first: 0.5, gap: 0.14, takes: 0.5 };
const forms = { first: 0.92, gap: 0.14, takes: 0.85 };
/** When the boat starts to fall, when it hits the water, and when it's steady. */
const falls = forms.first + forms.gap * 2 + forms.takes + 0.05;
const lands = falls + 0.36;
const steady = lands + 1.5;
/** Back at the name: how long the boat takes to sink, and when each letter dips and comes up. */
const sinks = 2.2;
const surfaces = { first: 1.85, gap: 0.2, takes: 1.15 };
const merges = surfaces.first + surfaces.gap * 2 + surfaces.takes;

interface Voyage {
  course: ReturnType<typeof plotCourse>;
  /** Seconds under way, once the boat is steady. */
  sails: number;
  /** How far along it is, from 0 to 1, at a share of that time. */
  pace: (t: number) => number;
  size: [number, number];
  wakeLife: number;
  /** Starts from the letters in the name. */
  jumps?: boolean;
  /** Ends by sinking beside the name and coming up as them. */
  returns?: boolean;
  moved?: (progress: number) => void;
  arrived?: () => void;
  ended?: () => void;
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
  const { course, sails, pace, size, wakeLife } = voyage;
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d")!;
  const from = findLetters();
  const home = spot(logo);
  // As high as it can jump without leaving the page.
  const peak = size[0] / 2 + 6;
  // Each letter's first hop is straight up, and larger, before it goes sideways.
  const hop = from.map((l) => ({ x: l.x, y: l.y - home.width * 0.75, height: l.height * 1.7 }));
  const forming = voyage.jumps ? steady : 0;
  const sailed = forming + sails;
  const lasts = sailed + (voyage.returns ? merges : 0);

  // Only as tall as this trip needs.
  const ys = Array.from({ length: 41 }, (_, i) => course.at((course.length * i) / 40).y).concat(voyage.jumps ? [0] : []);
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
    header.removeAttribute("data-away");
    initials.forEach((el) => {
      el.removeAttribute("data-lit");
      el.style.removeProperty("--sunk");
    });
    voyage.ended?.();
  };

  /** Where each letter has got to, on its way out of the name. */
  const lettersAt = (): Initial[] =>
    from.map((letter, i) => {
      const out = jumps.first + i * jumps.gap;
      const change = forms.first + i * forms.gap;
      initials[i].toggleAttribute("data-lit", Boolean(voyage.jumps && time > out - 0.45 && time < out + 0.5));
      return {
        from: letter,
        to: hop[i],
        dropped: voyage.jumps ? part(time, out, out + jumps.takes) : 1,
        formed: voyage.jumps ? part(time, change, change + forms.takes) : 1,
        drift: 0,
      };
    });

  /** The boat goes down stern first, and the letters come up where they belong, `age` seconds in. */
  const sink = (age: number) => {
    const { x, y } = course.at(course.length);
    const waterline = y + size[1] * mix(0.46, 0.34, part(age, 0, 0.5));
    const down = ease(part(age, 0.1, sinks));
    if (down < 1) artist.above(waterline, () => artist.boat(x, y + down * size[1] * 0.95, size[1], 0.62 * ease(part(age, 0, sinks * 0.8)), lettersAt()));
    artist.sinking(x, waterline, size[1], age);
    from.forEach((letter, i) => {
      // P is nearest to the boat, so it goes first.
      const t = part(age - surfaces.first - (2 - i) * surfaces.gap, 0, surfaces.takes);
      const up = part(t, 0.34, 0.8);
      // Dips under its own line, then comes up a little too far and settles.
      const sunk = t < 0.34 ? ease(t / 0.34) : 1 - up - 0.35 * Math.sin(Math.PI * up) * up;
      initials[i].style.setProperty("--sunk", sunk.toFixed(3));
      initials[i].toggleAttribute("data-lit", t > 0.2 && t < 0.9);
      for (const late of [0.1, 0.4]) artist.ring(letter.x, letter.y + letter.height * 0.55, letter.height, (t - late) / 0.6);
    });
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
      const t = part(time, forming, sailed);
      const progress = pace(t);
      const merging = voyage.returns && time >= sailed;
      pen.setTransform(scale, 0, 0, scale, 0, -top * scale);
      pen.clearRect(0, top, width, height);
      artist.wake(wake, time, wakeLife);
      if (voyage.jumps) {
        artist.splash(home.x, home.y + size[0] * 0.3, size[0], time - lands);
      }
      // The logo is the boat, so its place stays empty until this trip is over.
      if (!here) header.toggleAttribute("data-away", !voyage.jumps || Boolean(voyage.arrived) || time > jumps.first - 0.3);

      if (merging && time < lasts) {
        canvas.toggleAttribute("data-front", true);
        sink(time - sailed);
        return true;
      }
      if (t < 1) {
        const at = course.at(course.length * progress);
        const now = mix(size[0], size[1], progress);
        let { y } = at;
        let rock = 0;
        if (time < lands && voyage.jumps) {
          // Hangs in the air, then drops like a hull down a slipway, bow first.
          const fall = part(time, falls, lands);
          y = mix(peak, y, fall * fall);
          rock = 0.2 * fall;
        } else {
          const since = time - lands;
          const plunge = voyage.jumps ? Math.exp(-2.9 * since) : 0;
          y += now * 0.34 * plunge * Math.sin(7.5 * since);
          rock = 0.2 * plunge * Math.cos(7 * since);
          const afloat = part(time, forming - 0.5, forming + 0.5) * (voyage.arrived || voyage.returns ? 1 - part(t, 0.9, 1) : 1);
          y += Math.sin(time * 2.4) * now * 0.045 * afloat;
          rock += Math.sin(time * 2.9) * 0.07 * afloat;
        }
        if (t > 0 && t < 1) {
          const last = wake.at(-1);
          const stern = { x: at.x, y: at.y + now * 0.28 };
          if (!last || Math.hypot(stern.x - last.x, stern.y - last.y) > 5) wake.push({ ...stern, angle: at.angle, size: now, born: time });
        }
        while (wake.length && time - wake[0].born > wakeLife) wake.shift();
        // In front of the name while the letters move, behind the text once it sails.
        canvas.toggleAttribute("data-front", time < forming);
        artist.boat(at.x, y, now, rock, lettersAt());
        voyage.moved?.(progress);
        return true;
      }
      if (!here) {
        here = true;
        header.removeAttribute("data-away");
        voyage.arrived?.();
      }
      if (time < sailed + Math.max(wakeLife, lasts - sailed)) return true;
      end();
      return false;
    },
  };
}

/** The open water round the page: under the header, and down both sides. */
function waters() {
  const box = spot(hero);
  const style = getComputedStyle(hero);
  const text = box.right - parseFloat(style.paddingRight);
  const width = root.clientWidth;
  // In the margin where there is one, else just inside the edge.
  const right = text + (width - text > 60 ? Math.min(50, (width - text) / 2) : width - text - 24);
  return { wide: width >= 960, band: box.top + parseFloat(style.paddingTop) / 2, right, left: width - right };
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
  const { wide, band, right } = waters();
  const from = spot(logo);
  const to = spot(berth);
  // Out from the left of the name, then under it.
  const out: Point[] = [[from.x, from.y], [from.x - from.width * 0.9, mix(from.y, band, 0.6)], [from.x, band]];
  const points: Point[] = wide
    ? [...out, [to.left - 90, band], [to.x, to.y]]
    : // One column: round the headline and in above the button.
      [...out, [right, band], [right, spot(dock).top - 8], [to.x + 40, spot(dock).top + 4], [to.x, to.y]];
  const course = plotCourse([points], wide ? 70 : 26);
  berth.style.visibility = "hidden";
  return launch({
    course,
    sails: Math.min(3.8, Math.max(3, course.length / 300)),
    // Away smoothly, and slowing for longer than it sped up.
    pace: (t) => 1 - (1 - ease(t)) ** 1.6,
    size: [from.width, to.width],
    wakeLife: 1.5,
    jumps: true,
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

/** Out of the name on the left, once round the hero, and back to the name from the right. */
function roundTrip() {
  const { wide, band, left, right } = waters();
  const from = spot(logo);
  const name = spot(header);
  const size = from.width;
  const end: Point = [Math.min(name.right + size * 0.7, root.clientWidth - size / 2), from.y];
  const bottom = scrollY + innerHeight;
  let points: Point[];
  if (wide) {
    // Under the hero, and a little higher on a short screen, so the boat stays in view.
    const lane = Math.max(spot(hero).bottom + size / 2, Math.min(gaps()[0], bottom - size * 0.7));
    points = [[from.x, from.y], [from.x - size, band], [left, band], [left, lane], [right, lane], [right, from.y], end];
  } else {
    // A phone has no margin on the left, so down the right edge, in between two rows, round and
    // back out the same way. The row is the lowest one on the screen, so the boat is never lost.
    const box = spot(dock);
    const rows = [box.bottom + 20, box.top - 16, spot(dock.parentElement!.previousElementSibling!.lastElementChild!).top - 14];
    const lane = rows.find((y) => y < bottom - size * 0.7) ?? rows[2];
    const turn = size * 0.75;
    points = [
      [from.x, from.y], [from.x - size * 0.9, mix(from.y, band, 0.6)], [from.x, band], [right, band],
      [right, lane + 7], [turn + 30, lane + 7], [turn, lane], [turn + 30, lane - 7], [right, lane - 7],
      [right, from.y], end,
    ];
  }
  const course = plotCourse([points], wide ? 70 : 26);
  const sails = wide ? course.length / 120 : Math.min(32, Math.max(22, course.length / 75));
  return launch({ course, sails, pace: setOff, size: [size, size], wakeLife: 3.2, jumps: true, returns: true });
}

/** Across the gap between two sections, when one is near the middle of the screen. */
function crossing() {
  const middle = scrollY + innerHeight / 2;
  const lane = gaps().reduce((a, b) => (Math.abs(b - middle) < Math.abs(a - middle) ? b : a));
  if (Math.abs(lane - middle) > innerHeight * 0.42) return;
  const wide = root.clientWidth >= 960;
  const size = wide ? 52 : 34;
  const edge = root.clientWidth + size;
  const course = plotCourse([[[-size, lane], [edge / 2, lane + 8], [edge, lane]]], 200);
  return launch({ course, sails: course.length / (wide ? 115 : 75), pace: (t) => t, size: [size, size], wakeLife: 3.2 });
}

function start() {
  let out: ReturnType<typeof launch> | undefined;
  let clock = 0;
  let next = 2.5;
  let crossAfter = 0;
  let last = performance.now();
  let frame = 0;
  let timer = 0;
  let paused = false;

  if (root.classList.contains("intro")) {
    header.toggleAttribute("data-ready", true);
    // A reload can land further down, where the header can't be seen.
    if (scrollY < 40) {
      out = arrival();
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
      next = clock + rests;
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
      // The round trip starts and ends at the name, so the name has to be on the screen.
      if (scrollY < spot(header).top - 8) out = roundTrip();
      else if (clock >= crossAfter && (out = crossing())) crossAfter = clock + crossings;
      // Nothing to sail on just now: look again soon.
      next = clock + 1;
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
    header.toggleAttribute("data-paused", paused);
    toggle.setAttribute("aria-label", paused ? "Play the boat animation" : "Pause the boat animation");
    toggle.title = paused ? "Play the boat" : "Pause the boat";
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
