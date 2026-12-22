// Breaks a copy of the data on purpose, to show the check catches it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { checkGold } from "./check-gold-data.mjs";

const text = await readFile(new URL("../src/data/databricks-gold.json", import.meta.url), "utf8");
const problems = (change) => {
  const gold = JSON.parse(text);
  change(gold);
  return checkGold(gold).join("\n");
};

test("the committed data passes", () => assert.deepEqual(checkGold(JSON.parse(text)), []));

const broken = {
  "a missing field": [(g) => delete g.size_bands[0].contracts, /size_bands\[0\]: contracts is missing/],
  "a number sent as text": [(g) => (g.net_by_department[0].net_value = "1"), /net_value has a bad value/],
  "an extra field, such as a supplier name": [
    (g) => (g.supplier_concentration[0].supplier = "x"),
    /unexpected field "supplier"/,
  ],
  "a department missing from a table": [(g) => g.limited_tender.pop(), /limited_tender departments/],
  "a band in the wrong order": [(g) => (g.size_bands[0].order = 2), /Energy Under \$10k order/],
  "a band one cent out, with credits": [(g) => (g.size_bands[0].total_value += 0.01), /Energy value in bands/],
  "a band one cent out, without credits": [(g) => (g.size_bands[8].total_value += 0.01), /Housing value in bands/],
  "a band one contract out": [(g) => (g.size_bands[8].contracts += 1), /Housing contracts in bands/],
  "a dropped band": [(g) => g.size_bands.pop(), /Police value in bands/],
  "rows lost between bronze and silver": [(g) => (g.pipeline.quarantine_rows -= 1), /silver \+ quarantine/],
  "a net total that doesn't add up": [(g) => (g.pipeline.net_value += 1), /net value across departments/],
  "a share that doesn't match its counts": [(g) => (g.limited_tender[0].limited_pct = 49.3), /Housing limited_pct/],
};
for (const [name, [change, expected]] of Object.entries(broken)) {
  test(`catches ${name}`, () => assert.match(problems(change), expected));
}
