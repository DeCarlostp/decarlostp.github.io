// The cover flow behind "More projects" (ProjectCarousel.astro). Every slide sits in the
// middle of the track, and each card is moved and turned according to how far it is from
// the position in lib/carousel-loop.ts. Arrows, keys, swipe and trackpad all move that one
// position, so there is no scroll offset to disagree with it and no copies of the cards.
// The DOM (and the Tab order) starts at the current project.
// Under reduced motion none of that happens and the arrows just scroll the plain row.
import { createLoop, offset, swipeSteps, wrap } from "../lib/carousel-loop";

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const wide = matchMedia("(min-width: 768px)");
/** Where the neighbouring card sits, in card widths from the middle. */
const reach = () => (wide.matches ? 0.58 : 0.97);

function setUp(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>(".carousel-track")!;
  const slides = [...track.querySelectorAll<HTMLElement>(".carousel-slide")];
  const cards = slides.map((slide) => slide.querySelector<HTMLElement>(".carousel-card")!);
  const controls = root.querySelector<HTMLElement>("[data-carousel-controls]")!;
  const count = slides.length;
  const water = root.querySelector<HTMLElement>("[data-carousel-route]")!;
  const line = water.querySelector<SVGPathElement>("[data-line]")!;
  const wakes = [...water.querySelectorAll<SVGPathElement>("[data-wake]")];
  const marks = [...water.querySelectorAll<HTMLElement>("[data-stop]")];
  const boat = water.querySelector<HTMLElement>("[data-boat]")!;
  /** The end of the wake, which follows the position and catches up. */
  let tail = 0;
  // Gone with the page: the router swaps the body without reloading.
  const gone = new AbortController();
  const { signal } = gone;
  let loop = createLoop(count);
  let cover = false;
  let frame = 0;
  let before = 0;

  const front = () => wrap(Math.round(loop.position), count);

  /** Places and turns the cards to match the position. */
  function draw() {
    if (!cover) return;
    const w = slides[0].offsetWidth;
    slides.forEach((slide, i) => {
      const d = offset(i, loop.position, count);
      const far = Math.abs(d);
      const near = Math.min(far, 1);
      const beyond = Math.max(far - 1, 0);
      const side = Math.sign(d);
      const place = near * reach() + beyond * (wide.matches ? 0.3 : 0.9);
      const card = cards[i];
      card.style.setProperty("--x", `${side * place * w}px`);
      card.style.setProperty("--turn", `${-side * near * (wide.matches ? 38 : 8)}deg`);
      card.style.setProperty("--size", String(1 - near * (wide.matches ? 0.18 : 0.08) - beyond * 0.12));
      // Only what's on the card fades, so the cards behind never show through it.
      card.style.setProperty("--fade", String(1 - near * 0.35 - Math.min(beyond, 1) * 0.1));
      // More than two places out is where the loop moves a card to the other side.
      slide.style.opacity = String(Math.max(0, 1 - Math.max(far - 2, 0) * 2));
      slide.style.zIndex = String(100 - Math.round(far * 10));
      card.toggleAttribute("data-front", i === front());
    });
    drawRoute();
  }

  /**
   * The route slides under the boat, so it can go round for ever, like the cards. One wave is
   * one project, and every project sits in the same place on its wave.
   */
  function drawRoute() {
    const width = water.clientWidth;
    if (!width) return;
    const middle = width / 2;
    const gap = Math.min(110, width / 2.4);
    const wave = (x: number) => 36 - 5 * Math.cos(((x - middle) / gap + loop.position) * 2 * Math.PI);
    const trace = (from: number, to: number, shift = (_: number) => 0) => {
      let d = "";
      for (let n = 0; n <= 48; n++) {
        const x = from + ((to - from) * n) / 48;
        d += `${n ? "L" : "M"}${x.toFixed(1)} ${(wave(x) + shift(n / 48)).toFixed(1)}`;
      }
      return d;
    };
    line.setAttribute("d", trace(0, width));
    marks.forEach((mark, i) => {
      const d = offset(i, loop.position, count);
      const x = middle + d * gap;
      mark.style.transform = `translate(${x}px, ${wave(x)}px) translate(-50%, -50%)`;
      // Under the boat, and out at the ends, a mark fades away.
      mark.style.opacity = String(Math.min(1, Math.max(0, (Math.abs(d) - 0.2) * 4), Math.max(0, (middle - Math.abs(d) * gap) / 24)));
    });
    const trail = Math.max(-1.1, Math.min(1.1, tail - loop.position)) * gap;
    wakes.forEach((wake, i) => {
      wake.setAttribute("d", Math.abs(trail) < 4 ? "" : trace(middle, middle + trail, (t) => 9 + (i ? 1 : -1) * (2 + 7 * t)));
    });
    const lean = Math.max(-10, Math.min(10, trail * 0.12));
    boat.style.transform = `translate(${middle}px, ${wave(middle) - 8}px) translate(-50%, -50%) rotate(${lean}deg)`;
  }

  /** Runs until the position reaches the target. More input only moves the target. */
  function run() {
    root.setAttribute("data-moving", "");
    if (frame) return;
    before = performance.now();
    const next = (now: number) => {
      const step = Math.min(0.05, Math.max(0, now - before) / 1000);
      const moving = loop.tick(step);
      before = now;
      tail += (loop.position - tail) * (1 - Math.exp(-step * 5));
      draw();
      // The cards have arrived; the wake still has to fade.
      const settling = Math.abs(loop.position - tail) > 0.03;
      if (!moving && settling) {
        frame = requestAnimationFrame(next);
        root.removeAttribute("data-moving");
        return;
      }
      if (!settling) tail = loop.position;
      frame = moving ? requestAnimationFrame(next) : 0;
      root.toggleAttribute("data-moving", moving);
    };
    frame = requestAnimationFrame(next);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    root.removeAttribute("data-moving");
  }

  function step(by: number) {
    if (!cover) {
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      track.scrollBy({ left: by * (slides[0].offsetWidth + gap) });
      return;
    }
    loop.step(by);
    run();
  }

  function goTo(index: number) {
    loop.goTo(index);
    run();
  }

  // A swipe or a mouse drag. `touch-action` in global.css leaves up and down to the page.
  let drag: { id: number; x: number; y: number; target: number; position: number; held: boolean; samples: [number, number][] } | undefined;
  let swiped = false;

  function endDrag(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return;
    const { held, target, position, x, samples } = drag;
    drag = undefined;
    if (!held) return;
    const [time, from] = samples[0];
    const velocity = event.type === "pointercancel" ? 0 : (from - event.clientX) / Math.max(1, event.timeStamp - time);
    const dragged = event.type === "pointercancel" ? 0 : (x - event.clientX) / (slides[0].offsetWidth * reach());
    loop.hold(position + dragged);
    loop.release(target, swipeSteps(dragged, velocity));
    run();
  }

  track.addEventListener(
    "pointerdown",
    (event) => {
      swiped = false;
      // A second finger is a pinch, not a swipe.
      if (!cover || !event.isPrimary || event.button !== 0) return;
      const { pointerId: id, clientX: x, clientY: y } = event;
      drag = { id, x, y, target: loop.target, position: loop.position, held: false, samples: [[event.timeStamp, x]] };
    },
    { signal },
  );
  track.addEventListener(
    "pointermove",
    (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = drag.x - event.clientX;
      if (!drag.held) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(event.clientY - drag.y)) return;
        drag.held = swiped = true;
        stop();
        drag.position = loop.position;
        track.setPointerCapture(drag.id);
      }
      // The last tenth of a second says how fast the finger left.
      drag.samples.push([event.timeStamp, event.clientX]);
      while (drag.samples.length > 2 && event.timeStamp - drag.samples[0][0] > 100) drag.samples.shift();
      loop.hold(drag.position + dx / (slides[0].offsetWidth * reach()));
      draw();
    },
    { signal },
  );
  for (const type of ["pointerup", "pointercancel"] as const) track.addEventListener(type, endDrag, { signal });
  // Letting go of a swipe over a card must not open it.
  track.addEventListener(
    "click",
    (event) => {
      if (!swiped || event.detail === 0) return;
      swiped = false;
      event.preventDefault();
      event.stopPropagation();
    },
    { capture: true, signal },
  );

  // A sideways trackpad swipe is a drag that ends when the events stop.
  let wheel: { target: number; position: number; travelled: number } | undefined;
  let wheelEnd = 0;
  track.addEventListener(
    "wheel",
    (event) => {
      if (!cover || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      stop();
      wheel ??= { target: loop.target, position: loop.position, travelled: 0 };
      wheel.travelled += event.deltaX / (slides[0].offsetWidth * reach());
      loop.hold(wheel.position + wheel.travelled);
      draw();
      clearTimeout(wheelEnd);
      wheelEnd = window.setTimeout(() => {
        loop.release(wheel!.target, swipeSteps(wheel!.travelled, 0));
        wheel = undefined;
        run();
      }, 120);
    },
    { passive: false, signal },
  );

  controls.hidden = count < 2;
  for (const button of controls.querySelectorAll<HTMLButtonElement>("button")) {
    button.addEventListener("click", () => step(Number(button.dataset.step)), { signal });
  }

  root.addEventListener(
    "keydown",
    (event) => {
      const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!by || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      const focused = cards.indexOf(document.activeElement as HTMLElement);
      if (focused < 0) return step(by);
      // Focus moves with the cards, so Enter opens the one in front. Under reduced motion
      // the browser scrolls the row to it, and the row doesn't wrap.
      if (!cover) return cards[Math.max(0, Math.min(count - 1, focused + by))].focus();
      const to = wrap(focused + by, count);
      step(by);
      cards[to].focus({ preventScroll: true });
    },
    { signal },
  );

  cards.forEach((card, i) => {
    // Tabbing to a card brings it to the front. A mouse press isn't :focus-visible.
    card.addEventListener(
      "focus",
      () => {
        if (cover && card.matches(":focus-visible") && loop.index !== i) goTo(i);
      },
      { signal },
    );
    // A click on a card behind brings it forward; the front one is an ordinary link.
    card.addEventListener(
      "click",
      (event) => {
        const plainClick = event.detail > 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey;
        if (!cover || !plainClick || i === front()) return;
        event.preventDefault();
        goTo(i);
      },
      { signal },
    );
  });

  function setMode() {
    stop();
    cover = !reduceMotion.matches;
    root.classList.toggle("is-cover", cover);
    loop = createLoop(count);
    tail = 0;
    slides.forEach((slide, i) => {
      slide.style.cssText = "";
      cards[i].style.cssText = "";
      cards[i].removeAttribute("data-front");
    });
    track.scrollLeft = 0;
    draw();
  }

  reduceMotion.addEventListener("change", setMode, { signal });
  const resized = new ResizeObserver(draw);
  resized.observe(track);
  document.addEventListener(
    "astro:before-swap",
    () => {
      stop();
      resized.disconnect();
      gone.abort();
    },
    { signal },
  );
  setMode();
}

/** Sets up each carousel once, on first load and after the router swaps a page in. */
function setUpAll() {
  for (const root of document.querySelectorAll<HTMLElement>("[data-carousel]:not([data-ready])")) {
    root.dataset.ready = "";
    setUp(root);
  }
}

setUpAll();
// after-swap runs before the new page is shown, so it never flashes the plain row.
document.addEventListener("astro:after-swap", setUpAll);
document.addEventListener("astro:page-load", setUpAll);
