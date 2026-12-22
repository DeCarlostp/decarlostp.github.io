// The gold-table export behind the charts on /work/databricks-pipeline, plus the
// words around them. The numbers live in databricks-gold.json; replace that file
// to refresh the page. scripts/check-gold-data.mjs checks it on every build.
import gold from "./databricks-gold.json";

export { gold };

/** "$1.94B", "$332.4M", "$18.5K": for labels. Tables show the full amount. */
export function shortMoney(value: number): string {
  if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(1)}M`;
  return `$${(value / 1e3).toFixed(1)}K`;
}
export const fullMoney = (value: number) =>
  value.toLocaleString("en-AU", { style: "currency", currency: "AUD", currencyDisplay: "narrowSymbol" });
export const number = (value: number) => value.toLocaleString("en-AU");
export const percent = (value: number) => `${value.toFixed(1)}%`;

/** A band as shown on the page: "$10k to 100k". */
export const bandLabel = (band: string) => band.replace("-", " to ").replace("$10M+", "$10M and over");

/** Departments in one order everywhere: largest net value first. */
export const departments = [...gold.net_by_department]
  .sort((a, b) => b.net_value - a.net_value)
  .map((d) => d.department);
export const bands = [...new Map(gold.size_bands.map((b) => [b.order, b.band]))]
  .sort(([a], [b]) => a - b)
  .map(([order, band]) => ({ order, label: bandLabel(band) }));

const byDepartment = <T extends { department: string }>(rows: T[]) =>
  [...rows].sort((a, b) => departments.indexOf(a.department) - departments.indexOf(b.department));
export const bandRows = byDepartment(gold.size_bands).map((row) => {
  const total = gold.size_bands
    .filter((b) => b.department === row.department)
    .reduce((sum, b) => sum + b.total_value, 0);
  return { ...row, label: bandLabel(row.band), share: (100 * row.total_value) / total };
});

export type ChartId = "net" | "bands" | "limited" | "suppliers";

export interface ChartInfo {
  id: ChartId;
  title: string;
  caption: string;
  /** Read out in place of the drawing. The table has the numbers. */
  alt: string;
  height: number;
  legend?: { order: number; label: string }[];
  table: { head: string[]; rows: string[][] };
}

const { pipeline } = gold;
const total = (rows: { contracts: number }[]) => rows.reduce((sum, r) => sum + r.contracts, 0);
const methodPublished = gold.limited_tender.reduce((sum, r) => sum + r.method_published, 0);
const housingTop = bandRows.find((r) => r.department === "Housing" && r.order === 5)!;
const outsideBands = pipeline.silver_rows - total(gold.size_bands);

export const chartsIntro =
  "Compare departments here, not years: each department's file covers a different period.";

export const charts: ChartInfo[] = [
  {
    id: "net",
    title: "Net contract value by department",
    caption: `The four departments add up to ${fullMoney(pipeline.net_value)} across ${number(pipeline.silver_rows)} contracts. Credits are taken off.`,
    alt: "Bar chart of net contract value for each department.",
    height: 224,
    table: {
      head: ["Department", "Contracts", "Net value"],
      rows: byDepartment(gold.net_by_department).map((r) => [r.department, number(r.contracts), fullMoney(r.net_value)]),
    },
  },
  {
    id: "bands",
    title: "Where the value sits, by contract size",
    caption: `Housing's ${housingTop.contracts} contracts of $10M and over hold ${housingTop.share.toFixed(0)}% of its value. Each bar is one department's value split by contract size. It leaves out ${outsideBands} contracts that are credits or have no stated value.`,
    alt: "Stacked bar chart of each department's contract value, split into five contract sizes.",
    height: 224,
    legend: bands,
    table: {
      head: ["Department", "Contract size", "Contracts", "Value (share)"],
      rows: bandRows.map((r) => [r.department, r.label, number(r.contracts), `${fullMoney(r.total_value)} (${percent(r.share)})`]),
    },
  },
  {
    id: "limited",
    title: "Limited tender share, where a method is published",
    caption: `Only ${number(methodPublished)} of ${number(pipeline.silver_rows)} contracts (${percent((100 * methodPublished) / pipeline.silver_rows)}) say how they were procured. Each share covers those contracts only, so it can't stand for the whole department.`,
    alt: "Bar chart of limited tenders as a share of the contracts that publish a procurement method, for each department.",
    height: 224,
    table: {
      head: ["Department", "Contracts", "Publish a method", "Limited", "Limited share"],
      rows: byDepartment(gold.limited_tender).map((r) => [
        r.department,
        number(r.contracts),
        `${number(r.method_published)} (${percent(r.published_pct)})`,
        number(r.limited_contracts),
        percent(r.limited_pct),
      ]),
    },
  },
  {
    id: "suppliers",
    title: "Share of value going to the 10 largest suppliers",
    caption:
      "Each department's main reporting year, the one with the most suppliers. Suppliers are matched on name, so one written two ways counts as two. The data behind this chart has no supplier names.",
    alt: "Bar chart of the share of each department's gross contract value that went to its 10 largest suppliers.",
    height: 224,
    table: {
      head: ["Department", "Financial year", "Suppliers", "Top 10 share"],
      rows: byDepartment(gold.supplier_concentration).map((r) => [
        r.department,
        r.financial_year,
        number(r.distinct_suppliers),
        percent(r.top_10_pct),
      ]),
    },
  },
];
