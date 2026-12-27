// The cover flow behind "More projects" (ProjectCarousel.astro). Swiping is the browser's
// own scroll-snap; this turns each card according to how far its slide is from the middle.
// The loop has no copies: CSS `order` rotates the slides so the front one stays in the
// middle slot, which leaves the DOM (and the Tab order) starting at the current project.
// Under reduced motion none of that happens and the arrows just scroll the plain row.
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const wide = matchMedia("(min-width: 768px)");

for (const root of document.querySelectorAll<HTMLElement>("[data-carousel]")) setUp(root);

function setUp(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>(".carousel-track")!;
  const slides = [...track.querySelectorAll<HTMLElement>(".carousel-slide")];
  const cards = slides.map((slide) => slide.querySelector<HTMLElement>(".carousel-card")!);
  const controls = root.querySelector<HTMLElement>("[data-carousel-controls]")!;
  const count = slides.length;
  const middle = Math.floor((count - 1) / 2);
  let slots = slides.map((_, i) => i);
  let front = 0;
  let cover = false;
  let touching = false;
  let timer = 0;

  const width = () => slides[0].offsetWidth;
  /** Which project is nearest the middle. */
  const nearest = () => {
    const slot = Math.max(0, Math.min(count - 1, Math.round(track.scrollLeft / width())));
    return slots.indexOf(slot);
  };

  /** Puts `centre` in the middle slot without anything on screen moving. */
  function arrange(centre: number) {
    const anchor = nearest();
    const offset = track.scrollLeft / width() - slots[anchor];
    const next = slides.map((_, i) => (i - centre + middle + count) % count);
    if (next.every((slot, i) => slot === slots[i])) return;
    slots = next;
    slides.forEach((slide, i) => (slide.style.order = String(slots[i])));
    track.scrollLeft = (slots[anchor] + offset) * width();
  }

  /** Turns the cards to match the scroll position. */
  function draw() {
    if (!cover) return;
    const w = width();
    front = nearest();
    slides.forEach((slide, i) => {
      const d = slots[i] - track.scrollLeft / w;
      const far = Math.abs(d);
      const near = Math.min(far, 1);
      const beyond = Math.max(far - 1, 0);
      const side = Math.sign(d);
      // How far from the middle the card is drawn, in card widths.
      const place = wide.matches ? near * 0.58 + beyond * 0.3 : near * 0.95 + beyond * 0.9;
      const card = cards[i];
      card.style.setProperty("--x", `${(side * place - d) * w}px`);
      card.style.setProperty("--turn", `${-side * near * (wide.matches ? 38 : 8)}deg`);
      card.style.setProperty("--size", String(1 - near * (wide.matches ? 0.18 : 0.08) - beyond * 0.12));
      // Only what's on the card fades, so the cards behind never show through it.
      card.style.setProperty("--fade", String(1 - near * 0.35 - Math.min(beyond, 1) * 0.1));
      // More than two places out is where the loop moves a card to the other side.
      slide.style.opacity = String(Math.max(0, 1 - Math.max(far - 2, 0) * 2));
      slide.style.zIndex = String(100 - Math.round(far * 10));
      card.toggleAttribute("data-front", i === front);
    });
  }

  function go(index: number) {
    const target = (index + count) % count;
    arrange(target);
    track.scrollTo({ left: slots[target] * width(), behavior: "smooth" });
    front = target;
  }

  // Quick presses count from where the last one was headed, not from where the scroll is.
  let heading: number | undefined;
  function step(by: number) {
    if (!cover) {
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      track.scrollBy({ left: by * (width() + gap) });
      return;
    }
    heading = ((heading ?? nearest()) + by + count) % count;
    go(heading);
  }

  function settle() {
    if (!cover || touching) return;
    const at = track.scrollLeft / width();
    if (Math.abs(at - Math.round(at)) > 0.02) return;
    heading = undefined;
    arrange(nearest());
    draw();
  }

  function setMode() {
    cover = !reduceMotion.matches;
    root.classList.toggle("is-cover", cover);
    heading = undefined;
    slots = slides.map((_, i) => (cover ? (i + middle) % count : i));
    front = 0;
    slides.forEach((slide, i) => {
      slide.style.cssText = cover ? `order:${slots[i]}` : "";
      cards[i].style.cssText = "";
      cards[i].removeAttribute("data-front");
    });
    track.scrollLeft = cover ? slots[0] * width() : 0;
    draw();
  }

  track.addEventListener(
    "scroll",
    () => {
      draw();
      clearTimeout(timer);
      timer = window.setTimeout(settle, 150);
    },
    { passive: true },
  );
  // A swipe or a drag of the trackpad takes over from the arrows.
  for (const type of ["touchstart", "wheel"]) {
    track.addEventListener(type, () => (heading = undefined), { passive: true });
  }
  track.addEventListener("touchstart", () => (touching = true), { passive: true });
  for (const type of ["touchend", "touchcancel"]) {
    track.addEventListener(
      type,
      () => {
        touching = false;
        clearTimeout(timer);
        timer = window.setTimeout(settle, 150);
      },
      { passive: true },
    );
  }

  controls.hidden = count < 2;
  for (const button of controls.querySelectorAll<HTMLButtonElement>("button")) {
    button.addEventListener("click", () => step(Number(button.dataset.step)));
  }

  root.addEventListener("keydown", (event) => {
    const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!by || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const focused = cards.indexOf(document.activeElement as HTMLElement);
    if (focused < 0) return step(by);
    // Focus moves with the cards, so Enter opens the one in front. Under reduced motion
    // the browser scrolls the row to it, and the row doesn't wrap.
    const to = cover ? (focused + by + count) % count : Math.max(0, Math.min(count - 1, focused + by));
    if (!cover) return cards[to].focus();
    heading = to;
    go(to);
    cards[to].focus({ preventScroll: true });
  });

  cards.forEach((card, i) => {
    // Tabbing to a card brings it to the front. A mouse press isn't :focus-visible.
    card.addEventListener("focus", () => {
      if (cover && card.matches(":focus-visible") && heading !== i) go((heading = i));
    });
    // A click on a card behind brings it forward; the front one is an ordinary link.
    card.addEventListener("click", (event) => {
      const plainClick = event.detail > 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey;
      if (!cover || !plainClick || i === front) return;
      event.preventDefault();
      go((heading = i));
    });
  });

  reduceMotion.addEventListener("change", setMode);
  // A new width moves every snap point, so put the front card back in the middle.
  let lastWidth = 0;
  new ResizeObserver(() => {
    if (track.clientWidth === lastWidth) return;
    lastWidth = track.clientWidth;
    if (cover) {
      track.scrollLeft = slots[front] * width();
      draw();
    }
  }).observe(track);
  setMode();
}

export {};
