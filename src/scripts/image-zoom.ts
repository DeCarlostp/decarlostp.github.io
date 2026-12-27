// Zooms an image (ZoomImage.astro) out of its place to the middle of the screen, over a
// dimmed, blurred page. It uses a native <dialog>, which keeps focus inside and handles Esc.
// Pinch-zoom is the browser's own: nothing here limits touch gestures, and a pinch or a drag
// doesn't count as the tap that closes it.
const DURATION = 320;
const EASING = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

let dialog: HTMLDialogElement;
let dim: HTMLElement;
let image: HTMLImageElement;
let closeButton: HTMLElement;

let trigger: HTMLButtonElement | undefined;
let thumb: HTMLImageElement | undefined;
let closing = false;

/** The transform that puts the large image exactly over the one in the page. */
function overThumb() {
  // offset* and client* ignore transforms, so this is right in the middle of an animation too.
  const from = thumb!.getBoundingClientRect();
  const scale = from.width / image.offsetWidth;
  const x = from.left + from.width / 2 - (image.offsetLeft + image.offsetWidth / 2);
  const y = from.top + from.height / 2 - (image.offsetTop + image.offsetHeight / 2);
  return `translate(${x}px, ${y}px) scale(${scale})`;
}

function open(button: HTMLButtonElement) {
  trigger = button;
  thumb = button.parentElement!.querySelector("img")!;
  const { zoom, full, width, height } = button.dataset;

  dialog.setAttribute("aria-label", zoom!);
  image.alt = thumb.alt;
  image.width = Number(width);
  image.height = Number(height);
  image.style.setProperty("--ratio", String(Number(width) / Number(height)));
  image.style.setProperty("--natural", `${width}px`);
  // Start with the copy that's already loaded, then swap in the original once it's ready.
  image.src = thumb.currentSrc || thumb.src;
  const original = new Image();
  original.src = full!;
  original.decode().then(
    () => {
      if (trigger === button) image.src = original.src;
    },
    () => {},
  );

  // Stop the page scrolling behind, without it moving when the scrollbar goes.
  const root = document.documentElement;
  const scrollbar = innerWidth - root.clientWidth;
  root.style.overflow = "hidden";
  if (scrollbar) root.style.paddingRight = `${scrollbar}px`;

  dialog.showModal();
  thumb.style.visibility = "hidden";
  animate(false);
}

function animate(out: boolean) {
  const options: KeyframeAnimationOptions = { duration: DURATION, easing: EASING, fill: out ? "forwards" : "none" };
  const fade = out ? { opacity: 0 } : { opacity: [0, 1] };
  const running = [dim.animate(fade, options), closeButton.animate(fade, options)];
  if (reduceMotion.matches) running.push(image.animate(fade, options));
  else running.push(image.animate(out ? { transform: overThumb() } : { transform: [overThumb(), "none"] }, options));
  return Promise.allSettled(running.map((animation) => animation.finished));
}

async function close() {
  if (closing || !dialog.open) return;
  closing = true;
  await animate(true);
  dialog.close();
}

/** The router swaps the body, dialog and all, so each page gets its own. */
function setUp() {
  const links = document.querySelectorAll<HTMLAnchorElement>("a[data-zoom]");
  if (!links.length) return;
  trigger = thumb = undefined;
  closing = false;

  dialog = document.createElement("dialog");
  dialog.className = "zoom";
  dialog.innerHTML = `
    <div class="zoom-dim"></div>
    <img class="zoom-image" alt="" />
    <button type="button" class="zoom-close" aria-label="Close image">
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>
    </button>`;
  document.body.append(dialog);
  dim = dialog.querySelector<HTMLElement>(".zoom-dim")!;
  image = dialog.querySelector<HTMLImageElement>(".zoom-image")!;
  closeButton = dialog.querySelector<HTMLElement>(".zoom-close")!;

  // Runs however the dialog closed, including when the browser closes it by itself.
  dialog.addEventListener("close", () => {
    for (const part of [dim, image, closeButton]) part.getAnimations().forEach((animation) => animation.cancel());
    document.documentElement.style.overflow = "";
    document.documentElement.style.paddingRight = "";
    if (thumb) thumb.style.visibility = "";
    trigger?.focus({ preventScroll: true });
    image.removeAttribute("src");
    trigger = thumb = undefined;
    closing = false;
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    void close();
  });
  dialog.addEventListener("click", () => void close());

  for (const link of links) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = link.className;
    button.setAttribute("aria-label", `Zoom in: ${link.dataset.zoom}`);
    button.setAttribute("aria-haspopup", "dialog");
    Object.assign(button.dataset, link.dataset, { full: link.href });
    button.addEventListener("click", () => open(button));
    link.replaceWith(button);
  }
}

setUp();
// A set-up page has buttons where the links were, so running twice does nothing.
document.addEventListener("astro:page-load", setUp);
