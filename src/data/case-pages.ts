// How each case study is laid out, and the findings a skimming reader gets from it. The facts
// behind them stay in projects.ts: a finding only points at the parts of the case study that back
// it up. Every figure here is also in projects.ts.
//
// Three layouts share the header, the findings and the foot, and each project adjusts the one
// that suits it:
// - route:  sections down a dotted route, each with an island. For a story, or an app's screens.
// - system: opens on a chart of the stages. For how something works.
// - ledger: one line per finding, opened to see the working.

/** A part of the case study in projects.ts. from and to pick items, like slice(). */
export type Block =
  | { part: "text"; text: string }
  | { part: "problem" | "idea" | "background" | "howItWorksNote" | "steps" | "results" | "myPart" | "example" | "whatsNext" | "photo" | "screenshot" | "liveApp" }
  | { part: "decisions" | "spotlights" | "learned"; from: number; to: number }
  /** The architecture diagram. Wider than the text around it. */
  | { part: "diagram" };

export interface Finding {
  label: string;
  /** The finding itself, in one sentence. */
  heading: string;
  /** A figure or a word, and what it counts. */
  figure?: { value: string; label: string; tone?: "highlight" };
  /** Route only: one of the project's screenshots, by its title, in place of the island. */
  screen?: string;
  /** Always shown. */
  show: Block[];
  /** Folded under a line that says what's inside. */
  more?: { label: string; blocks: Block[] };
}

interface Shared {
  findings: Finding[];
}

export type CasePage = Shared &
  (
    | { layout: "route"; /** Opens on the project's first photo. */ photo?: boolean }
    | {
        layout: "system";
        /** One short line under each stage, in the order of the steps. */
        stages: string[];
        /** Who acts at each stage. Gives each of them a lane on wide screens. */
        lanes?: string[];
        /** Folded under the chart. */
        more?: Finding["more"];
      }
    | { layout: "ledger" }
  );

const text = (text: string): Block => ({ part: "text", text });

export const casePages: Record<string, CasePage> = {
  // Data moving through stages, then the charts it makes.
  "databricks-pipeline": {
    layout: "system",
    stages: ["4 files, unchanged", "8,579 rows", "8,191 pass, 388 held", "4 tables"],
    more: { label: "The full architecture", blocks: [{ part: "diagram" }, { part: "howItWorksNote" }] },
    findings: [
      {
        label: "Problem",
        heading: "Four departments publish the same kind of data in four different ways.",
        show: [text("The files disagree on column names, on how they write dates and money, and even on text encoding.")],
        more: { label: "Why I built it", blocks: [{ part: "problem" }] },
      },
      {
        label: "Key decision",
        heading: "A row that fails is kept, with the reason.",
        show: [{ part: "decisions", from: 1, to: 2 }],
        more: { label: "Five more decisions", blocks: [{ part: "decisions", from: 0, to: 1 }, { part: "decisions", from: 2, to: 6 }] },
      },
      {
        label: "Result",
        heading: "The reporting tables match the checked data to the cent.",
        show: [{ part: "results" }],
        more: { label: "The dashboard", blocks: [{ part: "screenshot" }] },
      },
      {
        label: "What I learned",
        heading: "A value that looks wrong can mean something.",
        show: [{ part: "learned", from: 0, to: 1 }],
        more: { label: "Three more lessons", blocks: [{ part: "learned", from: 1, to: 4 }] },
      },
    ],
  },

  // It checks ledgers, so the page reads like one and closes on the difference.
  reconciliation: {
    layout: "ledger",
    findings: [
      {
        label: "The app",
        heading: "It's live. Try it on the sample data.",
        figure: { value: "Live", label: "on Cloud Run, Sydney" },
        show: [text("It reads a general ledger, a bank statement and a chart of accounts, then writes an exceptions report."), { part: "liveApp" }],
      },
      {
        label: "Problem",
        heading: "One mistyped date can hide inside thousands of rows.",
        figure: { value: "3", label: "CSV files to check" },
        show: [{ part: "problem" }],
      },
      {
        label: "How it works",
        heading: "Seven rules check the ledger before it meets the bank.",
        figure: { value: "7", label: "ledger rules" },
        show: [{ part: "steps" }],
        more: { label: "The full architecture", blocks: [{ part: "diagram" }] },
      },
      {
        label: "Key decision",
        heading: "Lines are matched on the payment reference first, never on the description.",
        figure: { value: "154", label: "lines matched in the sample" },
        show: [{ part: "decisions", from: 1, to: 2 }],
        more: { label: "Three more decisions", blocks: [{ part: "decisions", from: 0, to: 1 }, { part: "decisions", from: 2, to: 4 }] },
      },
      {
        label: "What I learned",
        heading: "Fix the rule, not the test data.",
        figure: { value: "112", label: "automated tests" },
        show: [{ part: "learned", from: 0, to: 1 }],
        more: { label: "Two more lessons", blocks: [{ part: "learned", from: 1, to: 3 }] },
      },
      {
        label: "Result",
        heading: "Every difference in the sample is explained.",
        figure: { value: "$0.00", label: "unexplained", tone: "highlight" },
        show: [{ part: "results" }],
      },
    ],
  },

  // A story with people in it: the finals, my part and one example.
  "credit-dragon": {
    layout: "route",
    photo: true,
    findings: [
      {
        label: "The idea",
        heading: "The bank already holds the data a credit coach needs.",
        figure: { value: "4", label: "fictional customers, sample data only" },
        show: [{ part: "steps" }],
        more: { label: "The full idea", blocks: [{ part: "problem" }, { part: "howItWorksNote" }] },
      },
      {
        label: "My part",
        heading: "I designed the architecture, the Equifax integration and the Fair Price Check.",
        figure: { value: "Design", label: "my part in a team project" },
        show: [{ part: "myPart" }],
      },
      {
        label: "Up close",
        heading: "A dearer phone bill becomes a card paid off sooner.",
        figure: { value: "$42", label: "a month freed, demo example" },
        show: [{ part: "example" }],
        more: { label: "Open Doors", blocks: [{ part: "spotlights", from: 1, to: 2 }] },
      },
      {
        label: "Key decision",
        heading: "The customer approves every action.",
        figure: { value: "252", label: "checks in the automated audit" },
        show: [{ part: "decisions", from: 4, to: 5 }],
        more: { label: "Five more decisions", blocks: [{ part: "decisions", from: 0, to: 4 }, { part: "decisions", from: 5, to: 6 }] },
      },
      {
        label: "Result",
        heading: "We were finalists, and I learned to start with the data a company already has.",
        figure: { value: "Finalist", label: "Westpac Innovation & Coding 2026", tone: "highlight" },
        show: [{ part: "learned", from: 0, to: 1 }],
        more: { label: "The figures", blocks: [{ part: "results" }] },
      },
    ],
  },

  // Who acts at each stage is the point of the design, so each party gets a lane.
  "anz-escrow": {
    layout: "system",
    stages: ["Conveyancer", "Buyer and seller", "Bank", "Conveyancer", "Bank"],
    lanes: ["Buyer and seller", "Conveyancer", "Bank"],
    findings: [
      {
        label: "Problem",
        heading: "Whoever controls the inbox can change where the money goes.",
        show: [{ part: "problem" }, { part: "idea" }],
        more: { label: "The challenge behind it", blocks: [{ part: "background" }] },
      },
      {
        label: "Key principle",
        heading: "Each party holds only what it needs.",
        show: [{ part: "decisions", from: 0, to: 1 }],
        more: { label: "Three more principles", blocks: [{ part: "decisions", from: 1, to: 4 }] },
      },
      {
        label: "Trade-offs",
        heading: "Buyers and sellers have more to do up front.",
        show: [{ part: "spotlights", from: 0, to: 2 }],
      },
      {
        label: "Status",
        heading: "It's a concept, still being refined. Nothing is built yet.",
        show: [{ part: "whatsNext" }],
        more: { label: "What I learned", blocks: [{ part: "learned", from: 0, to: 1 }] },
      },
    ],
  },

  // The app has its own screens, so they stand where the islands would.
  "decarlos-kitchen": {
    layout: "route",
    findings: [
      {
        label: "What it is",
        screen: "Today",
        heading: "One app for buying, storing and cooking, designed as a loop.",
        show: [text("The idea: groceries come in, stock goes down as recipes are cooked, and whatever runs low goes on the next list.")],
        more: { label: "In my own words", blocks: [{ part: "problem" }] },
      },
      {
        label: "Stock",
        screen: "Stock",
        heading: "Every change to the stock is written down.",
        show: [{ part: "decisions", from: 3, to: 4 }],
        more: { label: "How it stays exact", blocks: [{ part: "decisions", from: 4, to: 6 }] },
      },
      {
        label: "Shop",
        screen: "Shop",
        heading: "The shopping list already runs on real data.",
        show: [text("The cookbook and receipt scanning are still being built.")],
        more: { label: "The design", blocks: [{ part: "spotlights", from: 0, to: 2 }] },
      },
      {
        label: "How it ships",
        heading: "If the database change fails, the new code never goes out.",
        figure: { value: "14", label: "migrations, applied on every deploy" },
        show: [{ part: "steps" }],
        more: { label: "How it's built", blocks: [{ part: "howItWorksNote" }] },
      },
      {
        label: "Security",
        heading: "Two locks stand between the internet and the data.",
        figure: { value: "2", label: "locks on the API" },
        show: [{ part: "decisions", from: 2, to: 3 }],
        more: { label: "Two more decisions", blocks: [{ part: "decisions", from: 0, to: 2 }] },
      },
      {
        label: "Where it's at",
        heading: "Stock and the shopping list work. The rest is on the way.",
        figure: { value: "51", label: "automated tests", tone: "highlight" },
        show: [text("The other screens are built from the design and still show sample data."), { part: "whatsNext" }],
        more: { label: "The figures", blocks: [{ part: "results" }] },
      },
    ],
  },
};
