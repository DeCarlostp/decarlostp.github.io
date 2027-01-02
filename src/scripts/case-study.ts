// What moves on a case study: the boat on the route, the stages on the System chart, "Open all" on
// the ledger and the chart slider. Everything reads without it. Astro's router swaps the body
// without reloading, so it sets up again on each page and lets go of the last one.
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const wide = matchMedia("(min-width: 1000px)");

/** The route between the islands on wide screens, and the boat's place on it as the page scrolls. */
function setUpRoute(root: HTMLElement, signal: AbortSignal) {
  const start = root.querySelector("[data-route-start]")!;
  const stops = [...root.querySelectorAll("[data-stop]")];
  const ahead = root.querySelector<SVGPathElement>("[data-route-ahead]")!;
  const sailed = root.querySelector<SVGPathElement>("[data-route-sailed]")!;
  const boat = root.querySelector<HTMLElement>("[data-route-boat]")!;
  let points: { x: number; y: number }[] = [];
  let places: number[] = [];
  let frame = 0;

  function move() {
    frame = 0;
    if (!wide.matches || !points.length) return;
    let y = innerHeight * 0.45 - root.getBoundingClientRect().top;
    // Without motion the boat is only ever at a stop.
    if (calm.matches) y = places.reduce((best, place) => (Math.abs(place - y) < Math.abs(best - y) ? place : best));
    const found = points.findIndex((point) => point.y >= y);
    const at = found < 0 ? points.length - 1 : found;
    boat.style.transform = `translate(${points[at].x}px, ${points[at].y}px) translate(-50%, -50%)`;
    sailed.setAttribute("d", `M${points.slice(0, at + 1).map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`);
  }

  function plot() {
    boat.hidden = !wide.matches;
    if (!wide.matches) return;
    const box = root.getBoundingClientRect();
    const top = start.getBoundingClientRect().bottom - box.top + 24;
    let [x, y] = [box.width / 2, top];
    let end = top;
    let d = `M${x} ${y}`;
    places = [];
    stops.forEach((stop, i) => {
      const place = stop.querySelector("[data-place]")!.getBoundingClientRect();
      const inner = i % 2 ? place.left - box.left - 75 : place.right - box.left + 75;
      const height = place.top - box.top + 125;
      // Straight down beside the last section, then across to this one.
      const turn = i ? Math.max(y + 40, end - 30) : y;
      const middle = (turn + height) / 2;
      d += `L${x} ${turn}C${x} ${middle} ${inner} ${middle} ${inner} ${height}`;
      [x, y] = [inner, height];
      end = stop.getBoundingClientRect().bottom - box.top;
      places.push(height);
    });
    ahead.setAttribute("d", `${d}L${x} ${end}`);
    const length = ahead.getTotalLength();
    points = Array.from({ length: 601 }, (_, n) => ahead.getPointAtLength((length * n) / 600)).map(({ x, y }) => ({ x, y }));
    move();
  }

  const resized = new ResizeObserver(plot);
  resized.observe(root);
  signal.addEventListener("abort", () => {
    resized.disconnect();
    cancelAnimationFrame(frame);
  });
  addEventListener("scroll", () => (frame ||= requestAnimationFrame(move)), { passive: true, signal });
  plot();
}

/** One stage open at a time, with the boat at it. */
function setUpStages(root: HTMLElement) {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>("[data-stage]")];
  buttons.forEach((button, i) =>
    button.addEventListener("click", () => {
      root.style.setProperty("--at", String(i));
      root.style.setProperty("--lane", button.dataset.stage!);
      for (const other of buttons) {
        other.setAttribute("aria-expanded", String(other === button));
        document.getElementById(other.getAttribute("aria-controls")!)!.toggleAttribute("data-open", other === button);
      }
    }),
  );
}

function setUpLedger(button: HTMLButtonElement) {
  const entries = [...document.querySelectorAll<HTMLDetailsElement>("[data-entry]")];
  const allOpen = () => entries.every((entry) => entry.open);
  const name = () => (button.textContent = allOpen() ? "Close all" : "Open all");
  button.hidden = false;
  button.addEventListener("click", () => {
    const open = !allOpen();
    entries.forEach((entry) => (entry.open = open));
    name();
  });
  entries.forEach((entry) => entry.addEventListener("toggle", name));
}

function setUpSlider(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>("[data-slides]")!;
  const slides = [...track.children] as HTMLElement[];
  const dots = [...root.querySelectorAll("[data-dot]")];
  const count = root.querySelector("[data-count]")!;
  const arrows = [...root.querySelectorAll<HTMLButtonElement>("[data-slide-by]")];
  const left = (slide: HTMLElement) => slide.offsetLeft - slides[0].offsetLeft;

  function current() {
    // The last slides can't reach the left edge where more than one fits.
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) return slides.length - 1;
    const away = slides.map((slide) => Math.abs(left(slide) - track.scrollLeft));
    return away.indexOf(Math.min(...away));
  }
  function show() {
    const at = current();
    const text = `${at + 1} of ${slides.length}`;
    dots.forEach((dot, i) => dot.toggleAttribute("data-on", i === at));
    if (count.textContent !== text) count.textContent = text;
    // Not disabled, which would drop the keyboard's focus.
    arrows.forEach((arrow) => arrow.setAttribute("aria-disabled", String(Number(arrow.dataset.slideBy) < 0 ? at === 0 : at === slides.length - 1)));
  }
  function step(by: number) {
    const next = slides[Math.min(slides.length - 1, Math.max(0, current() + by))];
    track.scrollTo({ left: left(next), behavior: calm.matches ? "instant" : "smooth" });
  }

  arrows.forEach((arrow) => arrow.addEventListener("click", () => step(Number(arrow.dataset.slideBy))));
  track.addEventListener("keydown", (event) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    // A data table inside scrolls sideways with the same keys.
    if (!by || event.target !== track) return;
    event.preventDefault();
    step(by);
  });
  track.addEventListener("scroll", show, { passive: true });
  root.querySelector<HTMLElement>("[data-slider-controls]")!.hidden = false;
  show();
}

function setUp() {
  const root = document.querySelector<HTMLElement>(".case:not([data-ready])");
  if (!root) return;
  root.dataset.ready = "";
  const gone = new AbortController();
  document.addEventListener("astro:before-swap", () => gone.abort(), { once: true });

  if (root.matches("[data-route]")) setUpRoute(root, gone.signal);
  const stages = root.querySelector<HTMLElement>("[data-stages]");
  if (stages) setUpStages(stages);
  const openAll = root.querySelector<HTMLButtonElement>("[data-open-all]");
  if (openAll) setUpLedger(openAll);
  const slider = root.querySelector<HTMLElement>("[data-slider]");
  if (slider) setUpSlider(slider);
}

setUp();
document.addEventListener("astro:after-swap", setUp);
document.addEventListener("astro:page-load", setUp);

export {};
