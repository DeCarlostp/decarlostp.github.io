// The chart on /work. Scrolling sails the boat along the dotted route, and each project opens
// as the boat gets to its island. Picking an island scrolls there, so the boat sails the same way.
// Wide screens: one card at a time, beside the boat. One column: every card has its own space,
// so nothing jumps, and a card that has opened stays open until the boat goes back above it.
// Under prefers-reduced-motion the boat only sits at islands and nothing slides.
const chart = document.querySelector<HTMLElement>("[data-chart]");

if (chart) {
  const boat = chart.querySelector<HTMLElement>("[data-boat]")!;
  const path = chart.querySelector<SVGPathElement>("[data-route]")!;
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
  }));
  type Stop = (typeof stops)[number];

  // The route as points, so its x can be looked up from y. It only ever goes down.
  const length = path.getTotalLength();
  const points = Array.from({ length: 401 }, (_, i) => path.getPointAtLength((length * i) / 400));
  const routeWidth = path.ownerSVGElement!.viewBox.baseVal.width;
  const railX = 22;

  let width = 0;
  let bottom = 0;
  let top = 0;
  /** Where the boat is, where the scroll wants it, and where its wake ends. */
  let y = 0;
  let wanted = 0;
  let tail = 0;
  let speed = 0;
  /** The island someone picked, while the boat is on its way. */
  let heading: Stop | undefined;
  let frame = 0;
  let last = 0;

  const xAt = (at: number) => {
    if (!wide.matches) return railX;
    const next = points.findIndex((p) => p.y >= at);
    if (next <= 0) return (points[next === 0 ? 0 : 400].x / routeWidth) * width;
    const [a, b] = [points[next - 1], points[next]];
    return ((a.x + ((b.x - a.x) * (at - a.y)) / (b.y - a.y || 1)) / routeWidth) * width;
  };

  /**
   * The boat stays near the middle of the screen while the chart moves past. On a screen so
   * tall that the first or last island can't get there, the range stretches to reach them.
   */
  const range = () => {
    const most = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const middle = innerHeight * (wide.matches ? 0.5 : 0.42) - top;
    return { most, from: Math.min(middle, stops[0].y), to: Math.max(middle + most, stops.at(-1)!.y) };
  };
  const yFromScroll = () => {
    const { most, from, to } = range();
    return Math.min(bottom, Math.max(Math.min(30, stops[0].y), from + (Math.min(most, Math.max(0, scrollY)) / most) * (to - from)));
  };
  const scrollFor = (stop: Stop) => {
    const { most, from, to } = range();
    return ((stop.y - from) / (to - from)) * most;
  };

  const nearest = () => stops.reduce((a, b) => (Math.abs(b.y - y) < Math.abs(a.y - y) ? b : a));
  const isOpen = (stop: Stop) => {
    if (!wide.matches) return calm.matches || stop === stops[0] || y >= stop.y - 70;
    if (stop !== nearest()) return false;
    if (heading && heading !== stop) return false;
    // A short gap of open water between islands. The first card is there from the start.
    return calm.matches || Math.abs(stop.y - y) < 150 || (stop === stops[0] && y < stop.y);
  };

  const draw = () => {
    const at = calm.matches ? nearest().y : y;
    const x = xAt(at);
    // Leans into the bends, and rocks a little while it moves.
    const lean = calm.matches ? 0 : Math.max(-9, Math.min(9, (xAt(at + 12) - xAt(at - 12)) * Math.sign(speed) * 0.5 + Math.sin(at / 16) * Math.min(4, Math.abs(speed) / 60)));
    boat.style.transform = `translate(${x}px, ${at}px) translate(-50%, -50%) rotate(${lean}deg)`;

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
      const open = isOpen(stop);
      stop.details.toggleAttribute("data-open", open);
      stop.island.setAttribute("aria-expanded", String(open));
      stop.island.toggleAttribute("data-here", stop === nearest());
    }
  };

  const tick = (now: number) => {
    const step = Math.min(0.05, (now - last) / 1000);
    last = now;
    const before = y;
    y += (wanted - y) * (1 - Math.exp(-step * 5));
    tail += (y - tail) * (1 - Math.exp(-step * 2.6));
    if (step) speed = (y - before) / step;
    const resting = Math.abs(wanted - y) < 0.3 && Math.abs(y - tail) < 1;
    if (resting) {
      y = tail = wanted;
      speed = 0;
    }
    if (heading && Math.abs(heading.y - y) < 2) heading = undefined;
    draw();
    frame = resting ? 0 : requestAnimationFrame(tick);
  };

  const sail = () => {
    wanted = yFromScroll();
    if (calm.matches) {
      y = tail = wanted;
      heading = undefined;
      draw();
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  const measure = () => {
    const box = chart.getBoundingClientRect();
    width = box.width;
    top = box.top + scrollY;
    for (const stop of stops) {
      const island = stop.island.getBoundingClientRect();
      stop.y = island.top + island.height / 2 - box.top;
    }
    // Wide: the last island is the end, so its card stays. One column: down to the last card's foot.
    bottom = wide.matches ? stops.at(-1)!.y : box.height - 30;
  };

  for (const stop of stops) {
    stop.island.addEventListener("click", () => {
      heading = stop;
      scrollTo({ top: scrollFor(stop), behavior: calm.matches ? "instant" : "smooth" });
      sail();
    });
  }
  // Taking over the scroll calls off the trip to a picked island.
  for (const type of ["wheel", "touchmove"]) addEventListener(type, () => (heading = undefined), { passive: true });
  addEventListener("scroll", sail, { passive: true });

  const place = () => {
    measure();
    y = tail = wanted = yFromScroll();
    draw();
  };
  chart.classList.add("is-live");
  new ResizeObserver(place).observe(chart);
  addEventListener("resize", place);
  calm.addEventListener("change", place);
  place();
}
