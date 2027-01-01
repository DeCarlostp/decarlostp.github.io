// Opening a project from the mini chart: its card is the element the View Transitions API
// carries over, growing into the next page's header (the CSS is in global.css). Under reduced
// motion and for every other navigation, the page just fades.
const NAME = "case-hero";
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let zooming = false;

/** Two elements with one name would cancel a transition, so each use clears the last. */
function clearNames() {
  for (const el of document.querySelectorAll<HTMLElement>("[data-hero], [data-card]")) el.style.viewTransitionName = "";
}

document.addEventListener("astro:before-preparation", (event) => {
  clearNames();
  const card = event.sourceElement?.closest<HTMLElement>(".is-live [data-card]");
  zooming = Boolean(card) && !reduceMotion.matches;
  if (zooming) card!.style.viewTransitionName = NAME;
});

document.addEventListener("astro:before-swap", (event) => {
  if (!zooming) return;
  zooming = false;
  const hero = event.newDocument.querySelector<HTMLElement>("[data-hero]");
  if (!hero) return;
  hero.style.viewTransitionName = NAME;
  event.viewTransition.finished.finally(clearNames);
});

export {};
