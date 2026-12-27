// Draws the charts on /work/databricks-pipeline with Observable Plot, which is
// loaded only when a chart comes near the screen. No animation.
import { bandRows, departments, fullMoney, gold, number, percent, shortMoney, type ChartId } from "../data/databricks-gold";

interface Bar {
  department: string;
  x1: number;
  x2: number;
  fill: string;
  /** Number at the end of the bar, or inside it for a stacked segment. */
  label: string;
  /** Tooltip: the value first, then what it is. */
  tip: [string, string];
}
interface Chart {
  bars: Bar[];
  /** Right-aligned note above each department's bar. */
  notes: Record<string, string>;
  max: number;
  stacked?: boolean;
}

// Silver, not the accent: a chart full of gold bars wouldn't highlight anything.
const SINGLE = "var(--color-silver)";
const TEXT = "var(--color-text)";
const MUTED = "var(--color-silver)";
const MONO = "var(--font-mono)";
const ROW = 56;
const BAR = 20;
const LABEL_ROOM = 72;

const notesFrom = <T extends { department: string }>(rows: T[], note: (row: T) => string) =>
  Object.fromEntries(rows.map((r) => [r.department, note(r)]));

const running: Record<string, number> = {};
const data: Record<ChartId, Chart> = {
  net: {
    max: Math.max(...gold.net_by_department.map((r) => r.net_value)),
    notes: notesFrom(gold.net_by_department, (r) => `${number(r.contracts)} contracts`),
    bars: gold.net_by_department.map((r) => ({
      department: r.department,
      x1: 0,
      x2: r.net_value,
      fill: SINGLE,
      label: shortMoney(r.net_value),
      tip: [fullMoney(r.net_value), `${r.department}, net of credits, ${number(r.contracts)} contracts`],
    })),
  },
  bands: {
    max: 100,
    stacked: true,
    notes: notesFrom(
      departments.map((department) => ({ department })),
      ({ department }) =>
        `${shortMoney(bandRows.filter((r) => r.department === department).reduce((sum, r) => sum + r.total_value, 0))} in these sizes`,
    ),
    bars: bandRows.map((r) => {
      const x1 = running[r.department] ?? 0;
      const x2 = (running[r.department] = x1 + r.share);
      return {
        department: r.department,
        x1,
        x2,
        fill: `var(--color-band-${r.order})`,
        label: `${r.share.toFixed(0)}%`,
        tip: [
          `${fullMoney(r.total_value)} (${percent(r.share)})`,
          `${r.department}, ${r.label}, ${number(r.contracts)} contracts`,
        ],
      };
    }),
  },
  limited: {
    max: 100,
    notes: notesFrom(gold.limited_tender, (r) => `${number(r.method_published)} of ${number(r.contracts)} publish a method`),
    bars: gold.limited_tender.map((r) => ({
      department: r.department,
      x1: 0,
      x2: r.limited_pct,
      fill: SINGLE,
      label: percent(r.limited_pct),
      tip: [
        percent(r.limited_pct),
        `${r.department}: ${number(r.limited_contracts)} limited tenders out of ${number(r.method_published)} contracts with a published method (${percent(r.published_pct)} of its contracts)`,
      ],
    })),
  },
  suppliers: {
    max: 100,
    notes: notesFrom(gold.supplier_concentration, (r) => `${r.financial_year}, ${number(r.distinct_suppliers)} suppliers`),
    bars: gold.supplier_concentration.map((r) => ({
      department: r.department,
      x1: 0,
      x2: r.top_10_pct,
      fill: SINGLE,
      label: percent(r.top_10_pct),
      tip: [
        percent(r.top_10_pct),
        `${r.department} ${r.financial_year}: share of value to the 10 largest of ${number(r.distinct_suppliers)} suppliers`,
      ],
    })),
  },
};

type PlotModule = typeof import("@observablehq/plot");

function draw(Plot: PlotModule, box: HTMLElement, chart: Chart) {
  const width = box.clientWidth;
  if (!width) return;
  // Single bars leave room on the right for the number at their end.
  const plotWidth = chart.stacked ? width : width - LABEL_ROOM;
  const pixels = (b: Bar) => ((b.x2 - b.x1) / chart.max) * plotWidth;
  const top = (d: string) => departments.indexOf(d) * ROW;
  const barTop = (d: string) => top(d) + 24;
  const middle = (b: Bar) => barTop(b.department) + BAR / 2;

  const plot = Plot.plot({
    width,
    height: departments.length * ROW,
    margin: 0,
    style: { fontFamily: "inherit", fontSize: "13px", background: "none", color: TEXT, overflow: "visible" },
    x: { domain: [0, chart.max], range: [0, plotWidth], axis: null },
    y: { type: "identity", axis: null },
    marks: [
      Plot.rect(chart.bars, {
        x1: "x1",
        x2: "x2",
        y1: (b: Bar) => barTop(b.department),
        y2: (b: Bar) => barTop(b.department) + BAR,
        fill: "fill",
        ...(chart.stacked ? { insetLeft: 1, insetRight: 1 } : { rx2: 4 }),
      }),
      Plot.text(departments, { frameAnchor: "left", x: null, y: (d: string) => top(d) + 10, text: (d: string) => d, fill: TEXT, fontWeight: 500 }),
      Plot.text(departments, { frameAnchor: "right", x: null, y: (d: string) => top(d) + 10, text: (d: string) => chart.notes[d], fill: MUTED }),
      chart.stacked
        ? Plot.text(chart.bars.filter((b) => pixels(b) >= 40), {
            x: (b: Bar) => (b.x1 + b.x2) / 2,
            y: middle,
            text: "label",
            // Dark text on every step but the darkest, for 4.5:1 or better.
            fill: (b: Bar) => (b.fill === "var(--color-band-5)" ? TEXT : "var(--color-bg)"),
            fontFamily: MONO,
          })
        : Plot.text(chart.bars, { x: "x2", y: middle, dx: 8, textAnchor: "start", text: "label", fill: TEXT, fontFamily: MONO }),
    ],
  });
  box.querySelector("svg")?.remove();
  box.prepend(plot);
}

/** One tooltip per chart. Single bars respond along their whole row, segments across their own width. */
function addTooltip(box: HTMLElement, chart: Chart, signal: AbortSignal) {
  const tip = document.createElement("div");
  tip.className = "chart-tip";
  tip.hidden = true;
  const value = document.createElement("strong");
  const text = document.createElement("span");
  tip.append(value, text);
  box.append(tip);

  const rects = () => box.querySelectorAll<SVGElement>("svg [aria-label=rect] > *");
  const hide = () => {
    tip.hidden = true;
    rects().forEach((r) => r.classList.remove("chart-on"));
  };
  const move = (event: PointerEvent) => {
    const area = box.getBoundingClientRect();
    const x = event.clientX - area.left;
    const y = event.clientY - area.top;
    const department = departments[Math.floor(y / ROW)];
    const at = (x / area.width) * chart.max;
    const i = chart.bars.findIndex(
      (b) => b.department === department && (!chart.stacked || (at >= b.x1 && (at < b.x2 || b.x2 > chart.max - 0.01))),
    );
    if (i < 0) return hide();
    [value.textContent, text.textContent] = chart.bars[i].tip;
    tip.hidden = false;
    rects().forEach((r, j) => r.classList.toggle("chart-on", j === i));
    // Below the bar, or above it on the last row, and never past the card's edges.
    const barTop = departments.indexOf(department) * ROW + 24;
    const below = barTop + BAR + 8;
    const last = department === departments.at(-1);
    tip.style.top = `${last ? barTop - tip.offsetHeight - 8 : below}px`;
    tip.style.left = `${Math.max(0, Math.min(x - tip.offsetWidth / 2, area.width - tip.offsetWidth))}px`;
  };
  box.addEventListener("pointermove", move);
  box.addEventListener("pointerdown", move);
  // A finger leaves the screen after every tap; keep the tooltip until the next one.
  box.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && hide());
  document.addEventListener("pointerdown", (e) => box.contains(e.target as Node) || hide(), { signal });
  document.addEventListener("keydown", (e) => e.key === "Escape" && hide(), { signal });
}

function fallBackToTable(box: HTMLElement) {
  const figure = box.closest("figure")!;
  figure.querySelector<HTMLElement>("[data-chart-frame]")!.hidden = true;
  figure.querySelector("details")!.open = true;
}

/** Swaps the tables for empty frames, as GoldCharts.astro's inline script does on a full load. */
function showFrames(page: Document) {
  page.querySelectorAll<HTMLElement>("[data-chart-frame]").forEach((el) => (el.hidden = false));
  page.querySelectorAll<HTMLDetailsElement>("[data-chart-table]").forEach((el) => (el.open = false));
}

function setUp(root: HTMLElement) {
  // Gone with the page: the router swaps the body without reloading.
  const gone = new AbortController();
  const observers: { disconnect(): void }[] = [];
  const nearby = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        nearby.unobserve(target);
        const box = target as HTMLElement;
        const chart = data[box.dataset.chart as ChartId];
        import("@observablehq/plot")
          .then((Plot) => {
            if (gone.signal.aborted) return;
            draw(Plot, box, chart);
            addTooltip(box, chart, gone.signal);
            let width = box.clientWidth;
            const resized = new ResizeObserver(() => {
              if (box.clientWidth === width) return;
              width = box.clientWidth;
              draw(Plot, box, chart);
            });
            resized.observe(box);
            observers.push(resized);
          })
          .catch(() => fallBackToTable(box));
      }
    },
    { rootMargin: "600px" },
  );
  observers.push(nearby);
  root.querySelectorAll("[data-chart]").forEach((box) => nearby.observe(box));
  document.addEventListener(
    "astro:before-swap",
    () => {
      gone.abort();
      observers.forEach((observer) => observer.disconnect());
    },
    { signal: gone.signal },
  );
}

/** Sets up the charts once, on first load and after the router swaps the page in. */
function setUpPage() {
  const root = document.querySelector<HTMLElement>("[data-gold-charts]:not([data-ready])");
  if (!root) return;
  root.dataset.ready = "true";
  // The router doesn't run the inline script a second time.
  showFrames(document);
  setUp(root);
}

setUpPage();
// Before the swap, so the page is its final height when Back restores the scroll position.
document.addEventListener("astro:before-swap", (event) => showFrames(event.newDocument));
document.addEventListener("astro:after-swap", setUpPage);
document.addEventListener("astro:page-load", setUpPage);
