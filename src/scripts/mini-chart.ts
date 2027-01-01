// The mini chart under a case study (MiniChart.astro). One number says where the boat is on the
// route, and everything is drawn from it: the boat, its wake, and the card of the island it's at.
// Dragging moves that number freely and letting go sails to the nearest island. A tap, the arrow
// keys or a swipe on the card sail to an island too.
// The first time it's seen, the boat sets off for the next project, which shows how it works.
// Under prefers-reduced-motion it goes straight there.
import { across, nextStop, openness, placeAt, routeY } from "../lib/mini-route";

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (n: number, from: number, to: number) => Math.min(to, Math.max(from, n));

function setUp(root: HTMLElement) {
  const sea = root.querySelector<HTMLElement>("[data-sea]")!;
  const helm = root.querySelector<HTMLInputElement>("[data-helm]")!;
  const boat = root.querySelector<HTMLElement>("[data-boat]")!;
  const wakes = [...root.querySelectorAll<SVGPathElement>("[data-wake]")];
  const islands = [...root.querySelectorAll<HTMLElement>("[data-island]")];
  const list = root.querySelector<HTMLElement>("[data-cards]")!;
  const cards = [...root.querySelectorAll<HTMLElement>("[data-card]")];
  const count = cards.length;
  const here = Number(root.dataset.here);
  // Gone with the page: the router swaps the body without reloading.
  const gone = new AbortController();
  const { signal } = gone;

  /** Where the boat is, where it's going, and where its wake ends, in islands. */
  let at = here;
  let target = here;
  let tail = here;
  let speed = 0;
  let held = false;
  /** Nobody has touched it yet, so it can set off by itself. */
  let fresh = true;
  let frame = 0;
  let last = 0;
  let timer = 0;
  let size = { width: 0, height: 0 };

  const point = (place: number) => ({ x: across(place, count) * size.width, y: (routeY(place) / 100) * size.height });

  function draw() {
    const { x, y } = point(at);
    const lean = calm.matches ? 0 : clamp(speed * 5, -10, 10) + Math.sin(at * 14) * Math.min(3, Math.abs(speed) * 2);
    boat.style.transform = `translate(${x}px, ${y - 6}px) translate(-50%, -50%) rotate(${lean}deg)`;

    const trail = clamp(tail - at, -0.8, 0.8);
    // Starts behind the stern, not under the boat.
    const stern = Math.sign(trail) * (20 / (size.width / count || 1));
    wakes.forEach((wake, side) => {
      let d = "";
      if (!calm.matches && Math.abs(trail) > Math.abs(stern)) {
        for (let n = 0; n <= 16; n++) {
          const p = point(at + stern + ((trail - stern) * n) / 16);
          d += `${n ? "L" : "M"}${p.x.toFixed(1)} ${(p.y + 8 + (side ? 1 : -1) * (2 + (n / 16) * 8)).toFixed(1)}`;
        }
      }
      wake.setAttribute("d", d);
    });

    const near = Math.round(at);
    cards.forEach((card, i) => {
      // Sailing to an island, the ones on the way stay shut. Dragging, each one opens.
      const open = held || i === target || card.hasAttribute("data-open") ? openness(i - at) : 0;
      card.style.setProperty("--open", (open * open * (3 - 2 * open)).toFixed(3));
      card.toggleAttribute("data-open", open > 0);
      islands[i].toggleAttribute("data-near", i === near);
    });
  }

  function tick(now: number) {
    const step = clamp((now - last) / 1000, 0, 0.04);
    last = now;
    // A soft spring for sailing, a quick one to stay under the finger.
    const stiff = held ? 22 : 4.6;
    speed += (stiff * stiff * (target - at) - 2 * stiff * speed) * step;
    at += speed * step;
    tail += (at - tail) * (1 - Math.exp(-step * 3));
    const resting = Math.abs(target - at) < 0.002 && Math.abs(speed) < 0.01 && Math.abs(tail - at) < 0.02;
    if (resting) {
      at = tail = target;
      speed = 0;
    }
    draw();
    root.toggleAttribute("data-moving", !resting);
    frame = resting ? 0 : requestAnimationFrame(tick);
  }

  function sail() {
    if (calm.matches && !held) {
      at = tail = target;
      speed = 0;
      draw();
    } else if (!frame) {
      root.toggleAttribute("data-moving", true);
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function sailTo(index: number) {
    target = clamp(Math.round(index), 0, count - 1);
    helm.value = String(target);
    helm.setAttribute("aria-valuetext", cards[target].dataset.name! + (target === here ? ", this page" : ""));
    sail();
  }

  const touched = () => {
    fresh = false;
    clearTimeout(timer);
  };

  // The boat: press anywhere on the water and it comes, and follows until you let go.
  let pointer: number | undefined;
  let pressed = 0;
  const follow = (event: PointerEvent) => {
    const box = sea.getBoundingClientRect();
    return placeAt((event.clientX - box.left) / box.width, count);
  };
  sea.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      touched();
      pointer = event.pointerId;
      pressed = event.clientX;
      sea.setPointerCapture(pointer);
    },
    { signal },
  );
  sea.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerId !== pointer) return;
      if (!held && Math.abs(event.clientX - pressed) < 5) return;
      held = true;
      sea.toggleAttribute("data-held", true);
      target = follow(event);
      sail();
    },
    { signal },
  );
  sea.addEventListener(
    "pointerup",
    (event) => {
      if (event.pointerId !== pointer) return;
      pointer = undefined;
      held = false;
      sea.removeAttribute("data-held");
      sailTo(follow(event));
    },
    { signal },
  );
  // The page took over, to scroll: settle at the nearest island.
  sea.addEventListener(
    "pointercancel",
    () => {
      pointer = undefined;
      held = false;
      sea.removeAttribute("data-held");
      sailTo(target);
    },
    { signal },
  );

  // The keyboard: a range input does the arrows, Home and End.
  helm.addEventListener(
    "input",
    () => {
      touched();
      sailTo(Number(helm.value));
    },
    { signal },
  );

  // A swipe on the card goes one island on or back.
  let swipe: { id: number; x: number; y: number } | undefined;
  let swiped = false;
  list.addEventListener(
    "pointerdown",
    (event) => {
      swiped = false;
      swipe = event.isPrimary && event.pointerType === "touch" ? { id: event.pointerId, x: event.clientX, y: event.clientY } : undefined;
    },
    { signal },
  );
  list.addEventListener(
    "pointerup",
    (event) => {
      if (event.pointerId !== swipe?.id) return;
      const dx = event.clientX - swipe.x;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(event.clientY - swipe.y)) return;
      swiped = true;
      touched();
      sailTo(target - Math.sign(dx));
    },
    { signal },
  );
  // Letting go of a swipe over the link must not open it.
  list.addEventListener(
    "click",
    (event) => {
      if (!swiped || event.detail === 0) return;
      swiped = false;
      event.preventDefault();
      event.stopPropagation();
    },
    { capture: true, signal },
  );

  root.classList.add("is-live");
  sea.hidden = false;
  cards.forEach((card, i) => card.style.setProperty("--from", `${across(i, count) * 100}%`));

  const resized = new ResizeObserver(() => {
    size = { width: sea.clientWidth, height: sea.clientHeight };
    draw();
  });
  resized.observe(sea);
  size = { width: sea.clientWidth, height: sea.clientHeight };

  const first = nextStop(here, count);
  const seen = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      timer = window.setTimeout(() => fresh && sailTo(first), 500);
    },
    { threshold: 1 },
  );
  if (calm.matches) sailTo(first);
  else {
    draw();
    seen.observe(sea);
  }

  document.addEventListener(
    "astro:before-swap",
    () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      resized.disconnect();
      seen.disconnect();
      gone.abort();
    },
    { signal },
  );
}

/** Sets up each chart once, on first load and after the router swaps a page in. */
function setUpAll() {
  for (const root of document.querySelectorAll<HTMLElement>("[data-mini-chart]:not([data-ready])")) {
    root.dataset.ready = "";
    setUp(root);
  }
}

setUpAll();
// after-swap runs before the new page is shown, so it never flashes the list.
document.addEventListener("astro:after-swap", setUpAll);
document.addEventListener("astro:page-load", setUpAll);
