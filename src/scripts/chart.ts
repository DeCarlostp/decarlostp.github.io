// The chart on /work: the boat sails the dotted route as the page scrolls, and each project opens
// as the boat gets to its island. Picking an island scrolls there.
// Wide screens: the boat follows the curve. It eases after the scroll, never gets far from the
// middle of the screen, and one card is open at a time.
// One column: the boat is held on the screen by CSS (position: sticky in Chart.astro), so it
// can't fall behind a fast scroll. This script only opens the cards and trails the wake. A card
// that has opened stays open.
// Under prefers-reduced-motion the boat only sits at islands and nothing slides.
const chart = document.querySelector<HTMLElement>("[data-chart]");

if (chart) {
  const boat = chart.querySelector<HTMLElement>("[data-boat]")!;
  const path = chart.querySelector<SVGPathElement>("[data-route]")!;
  const sailed = chart.querySelector<SVGSVGElement>("[data-sailed]")!;
  const wake = chart.querySelector<SVGSVGElement>("[data-wake]")!;
  const wakeLines = [...wake.querySelectorAll("path")];
  const fade = wake.querySelector("linearGradient")!;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 1100px)");
  const stops = [...chart.querySelectorAll<HTMLElement>("[data-stop]")].map((item) => ({
    island: item.querySelector<HTMLButtonElement>("[data-island]")!,
    details: item.querySelector<HTMLElement>("[data-details]")!,
    /** Middle of the island, down from the top of the chart. */
    y: 0,
    /** How far its card has opened, from 0 to 1. */
    open: -1,
  }));
  type Stop = (typeof stops)[number];

  const clamp = (n: number, from = 0, to = 1) => Math.min(to, Math.max(from, n));
  const ease = (t: number) => t * t * (3 - 2 * t);

  let width = 0;
  let top = 0;
  let screen = innerHeight;
  let most = 1;
  let frame = 0;
  let last = 0;
  /** The island someone picked, while the page is on its way there. */
  let heading: Stop | undefined;

  function setOpen(stop: Stop, open: number) {
    if (open === stop.open) return;
    stop.open = open;
    stop.details.style.setProperty("--open", ease(open).toFixed(3));
    stop.details.toggleAttribute("data-open", open > 0);
    stop.island.setAttribute("aria-expanded", String(open > 0.5));
  }

  // ---- One column

  /** Where the boat is held, down the screen. Matches `top` in Chart.astro. */
  const held = 0.42;
  let lastScroll = 0;
  let pull = 0;

  function drawColumn() {
    const at = scrollY - top;
    for (const stop of stops) {
      const line = stop.y - at;
      // Opens once the island is well on the screen, a little before the boat is beside it.
      if (calm.matches || stop === stops[0] || line < screen * 0.74) setOpen(stop, 1);
      else if (stop.open < 0) setOpen(stop, 0);
    }
    const boatY = at + screen * held;
    const here = stops.reduce((a, b) => (Math.abs(b.y - boatY) < Math.abs(a.y - boatY) ? b : a));
    for (const stop of stops) stop.island.toggleAttribute("data-here", stop === here);
  }

  /** The wake streams out behind the boat with the speed of the scroll, and settles. */
  function tickColumn(step: number) {
    const moved = clamp(scrollY - lastScroll, -60, 60);
    lastScroll = scrollY;
    pull += (clamp(moved * 5, -60, 60) - pull) * (1 - Math.exp(-step * 6));
    const resting = Math.abs(pull) < 0.5 && !moved;
    if (resting) pull = 0;
    boat.style.setProperty("--pull", (pull / 60).toFixed(3));
    boat.style.setProperty("--lean", `${(Math.sin(scrollY / 46) * Math.min(5, Math.abs(pull) / 5)).toFixed(2)}deg`);
    return !resting;
  }

  // ---- Wide screens

  // The route as points, so its x can be looked up from y. It only ever goes down.
  const length = path.getTotalLength();
  const points = Array.from({ length: 401 }, (_, i) => path.getPointAtLength((length * i) / 400));
  const routeWidth = path.ownerSVGElement!.viewBox.baseVal.width;
  /** How far the boat drifts either side of an island while it lingers there. */
  const drift = 22;
  /** Where the boat is, how fast it's going, where the scroll wants it, and where its wake ends. */
  let y = 0;
  let speed = 0;
  let wanted = 0;
  /** How fast it's really moving, smoothed. */
  let pace = 0;
  let was = 0;
  let tail = 0;
  /** The scroll positions between which the boat lingers at each island. */
  let waits: { from: number; to: number }[] = [];

  const xAt = (at: number) => {
    const next = points.findIndex((p) => p.y >= at);
    if (next <= 0) return (points[next === 0 ? 0 : 400].x / routeWidth) * width;
    const [a, b] = [points[next - 1], points[next]];
    return ((a.x + ((b.x - a.x) * (at - a.y)) / (b.y - a.y || 1)) / routeWidth) * width;
  };

  /** On a screen so tall that the page can't scroll to the last island, the stops squeeze up. */
  function plan() {
    waits = stops.map((stop) => ({ from: top + stop.y - screen * 0.55, to: top + stop.y - screen * 0.45 }));
    const fit = Math.min(1, (most * 0.96) / waits.at(-1)!.from);
    for (const wait of waits) {
      wait.from *= fit;
      wait.to *= fit;
    }
    // The boat starts at the first island.
    waits[0].from = Math.min(waits[0].from, 0);
    waits[0].to = Math.max(waits[0].to, 0);
  }

  function yFromScroll() {
    const at = clamp(scrollY, 0, most);
    let i = waits.findIndex((wait) => at <= wait.to);
    if (i < 0) i = stops.length - 1;
    const { from, to } = waits[i];
    if (at >= from) return stops[i].y + drift * (clamp((at - from) / (to - from || 1)) * 2 - 1);
    const before = waits[i - 1];
    const start = stops[i - 1].y + drift;
    const t = (at - before.to) / (from - before.to || 1);
    // Mostly even, so the boat keeps pace with the scroll, and gentle at both ends.
    return start + (t * 0.7 + ease(t) * 0.3) * (stops[i].y - drift - start);
  }

  const nearest = (to: number) => stops.reduce((a, b) => (Math.abs(b.y - to) < Math.abs(a.y - to) ? b : a));

  function drawWide() {
    const at = calm.matches ? nearest(y).y : y;
    // Leans into the bends, and rocks a little while it moves.
    const lean = calm.matches ? 0 : clamp((xAt(at + 12) - xAt(at - 12)) * clamp(pace / 300, -1, 1) * 0.5 + Math.sin(at / 24) * Math.min(4, Math.abs(pace) / 80), -9, 9);
    boat.style.transform = `translate(${xAt(at)}px, ${at}px) translate(-50%, -50%) rotate(${lean}deg)`;
    sailed.style.clipPath = `inset(0 -10px calc(100% - ${Math.max(0, at - 20)}px))`;

    const trail = y - tail;
    wake.toggleAttribute("data-moving", !calm.matches && Math.abs(trail) > 3);
    wakeLines.forEach((line, i) => {
      let d = "";
      for (let n = 0; n <= 20; n++) {
        const back = n / 20;
        const py = y - trail * back;
        const spread = (i ? 1 : -1) * (5 + Math.min(18, Math.abs(trail) * 0.12) * back + Math.sin(py / 9) * 1.5 * back);
        d += `${n ? "L" : "M"}${(xAt(py) + spread).toFixed(1)} ${(py + 12).toFixed(1)}`;
      }
      line.setAttribute("d", d);
    });
    fade.setAttribute("y1", String(y));
    fade.setAttribute("y2", String(Math.abs(trail) < 1 ? y - 1 : tail));

    for (const stop of stops) {
      const near = calm.matches ? Number(stop === nearest(y)) : clamp((250 - Math.abs(y - stop.y)) / 110);
      // On the way to a picked island, the ones it passes stay shut.
      setOpen(stop, stop === stops[0] && y < stop.y ? 1 : heading && heading !== stop ? Math.min(near, Math.max(0, stop.open)) : near);
      stop.island.toggleAttribute("data-here", stop === nearest(y));
    }
  }

  function tickWide(step: number) {
    const before = wanted;
    wanted = yFromScroll();
    // The page carries the boat most of the way, so it stays put on the screen, and a soft
    // spring does the rest: it gathers way and slows down, where a plain catch-up would jerk.
    y += (wanted - before) * 0.75;
    const stiff = 5;
    speed += (stiff * stiff * (wanted - y) - 2 * stiff * speed) * step;
    y += speed * step;
    // However fast the scroll, the boat stays on the screen.
    const leash = screen * 0.25;
    if (Math.abs(wanted - y) > leash) y = wanted - Math.sign(wanted - y) * leash;
    tail += (y - tail) * (1 - Math.exp(-step * 2.4));
    tail = clamp(tail, y - 320, y + 320);
    // Spring and page together, for the lean.
    pace += ((y - was) / (step || 1) - pace) * (1 - Math.exp(-step * 8));
    was = y;
    const resting = Math.abs(wanted - y) < 0.3 && Math.abs(speed) < 2 && Math.abs(pace) < 4 && Math.abs(y - tail) < 1;
    if (resting) {
      y = tail = wanted;
      speed = pace = 0;
    }
    if (heading && Math.abs(heading.y - y) < drift + 1) heading = undefined;
    drawWide();
    return !resting;
  }

  // ---- Both

  const tick = (now: number) => {
    const step = clamp((now - last) / 1000, 0, 0.04);
    last = now;
    const moving = wide.matches ? tickWide(step) : tickColumn(step);
    frame = moving ? requestAnimationFrame(tick) : 0;
  };

  function sail() {
    if (!wide.matches) drawColumn();
    if (calm.matches) {
      heading = undefined;
      if (!wide.matches) return;
      y = tail = wanted = yFromScroll();
      drawWide();
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function measure() {
    const box = chart!.getBoundingClientRect();
    width = box.width;
    top = box.top + scrollY;
    screen = innerHeight;
    most = Math.max(1, document.documentElement.scrollHeight - screen);
    for (const stop of stops) {
      const island = stop.island.getBoundingClientRect();
      stop.y = island.top + island.height / 2 - box.top;
    }
    plan();
  }

  /** A fresh start: on load, and when the layout changes between the two. */
  function place() {
    cancelAnimationFrame(frame);
    frame = 0;
    measure();
    boat.removeAttribute("style");
    lastScroll = scrollY;
    speed = pace = pull = 0;
    y = was = tail = wanted = yFromScroll();
    if (wide.matches) drawWide();
    else drawColumn();
  }

  for (const stop of stops) {
    stop.island.addEventListener("click", () => {
      const { from, to } = waits[stops.indexOf(stop)];
      heading = wide.matches ? stop : undefined;
      // One column: near the top, so the card under the island is on the screen too.
      const target = wide.matches ? (from + to) / 2 : top + stop.y - 100;
      setOpen(stop, wide.matches ? stop.open : 1);
      scrollTo({ top: target, behavior: calm.matches ? "instant" : "smooth" });
      sail();
    });
  }
  // Taking over the scroll calls off the trip to a picked island.
  for (const type of ["wheel", "touchmove"]) addEventListener(type, () => (heading = undefined), { passive: true });
  addEventListener("scroll", sail, { passive: true });

  chart.classList.add("is-live");
  // A phone sends "resize" each time its address bar slides away. The places are measured again,
  // but the boat carries on from where it is.
  const remeasure = () => {
    measure();
    sail();
  };
  new ResizeObserver(remeasure).observe(chart);
  addEventListener("resize", remeasure);
  wide.addEventListener("change", place);
  calm.addEventListener("change", place);
  place();
}
