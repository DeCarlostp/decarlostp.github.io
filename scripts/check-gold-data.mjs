// Checks src/data/databricks-gold.json before the charts are built from it:
// the shape, and that the numbers agree with each other. `npm run build` runs
// this first, so a bad export fails CI and the deploy.
//
// Run it alone with: npm run check-data
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const DEPARTMENTS = ["Housing", "Police", "Environment", "Energy"];
const BANDS = ["Under $10k", "$10k-100k", "$100k-1M", "$1M-10M", "$10M+"];

// Contracts that are in a department's total but in no size band: credits
// (negative values) and $0 standing offers. `value` is what they add to the net
// total, so bands + value = net_value, to the cent. The shape has no field for
// them. The figures are net_by_department minus size_bands in the 21/12/2026
// run, so they catch a change in either. If a new export changes them on
// purpose, check the credit and $0 rows in gold, then update this table.
const OUTSIDE_BANDS = {
  Housing: { contracts: 0, value: 0 },
  Police: { contracts: 0, value: 0 },
  Environment: { contracts: 85, value: -120954.0 },
  Energy: { contracts: 2, value: -83989.9 },
};

const count = (v) => Number.isInteger(v) && v >= 0;
const money = (v) => Number.isFinite(v) && Math.abs(v * 100 - Math.round(v * 100)) < 1e-3;
const pct = (v) => Number.isFinite(v) && v >= 0 && v <= 100;
const department = (v) => DEPARTMENTS.includes(v);

const ROWS = {
  net_by_department: { department, contracts: count, net_value: money },
  size_bands: {
    department,
    band: (v) => BANDS.includes(v),
    order: (v) => Number.isInteger(v) && v >= 1 && v <= BANDS.length,
    contracts: count,
    total_value: (v) => money(v) && v > 0,
  },
  limited_tender: {
    department,
    contracts: count,
    method_published: count,
    limited_contracts: count,
    limited_pct: pct,
    published_pct: pct,
  },
  supplier_concentration: {
    department,
    financial_year: (v) => /^20\d\d-\d\d$/.test(v),
    distinct_suppliers: count,
    top_10_pct: pct,
  },
};
const PIPELINE = { bronze_rows: count, silver_rows: count, quarantine_rows: count, net_value: money };
const TOP = {
  generated: (v) => /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)),
  source: (v) => typeof v === "string" && v.trim() !== "",
  pipeline: (v) => typeof v === "object" && v !== null && !Array.isArray(v),
  ...Object.fromEntries(Object.keys(ROWS).map((k) => [k, (v) => Array.isArray(v) && v.length > 0])),
};

/** Exactly these fields, each valid. An extra field fails too: that's how a supplier name would get in. */
function checkFields(where, value, spec) {
  if (typeof value !== "object" || value === null) return [`${where}: not an object`];
  const errors = [];
  for (const [key, valid] of Object.entries(spec)) {
    if (!(key in value)) errors.push(`${where}: ${key} is missing`);
    else if (!valid(value[key])) errors.push(`${where}: ${key} has a bad value, ${JSON.stringify(value[key])}`);
  }
  for (const key of Object.keys(value)) {
    if (!(key in spec)) errors.push(`${where}: unexpected field "${key}"`);
  }
  return errors;
}

const cents = (v) => Math.round(v * 100);
const sum = (rows, pick) => rows.reduce((total, row) => total + pick(row), 0);
const dollars = (c) => (c / 100).toFixed(2);

/** Returns a list of problems; empty means the data is good. */
export function checkGold(gold) {
  const errors = checkFields("top level", gold, TOP);
  if (errors.length) return errors;
  errors.push(...checkFields("pipeline", gold.pipeline, PIPELINE));
  for (const [table, spec] of Object.entries(ROWS)) {
    gold[table].forEach((row, i) => errors.push(...checkFields(`${table}[${i}]`, row, spec)));
  }
  if (errors.length) return errors; // the sums below need a valid shape

  const same = (what, actual, expected) => {
    if (actual !== expected) errors.push(`${what}: ${actual}, expected ${expected}`);
  };

  // One row per department everywhere, and one per band within a department.
  for (const table of ["net_by_department", "limited_tender", "supplier_concentration"]) {
    same(`${table} departments`, gold[table].map((r) => r.department).sort().join(), [...DEPARTMENTS].sort().join());
  }
  const keys = gold.size_bands.map((r) => `${r.department} ${r.band}`);
  same("size_bands repeated rows", keys.length - new Set(keys).size, 0);
  for (const r of gold.size_bands) same(`${r.department} ${r.band} order`, r.order, BANDS.indexOf(r.band) + 1);
  if (errors.length) return errors;

  // The pipeline totals: nothing dropped, and gold adds up to silver.
  const { pipeline, net_by_department: net } = gold;
  same("silver + quarantine rows", pipeline.silver_rows + pipeline.quarantine_rows, pipeline.bronze_rows);
  same("contracts across departments", sum(net, (r) => r.contracts), pipeline.silver_rows);
  same("net value across departments", dollars(sum(net, (r) => cents(r.net_value))), dollars(cents(pipeline.net_value)));

  // Size bands + what's outside them = the department's total, to the cent.
  for (const d of net) {
    const bands = gold.size_bands.filter((r) => r.department === d.department);
    const outside = OUTSIDE_BANDS[d.department];
    same(`${d.department} contracts in bands`, sum(bands, (r) => r.contracts), d.contracts - outside.contracts);
    same(
      `${d.department} value in bands`,
      dollars(sum(bands, (r) => cents(r.total_value))),
      dollars(cents(d.net_value) - cents(outside.value)),
    );
  }

  // Published percentages match their own counts, to one decimal.
  const near = (what, published, part, whole) => {
    const exact = (100 * part) / whole;
    if (!(Math.abs(published - exact) <= 0.0501)) errors.push(`${what}: ${published}, counts give ${exact.toFixed(2)}`);
  };
  for (const r of gold.limited_tender) {
    same(`${r.department} limited_tender contracts`, r.contracts, net.find((d) => d.department === r.department).contracts);
    near(`${r.department} limited_pct`, r.limited_pct, r.limited_contracts, r.method_published);
    near(`${r.department} published_pct`, r.published_pct, r.method_published, r.contracts);
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = new URL("../src/data/databricks-gold.json", import.meta.url);
  const errors = checkGold(JSON.parse(await readFile(file, "utf8")));
  if (errors.length) {
    console.error(`databricks-gold.json has ${errors.length} problem(s):\n- ${errors.join("\n- ")}`);
    process.exit(1);
  }
  console.log("databricks-gold.json: shape is right and the totals add up.");
}
