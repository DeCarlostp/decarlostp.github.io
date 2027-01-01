// The chart on /work: one details card open at a time, and the boat beside its island.
// global.css stops the boat's movement under prefers-reduced-motion, so it just appears there.
const chart = document.querySelector<HTMLElement>("[data-chart]");

if (chart) {
  const stops = [...chart.querySelectorAll<HTMLElement>("[data-stop]")].map((item) => ({
    item,
    island: item.querySelector<HTMLButtonElement>("[data-island]")!,
    details: item.querySelector<HTMLElement>("[data-details]")!,
  }));
  let berth = stops[0];

  /** Wide screens place the boat from the island's own position, one column from where it landed. */
  const moor = () => {
    const { item, island } = berth;
    chart.style.setProperty("--boat-x", item.classList.contains("is-left") ? "42.2%" : "54%");
    chart.style.setProperty("--boat-y", item.style.getPropertyValue("--y"));
    const middle = island.getBoundingClientRect();
    chart.style.setProperty("--boat-column-y", `${middle.top + middle.height / 2 - chart.getBoundingClientRect().top}px`);
  };

  const show = (open?: (typeof stops)[number]) => {
    for (const stop of stops) {
      stop.details.toggleAttribute("data-open", stop === open);
      stop.island.setAttribute("aria-expanded", String(stop === open));
    }
  };

  for (const stop of stops) {
    stop.island.addEventListener("click", () => {
      const isOpen = stop.island.getAttribute("aria-expanded") === "true";
      const before = stop.island.getBoundingClientRect().top;
      show(isOpen ? undefined : stop);
      // In one column, closing a card above would pull the page up from under the finger.
      window.scrollBy({ top: stop.island.getBoundingClientRect().top - before, behavior: "instant" });
      berth = stop;
      moor();
    });
  }

  show(berth);
  moor();
  new ResizeObserver(moor).observe(chart);
}
