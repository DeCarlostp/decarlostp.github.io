// One entry per project. Every figure comes from the project's own repo
// (test runs, row counts, reconciliation totals). Unknowns stay [PLACEHOLDERS].

export interface Figure {
  value: string;
  label: string;
  tone?: "pass";
}

export interface ProjectLinks {
  /** Case-study page on this site. Absent until the page exists. */
  caseStudy?: string;
  live?: string;
  code?: string;
}

export type TileVisual =
  | { kind: "recon"; lines: { label: string; value: string }[]; result: { label: string; value: string } }
  | { kind: "medallion"; layers: { label: string; value: string; color: "bronze" | "silver" | "gold"; width: number }[] }
  | { kind: "flow"; stages: number }
  | { kind: "none" };

export interface CaseStudy {
  kicker: string;
  intro: string;
  role: string;
  runsOn: string;
  video: {
    /** Path under public/, e.g. "/video/reconciliation.mp4". Leave undefined to show the placeholder. */
    src?: string;
    poster?: string;
    captions?: string;
    placeholder: string;
  };
  problem: string;
  steps: { label: string; text: string; tone?: "pass" }[];
  howItWorksNote: string;
  decisions: { title: string; text: string }[];
  results: Figure[];
  learned: string[];
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  /** Small label above the tile title. */
  eyebrow: string;
  category: string;
  stack: string[];
  status: string;
  /** Shown in green on the tile when true. */
  live?: boolean;
  team?: boolean;
  links: ProjectLinks;
  /** Note at the bottom of a tile, e.g. "Case study coming soon". */
  tileNote?: string;
  /** Columns the tile spans on the 12-column home grid (wide screens). */
  span: 3 | 4 | 5 | 7;
  tileText?: string;
  visual: TileVisual;
  figures: Figure[];
  caseStudy?: CaseStudy;
}

// `uv run pytest` on data-quality-recon main collects 112 tests.
const reconFigures: Figure[] = [
  { value: "112", label: "automated tests" },
  { value: "154", label: "lines matched in the sample, 10 explained" },
  { value: "$0.00", label: "unexplained difference", tone: "pass" },
];

export const projects: Project[] = [
  {
    slug: "reconciliation",
    title: "Bank reconciliation that closes to the cent",
    summary:
      "A tool that checks a general ledger against the bank before anyone reports from it, and explains every dollar of difference in plain English.",
    eyebrow: "Data quality · Python · DuckDB · Cloud Run",
    category: "Data quality",
    stack: ["Python", "pandas", "DuckDB", "Streamlit"],
    status: "Live",
    live: true,
    links: {
      caseStudy: "/work/reconciliation",
      live: "https://data-quality-recon-acd3agxipa-ts.a.run.app",
      code: "https://github.com/DeCarlostp/data-quality-recon",
    },
    span: 7,
    visual: {
      kind: "recon",
      // From `dq-recon data/sample` on the synthetic sample data.
      lines: [
        { label: "Opening balance", value: "$2,500,000.00" },
        { label: "Ledger movements", value: "−$71,515.70" },
        { label: "Items explained", value: "+$25,427.15" },
      ],
      result: { label: "Unexplained difference", value: "$0.00" },
    },
    figures: reconFigures,
    caseStudy: {
      kicker: "Case study · Data quality",
      intro:
        "A tool that checks a general ledger against the bank before anyone reports from it, and explains every dollar of difference in plain English.",
      role: "Solo: design, review, decisions",
      runsOn: "Google Cloud Run, Sydney",
      video: {
        placeholder: "Walkthrough · [VIDEO OF YOU EXPLAINING THE SOLUTION, ABOUT 2 MIN]",
      },
      problem:
        "Finance teams report from ledgers that don't always match the bank. Descriptions never line up, payments clear days later, and one mistyped date or duplicate can hide inside thousands of rows. The question isn't whether there are differences. It's whether every one is explained.",
      steps: [
        { label: "Load", text: "Ledger, bank, chart of accounts" },
        { label: "Validate", text: "Seven rules, each tested" },
        { label: "Reconcile", text: "Reference first, then amount ±3 business days" },
        { label: "Report", text: "Excel exceptions, $0.00 unexplained", tone: "pass" },
      ],
      howItWorksNote:
        "Every change ships through a pull request, tests on Linux, and a keyless deploy to Cloud Run. [FULL ARCHITECTURE DIAGRAM FROM THE PROJECT PAGE GOES HERE]",
      decisions: [
        {
          title: "Money is exact decimal",
          text: "DECIMAL(18, 2), never floating point, so cents add up and the statement closes to $0.00.",
        },
        {
          title: "Matched like real bank data",
          text: "Payment reference first, amount and business days second. Descriptions never decide a match.",
        },
        {
          title: "Uploads are untrusted",
          text: "Text that could run as an Excel formula is written as plain text, so the report can't attack whoever opens it.",
        },
        {
          title: "No stored keys",
          text: "GitHub signs in to Google Cloud with short-lived federated identity, and the app runs with no permissions.",
        },
      ],
      results: reconFigures,
      learned: [
        "Fix the rule, not the test data: sample dates had been moved to hide a Thursday payment that posts on Monday, which the first matching window missed.",
        "Test where you deploy: Linux CI caught a date bug my Mac didn't show.",
        "Let CI block the merge: a line one character too long failed the lint check, and the protected main branch refused the PR until it was fixed.",
      ],
    },
  },
  {
    slug: "databricks-pipeline",
    title: "Four departments, one clean table",
    summary:
      "Queensland Government contract data from four departments, loaded as published, conformed to one checked schema, then shaped for reporting.",
    eyebrow: "Data engineering · Databricks · PySpark",
    category: "Data engineering",
    stack: ["Databricks", "PySpark"],
    status: "In progress",
    links: {},
    tileNote: "Case study coming soon",
    span: 5,
    visual: {
      kind: "medallion",
      layers: [
        { label: "Bronze · as published", value: "8,579 rows", color: "bronze", width: 100 },
        { label: "Silver · one schema, checked", value: "9 rules", color: "silver", width: 86 },
        { label: "Gold · ready to report", value: "in progress", color: "gold", width: 40 },
      ],
    },
    figures: [
      { value: "8,579", label: "Queensland Government contract rows loaded" },
      { value: "9", label: "quality rules in silver" },
    ],
  },
  {
    slug: "settlement-security",
    title: "Stopping payment redirection in property settlements",
    summary:
      "Five-stage zero-trust flow: signed tokens, payee confirmation, biometric checks, audit log. Concept prototype, not affiliated with ANZ.",
    eyebrow: "Security architecture · ANZ hackathon",
    category: "Security architecture",
    stack: [],
    status: "Concept prototype",
    links: {},
    tileNote: "Case study coming soon",
    span: 5,
    tileText:
      "Five-stage zero-trust flow: signed tokens, payee confirmation, biometric checks, audit log. Concept prototype, not affiliated with ANZ.",
    visual: { kind: "flow", stages: 5 },
    figures: [],
  },
  {
    slug: "credit-score",
    title: "AI-assisted credit score improvement",
    summary: "My role: infrastructure and architecture design, plus [FEATURES YOU BUILT].",
    eyebrow: "Team project · Westpac hackathon",
    category: "Team project",
    stack: [],
    status: "Team project",
    team: true,
    links: { code: "https://github.com/Saushhy/westpack-hackathon" },
    tileNote: "Team repo on GitHub",
    span: 4,
    tileText: "My role: infrastructure and architecture design, plus [FEATURES YOU BUILT].",
    visual: { kind: "none" },
    figures: [],
  },
  {
    slug: "decarlos-kitchen",
    title: "deCarlos Kitchen",
    summary: "Meal planning, stock and receipts. Cloudflare Workers, D1, auto-deploy.",
    eyebrow: "Personal app",
    category: "Personal app",
    stack: ["Cloudflare Workers", "D1"],
    status: "Private app",
    links: {},
    span: 3,
    tileText: "Meal planning, stock and receipts. Cloudflare Workers, D1, auto-deploy.",
    visual: { kind: "none" },
    figures: [],
  },
];

/** The row of figures on the home page. */
export const highlights: Figure[] = [
  { value: "112", label: "automated tests on the reconciliation tool" },
  { value: "8,579", label: "Queensland Government contract rows loaded" },
  { value: "0", label: "stored cloud keys: deploys use federated identity" },
  { value: "$0", label: "idle hosting cost, by design" },
];

export function getProject(slug: string): Project {
  const project = projects.find((p) => p.slug === slug);
  if (!project) throw new Error(`No project with slug "${slug}"`);
  return project;
}

/** The project after this one, wrapping round to the first. */
export function nextProject(slug: string): Project {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
}
