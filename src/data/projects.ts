// One entry per project. Every figure comes from the project's own repo
// (test runs, row counts, reconciliation totals). Never invent an
// unknown: leave it out, or show a "Coming soon" card (ComingSoonCard).

import { gold, number, shortMoney } from "./databricks-gold";

export interface Figure {
  value: string;
  label: string;
  /** Shown in the accent colour. At most one per section, here and in steps and diagrams. */
  tone?: "highlight";
}

export interface ProjectLinks {
  /** Case-study page on this site. Absent until the page exists. */
  caseStudy?: string;
  live?: string;
  code?: string;
}

export interface Spotlight {
  title: string;
  text: string;
  /** A worked example shown in mono, like the reconciliation box. */
  example?: { lines: { label: string; value: string }[]; result: { label: string; value: string } };
}

export interface Photo {
  /** File name inside src/assets/<project slug>/. Strip its metadata first (npm run strip-photo-metadata). */
  file: string;
  alt: string;
  /** Optional line shown under the photo. */
  caption?: string;
}

/** One screenshot slot: the image, or its placeholder until `file` is set. */
export interface ScreenshotItem {
  /** File name inside src/assets/<project slug>/. Leave undefined to show the placeholder. */
  file?: string;
  /** Required once there's a file. */
  alt?: string;
  /** Line under the image. Optional while the "Coming soon" card shows. */
  caption?: string;
  /** "Coming soon" card shown until there's a file. */
  placeholder: ComingSoonCard;
  /** Shape of the placeholder box. "phone" is a portrait phone screen. Defaults to "video" (16:9). */
  shape?: "video" | "phone";
}

export interface Screenshot extends ScreenshotItem {
  heading: string;
}

/** A finished-looking card for something that isn't ready, never bracket text. */
export interface ComingSoonCard {
  title: string;
  text: string;
}

export interface Step {
  label: string;
  text: string;
  /** A sentence or two of explanation. If any step has one, the steps stack in one column. */
  detail?: string;
  tone?: "highlight";
}

export interface DiagramNode {
  label: string;
  text?: string;
}

export interface DiagramStage {
  label: string;
  /** One paragraph each. */
  text: string[];
  points?: string[];
  /** What comes out, in boxes at the foot of the stage. */
  results: (DiagramNode & { tone?: "highlight" })[];
  /** True if the diagram's schedule runs this stage. */
  scheduled?: boolean;
}

/** Drawn by ArchitectureDiagram.astro. Its text is checked against the project's repo. */
export interface ArchitectureDiagram {
  /** Name for screen readers. */
  title: string;
  caption: string;
  /** What runs the stages, across the top. */
  schedule?: { label: string; text: string };
  /** Left to right, or top to bottom on small screens. */
  stages: DiagramStage[];
  /** What sits under every stage. */
  foundation?: { label: string; items: DiagramNode[] };
  /** How a code change ships. */
  delivery: { label: string; nodes: DiagramNode[] };
}

export interface CaseStudy {
  kicker: string;
  /**
   * The image shared links show, drawn with the project's title (src/lib/social-image.ts).
   * `name` is the project's short name. `line` repeats facts already on the page and fits
   * on one line, up to about 70 characters. `caption` is its key fact, shown after the
   * name under the card in "More projects" on phones, so keep it under 40 characters.
   */
  preview: { name: string; line: string; caption: string };
  intro: string;
  /** Shown under the intro, e.g. who the project isn't affiliated with. */
  disclaimer?: string;
  role: string;
  runsOn: string;
  /** Label for the runsOn fact. Defaults to "Runs on". */
  runsOnLabel?: string;
  /** Shown under "Links" when the project has no live or code link. */
  linksNote?: string;
  video: {
    /** Path under public/, e.g. "/video/reconciliation.mp4". Leave undefined to show the placeholder. */
    src?: string;
    poster?: string;
    captions?: string;
    /** "Coming soon" card shown until there's a video. */
    placeholder: ComingSoonCard;
  };
  /** Where the project came from, shown before the problem. */
  background?: { heading: string; text: string[] };
  problem: string;
  /** Heading for the problem section. Defaults to "The problem". */
  problemLabel?: string;
  /** The approach in a few sentences, shown before the steps. */
  idea?: string;
  /** For team projects: exactly what I did, and a note on who did the rest. */
  myPart?: { items: string[]; note: string };
  /** Features shown up close, with a worked example where there is one. */
  spotlights?: Spotlight[];
  /** Heading for the spotlights section. Defaults to "Up close". */
  spotlightsLabel?: string;
  /** "From the finals" and similar. The section is hidden until a listed file exists. */
  photos?: { heading: string; items: Photo[] };
  /** One screenshot of the finished thing, or its placeholder. */
  screenshot?: Screenshot;
  /** Several screenshots side by side, e.g. phone screens. Each shows its placeholder until it has a file. */
  screenshots?: { heading: string; items: ScreenshotItem[] };
  /** Planned work, not built yet. Shown as a clearly marked list. */
  whatsNext?: string[];
  /** Line above the list. Defaults to "Planned, not built yet." */
  whatsNextNote?: string;
  /** Heading for the steps. Defaults to "How it works". */
  howItWorksLabel?: string;
  steps: Step[];
  howItWorksNote?: string;
  /** The architecture diagram, with the steps as a list under it, or a "Coming soon" card. */
  diagram?: ArchitectureDiagram | ComingSoonCard;
  decisions: { title: string; text: string }[];
  /** Heading for the decisions section. Defaults to "Decisions". */
  decisionsLabel?: string;
  /** Leave out when there's nothing built to measure; the section is then hidden. */
  results?: Figure[];
  /** The owner's own words, or a "Coming soon" card until they're written. */
  learned: string[] | ComingSoonCard;
}

/** What the project is, shown as a shape as well as a colour. */
export type Mark = "built" | "team" | "concept";

/** The project on the chart, in the list and in the home page's route. */
export interface ChartEntry {
  /** Short name on the island. */
  name: string;
  /** One line under the name. */
  result: string;
  mark: Mark;
  /** Shown beside the mark. Never say more than the case study does. */
  status: string;
  text: string;
  facts: [Figure, Figure, Figure];
  tech: string;
  /** Who the project isn't affiliated with, for example. */
  note?: string;
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  category: string;
  stack: string[];
  status: string;
  links: ProjectLinks;
  chart: ChartEntry;
  figures: Figure[];
  /**
   * The project's own accent, a #rrggbb colour, for its page and preview image. Leave out
   * for the site's gold. It must pass 4.5:1 as text and under a button's label (npm test).
   */
  accent?: `#${string}`;
  caseStudy?: CaseStudy;
}

// `uv run pytest` on data-quality-recon main collects 112 tests.
const reconFigures: Figure[] = [
  { value: "112", label: "automated tests" },
  { value: "154", label: "lines matched in the sample, 10 explained" },
  { value: "$0.00", label: "unexplained difference", tone: "highlight" },
  { value: "40", label: "data quality problems found in the sample" },
  { value: "0", label: "stored cloud keys: deploys use federated identity" },
  { value: "$0", label: "idle cost: the app scales to zero" },
];

const goldFigures: Figure[] = [
  { value: number(gold.pipeline.bronze_rows), label: "contract rows loaded from four departments" },
  { value: number(gold.pipeline.silver_rows), label: "contracts that passed the checks" },
  { value: number(gold.pipeline.quarantine_rows), label: "rows in quarantine, each with a reason" },
  { value: shortMoney(gold.pipeline.net_value), label: "net contract value across the four departments" },
  { value: "4", label: "reporting tables in gold, with no supplier names" },
  { value: "$0.00", label: "difference between silver and gold", tone: "highlight" },
];

export const projects: Project[] = [
  {
    slug: "reconciliation",
    title: "Bank reconciliation that closes to the cent",
    summary:
      "A tool that checks a general ledger against the bank before anyone reports from it, and explains every dollar of difference in plain English.",
    category: "Data quality",
    stack: ["Python", "pandas", "DuckDB", "Streamlit"],
    status: "Live",
    links: {
      caseStudy: "/work/reconciliation",
      live: "https://data-quality-recon-acd3agxipa-ts.a.run.app",
      code: "https://github.com/DeCarlostp/data-quality-recon",
    },
    chart: {
      name: "Bank reconciliation tool",
      result: "Ledger against bank, $0.00 unexplained",
      mark: "built",
      status: "Built and running",
      text: "Checks a messy ledger and bank file against plain-English rules, reconciles them in SQL, and writes an exceptions report anyone in finance can act on.",
      facts: [
        { value: "$0.00", label: "unexplained in the sample" },
        { value: "112", label: "automated tests" },
        { value: "Live", label: "demo on Cloud Run" },
      ],
      tech: "Python · DuckDB · Streamlit · Cloud Run",
    },
    figures: reconFigures,
    caseStudy: {
      kicker: "Case study · Data quality",
      preview: {
        name: "Bank reconciliation",
        line: "112 automated tests · $0.00 unexplained in the sample data",
        caption: "$0.00 unexplained in the sample data",
      },
      intro:
        "A tool that checks a general ledger against the bank before anyone reports from it, and explains every dollar of difference in plain English.",
      role: "Solo: design, review, decisions",
      runsOn: "Google Cloud Run, Sydney",
      video: {
        placeholder: { title: "Walkthrough video", text: "Me explaining the solution." },
      },
      problem:
        "Finance teams report from ledgers that don't always match the bank. Descriptions never line up, payments clear days later, and one mistyped date or duplicate can hide inside thousands of rows. The question isn't whether there are differences. It's whether every one is explained.",
      steps: [
        { label: "Load", text: "pandas reads the ledger, bank statement and chart of accounts from CSV." },
        { label: "Validate", text: "Seven rules check the ledger, and each problem row gets a reason in plain English." },
        { label: "Reconcile", text: "SQL in DuckDB pairs ledger and bank lines, then checks that the totals close." },
        { label: "Report", text: "The results come out as an Excel workbook, a summary in the app and a command-line printout." },
      ],
      diagram: {
        title: "Architecture of the reconciliation tool",
        caption: "From three CSV files to an exceptions report, and how a code change reaches Cloud Run. The $0.00 is the result on the sample data.",
        stages: [
          {
            label: "Load",
            text: ["CSV files, uploaded or from a synthetic sample with seeded errors."],
            points: ["General ledger", "Bank statement", "Chart of accounts"],
            results: [{ label: "pandas loader" }],
          },
          {
            label: "Validate",
            text: ["7 rules:"],
            points: [
              "Required fields",
              "Duplicate ID",
              "Unknown account",
              "Unbalanced journal",
              "Date outside period",
              "Zero or negative amount",
              "Invalid cost centre",
            ],
            results: [{ label: "Exception rows" }],
          },
          {
            label: "Reconcile",
            text: ["DuckDB SQL. Match by payment reference first, then the same amount within 3 business days."],
            points: ["Matched", "Ledger only", "Bank only", "Mismatch"],
            results: [{ label: "Totals check", text: "$0.00 unexplained", tone: "highlight" }],
          },
          {
            label: "Report",
            text: ["The same results, three ways."],
            results: [{ label: "Excel exceptions workbook" }, { label: "In-app summary" }, { label: "CLI" }],
          },
        ],
        delivery: {
          label: "How a change ships",
          nodes: [
            { label: "Claude Code" },
            { label: "Pull request" },
            { label: "GitHub Actions", text: "ruff + pytest" },
            { label: "Workload Identity Federation", text: "No stored keys" },
            { label: "Artifact Registry" },
            { label: "Cloud Run, Sydney", text: "Max 1 instance, scales to zero. Preview URL per PR" },
          ],
        },
      },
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
    category: "Data engineering",
    stack: ["Databricks", "PySpark", "Delta", "Unity Catalog", "Databricks SQL"],
    status: "Pipeline and dashboard done, job scheduled weekly",
    links: {
      caseStudy: "/work/databricks-pipeline",
      code: "https://github.com/DeCarlostp/databricks-finance-pipeline",
    },
    chart: {
      name: "Databricks finance pipeline",
      result: "Four departments, one clean table",
      mark: "built",
      status: "Built and running",
      text: "Queensland Government contract data, published in four different layouts, turned into checked reporting tables. Every rejected row is kept with a reason.",
      facts: [
        { value: number(gold.pipeline.bronze_rows), label: "rows loaded" },
        { value: "$0.00", label: "gold against silver" },
        { value: "Weekly", label: "scheduled job" },
      ],
      tech: "Databricks · PySpark · Unity Catalog",
    },
    figures: goldFigures,
    // Facts from the repo's README, DECISIONS, DASHBOARD and PROGRESS (PR #4 branch).
    caseStudy: {
      kicker: "Case study · Data engineering",
      preview: {
        name: "Databricks pipeline",
        line: `${number(gold.pipeline.bronze_rows)} contract records · reconciles to the cent`,
        caption: `${number(gold.pipeline.bronze_rows)} records, reconciles to the cent`,
      },
      intro:
        "Four Queensland Government departments publish the contracts they award, each in its own CSV layout. This pipeline loads the files as published, checks every row against one schema, and builds reporting tables that match the checked data to the cent.",
      role: "Solo: design, review, decisions",
      runsOn: "Databricks Free Edition, serverless, $0 when idle",
      video: {
        placeholder: { title: "Walkthrough video", text: "Me explaining the pipeline." },
      },
      problem:
        "I modelled this project on Option A of Queensland Treasury Corporation's (QTC) Data & Analytics internship: collect, transform and organise financial data, check its quality, build datasets people can reuse for reporting, and document it on a cloud platform. Mine is portfolio scale, with four files and 8,579 rows of real open data. The files disagree on column names, on how they write dates and money, and even on text encoding. It isn't affiliated with QTC or the Queensland Government.",
      steps: [
        { label: "Land", text: "The four CSVs are uploaded unchanged, and SOURCES.md records where each one came from." },
        { label: "Bronze", text: "Each layout gets its own table, with every value kept as text." },
        { label: "Silver", text: "Rows move to one typed schema, and nine rules decide which are flagged or quarantined." },
        { label: "Gold", text: "Four reporting tables are built from silver and checked against it to the cent." },
      ],
      howItWorksNote:
        "Runs every Sunday as a scheduled Databricks job. The transformations are plain Python functions and the notebooks only call them, so the code that runs in Databricks is the code the tests run on local Spark.",
      diagram: {
        title: "Architecture of the Databricks pipeline",
        caption: "From the published CSVs to the dashboard, and how a code change reaches the weekly run.",
        schedule: {
          label: "Databricks job “finpipe weekly”",
          text: "Runs every stage in order, Sundays 16:00 Brisbane",
        },
        stages: [
          {
            label: "Land",
            text: [
              "Contract disclosure CSVs from 4 Queensland Government departments, in 4 layouts.",
              "Uploaded unchanged. Every file is recorded in SOURCES.md.",
            ],
            results: [{ label: "Unity Catalog volume" }],
          },
          {
            label: "Bronze",
            scheduled: true,
            text: ["One table per layout, append only.", "Every value kept as text, plus _source_file and _loaded_at."],
            results: [{ label: "8,579 rows" }],
          },
          {
            label: "Silver",
            scheduled: true,
            text: [
              "One schema: AUD as DECIMAL(18,2), dates, no duplicates.",
              // 9 rules in src/finpipe/rules.py: 6 errors, 3 warnings.
              "9 quality rules: 6 send a row to quarantine, 3 only add a warning.",
              "8,579 = 8,191 + 388",
            ],
            results: [
              { label: "Pass: 8,191 rows", text: "Silver tables", tone: "highlight" },
              { label: "Fail: 388 rows", text: "Quarantine, with rule + reason" },
            ],
          },
          {
            label: "Gold",
            scheduled: true,
            text: ["4 tables:"],
            points: [
              "Spend by department and year",
              "By category and size band",
              "Procurement method mix",
              "Supplier concentration",
            ],
            results: [{ label: "SQL dashboard", text: "Gold reconciles to the cent" }],
          },
        ],
        foundation: {
          label: "Unity Catalog governs every layer",
          items: [
            { label: "One catalog", text: "All the tables and the landing volume" },
            // The repo says the grants aren't run: Free Edition has one user and no groups.
            { label: "Engineer and analyst roles", text: "Designed in sql/grants.sql, not applied on Free Edition" },
            { label: "Lineage", text: "From bronze to gold" },
            { label: "Column mask", text: "On the supplier ABN" },
          ],
        },
        delivery: {
          label: "How a change ships",
          nodes: [
            { label: "Claude Code" },
            { label: "Pull request", text: "main is protected" },
            { label: "GitHub Actions", text: "Tests" },
            { label: "main branch" },
            { label: "Next weekly run", text: "Reads the code straight from GitHub" },
          ],
        },
      },
      decisions: [
        {
          title: "Bronze keeps everything as text",
          text: "Guessing types can lose a leading zero. Each department keeps its own table and columns, so silver can be fixed and rebuilt without going back to the CSV.",
        },
        {
          title: "Failed rows go to quarantine",
          text: "Nobody can see a dropped row. A row that breaks a rule is kept with the rule's name, a plain-English reason and the original row.",
        },
        {
          title: "Unclear formats are refused",
          text: "A two-digit year or a month-first date goes to quarantine. A wrong guess would look exactly like good data.",
        },
        {
          title: "Shares use gross value",
          text: "In one test year, credits nearly cancelled the contracts and a share of net value came out at 5087%. Money is exact decimal, never floating point.",
        },
        {
          title: "No supplier names in gold",
          text: "Some suppliers are sole traders, so spend by supplier would be spend by person. Gold counts suppliers and never names them, and a test checks that.",
        },
        {
          title: "Compare departments, not years",
          text: "Each file covers a different period. A line over years would show when files were published and look like a trend.",
        },
      ],
      results: goldFigures,
      screenshot: {
        heading: "The dashboard",
        placeholder: { title: "Dashboard screenshot", text: "The four charts in Databricks SQL." },
        file: "full_dashboard.png",
        alt: "The Databricks dashboard for Queensland Government contract disclosures. A title line reads 8,579 rows from 4 departments, 8,191 reported, 388 quarantined with a reason. Counters show net contract value $2.44B, 8,191 contracts reported and 4 departments. Below are four bar charts: net contract value by department, with Housing at $1.94B; each department's value by contract size, with $10M+ contracts making up 56.81% of Housing's; limited tender share where a method is published, from 43.9% for Housing to 10.5% for Energy; and the share of value going to each department's top 10 suppliers, from 68.6% for Energy to 27.8% for Environment.",
        caption: "The Databricks SQL dashboard. It's private to my workspace, so the charts above redraw its four charts from an export of the gold tables.",
      },
      learned: [
        "A value that looks wrong can mean something. I first sent 84 contracts worth $0 to quarantine as typos. In 83 of them the description says it's a standing offer, where the money is spent later through separate orders. They now stay in, with a flag.",
        "Check how much data a share covers before reporting it. The limited tender share looked like a finding until I saw that 94.7% of the raw rows don't say how the contract was procured.",
        "Matching totals don't prove every row went to one place, because one row lost and another written twice still add up. The tests compare a fingerprint of each row.",
        "A CSV isn't always a plain table. The Police file has nine records of title and legend above its header, and the Energy file uses a different encoding from the other three.",
      ],
    },
  },
  {
    slug: "anz-escrow",
    title: "A settlement flow designed to stop payment redirection",
    summary:
      "A concept design for property settlements that takes bank details off email. The bank verifies them, and the conveyancer never holds the raw data.",
    category: "Security architecture",
    // Nothing is built, so there's no stack: the page shows the status instead.
    stack: [],
    status: "Concept design, in progress",
    links: { caseStudy: "/work/anz-escrow" },
    chart: {
      name: "Secure settlement",
      result: "Designed to stop payment redirection",
      mark: "concept",
      status: "Concept, not built",
      text: "A way to settle a property sale without bank details in email. The buyer and seller enter their own on a page the bank hosts, and the bank verifies them before it pays.",
      facts: [
        { value: "5", label: "stages, start to pay" },
        { value: "Passkeys", label: "for consent" },
        { value: "0", label: "bank details by email" },
      ],
      tech: "Security architecture · Hackathon scenario",
      note: "Not affiliated with or endorsed by ANZ.",
    },
    figures: [],
    // Facts from the owner's brief (WEB-10). It's a proposed design: never describe it
    // as built, say "designed to stop", and don't name internal ANZ products.
    caseStudy: {
      kicker: "Case study · Security architecture",
      preview: {
        name: "ANZ escrow",
        line: "Concept design · Not affiliated with or endorsed by ANZ",
        caption: "Concept design, not affiliated with ANZ",
      },
      intro:
        "A proposed way to settle a property sale without sending bank details by email. It's designed to stop payment redirection, where someone who gets into an inbox changes where the money goes.",
      disclaimer: "A concept I designed for a hackathon scenario. Not affiliated with or endorsed by ANZ.",
      role: "Solo: the whole design",
      runsOnLabel: "Made for",
      runsOn: "ANZ Cyber Crime Challenge 2026",
      linksNote: "None, it's a concept design",
      video: {
        placeholder: { title: "Demo video", text: "A walkthrough of the settlement flow." },
      },
      background: {
        heading: "The challenge",
        text: [
          "The ANZ Cyber Crime Challenge 2026 was run by ANZ and Griffith University on 19 and 20 October 2026. Teams investigated a simulated fraud and money-laundering case in six phases: payment compromise, money mules, identity, property and beneficial ownership, crypto layering, and intelligence fusion.",
          "I was in a team of four, and we didn't make the final six. I went to day 2 at ANZ headquarters anyway and completed the individual Wiz Capture the Flag. I designed this solution on my own overnight, then sent it to ANZ with a recorded demo.",
        ],
      },
      problem:
        "In the scenario, an attacker hid a mailbox rule in a conveyancer's email and redirected a property settlement of $587,420. Settlement details travel by email, so whoever controls the inbox can change where the money goes.",
      idea: "Take the bank details off email entirely. The conveyancer still runs the settlement but never holds the raw details, and the bank verifies them before the conveyancer approves anything.",
      howItWorksLabel: "How it would work",
      steps: [
        {
          label: "1 · Start",
          text: "The conveyancer starts a settlement in the bank's platform",
          detail: "The platform sends the buyer and seller a signed link by SMS, not email. Each link has a single purpose.",
        },
        {
          label: "2 · Enter",
          text: "The buyer and seller enter their own account details",
          detail:
            "They do it on a page hosted by the bank. They verify their identity through a biometric vendor (ConnectID, for example) and give consent with a passkey (FIDO2).",
        },
        {
          label: "3 · Verify",
          text: "The bank checks the account details",
          detail:
            "Confirmation of Payee (AP+) checks the account name. Corporate sellers also go through a business verification service, such as Eftsure. The conveyancer only sees \"Verified\" and masked numbers.",
        },
        {
          label: "4 · Approve",
          text: "The conveyancer approves the verified details",
          detail: "They approve with a one-time code and attach the due-diligence checklist.",
        },
        {
          label: "5 · Pay",
          text: "The bank checks the approval, then pays",
          detail:
            "It verifies that the approval came from that conveyancer and pays through the New Payments Platform. A write-once audit record keeps who approved what.",
        },
      ],
      diagram: { title: "Architecture diagram", text: "The design is still being refined." },
      decisionsLabel: "Design principles",
      decisions: [
        {
          title: "Each party holds only what it needs",
          text: "The conveyancer needs to know the details are verified. They don't need the account numbers, so they see masked ones.",
        },
        {
          title: "No bank details by email",
          text: "The buyer and seller give their details straight to the bank, so there are none in the conveyancer's inbox to read or change.",
        },
        {
          title: "Verify before paying",
          text: "The account name, the person's identity and the conveyancer's approval are all checked before any money moves.",
        },
        {
          title: "An audit trail you can show",
          text: "The record of who approved what is written once, so it's there when an auditor asks.",
        },
      ],
      spotlightsLabel: "Trade-offs",
      spotlights: [
        {
          title: "More steps up front",
          text: "Buyers and sellers have more to do before the settlement can go ahead.",
        },
        {
          title: "It depends on outside services",
          text: "The flow relies on Confirmation of Payee and identity verification being available.",
        },
      ],
      whatsNextNote: "This is a concept design from October 2026, not a built system.",
      whatsNext: ["The architecture is being refined.", "A working prototype of the backend is planned."],
      // The owner's own words. Don't reword.
      learned: [
        "Designing the escrow settlement flow taught me that security is mostly decided by the architecture, before any code is written. Every extra place critical data gets copied to is another place it can leak, and another thing to prove to an auditor. So I designed the flow so each party only ever holds the data it actually needs, which keeps the risk small and makes compliance something you can show, not just claim.",
      ],
    },
  },
  {
    slug: "credit-dragon",
    title: "Credit Dragon",
    summary:
      "A credit coach inside the Westpac app. It reads the customer's own transactions, explains what moves their credit score, and grows a dragon as their habits improve.",
    category: "Team project",
    stack: ["HTML", "Westpac GEL design system", "Native iOS (AR)"],
    status: "Finalist",
    links: {
      caseStudy: "/work/credit-dragon",
      code: "https://github.com/Saushhy/westpack-hackathon",
    },
    chart: {
      name: "Credit Dragon",
      result: "Westpac 2026 finalist, team project",
      mark: "team",
      status: "Team project",
      text: "A credit coach with a dragon that grows as your habits improve. I designed the architecture, the Equifax integration and the Fair Price Check. My teammates built the AR dragon and the rest.",
      facts: [
        { value: "Finalist", label: "Westpac 2026" },
        { value: "Design", label: "my part" },
        { value: "252", label: "automated checks" },
      ],
      tech: "Team NCKS Solutions · HTML · Native iOS (AR)",
    },
    figures: [],
    // Facts from the team's judges' guide for the Westpac Innovation & Coding
    // Competition 2026. The team was a finalist; there was no prize.
    caseStudy: {
      kicker: "Case study · Team project",
      preview: {
        name: "Credit Dragon",
        line: "Team project · Finalist, Westpac Innovation & Coding Competition 2026",
        caption: "Finalist, Westpac competition 2026",
      },
      intro:
        "A credit coach inside the Westpac app. It reads the customer's own Westpac transactions, explains what moves their credit score, and turns better habits into a dragon that grows with them. Our team, NCKS Solutions from Griffith University, was a finalist in the Westpac Innovation & Coding Competition 2026 and presented it at the finals on 20 November 2026.",
      role: "Team project: NCKS Solutions, Griffith University",
      runsOnLabel: "Data",
      runsOn: "Sample data only, four fictional personas",
      video: {
        placeholder: { title: "Demo video", text: "Credit Dragon in action." },
      },
      problemLabel: "The idea",
      problem:
        "Credit Dragon works from the transactions Westpac already holds for each customer. It reads them, shows which habits move the score, and gives the customer a dragon that grows as those habits get better. There are 10 features plus Open Doors, all on one engine, shown with four fictional customers: a student, someone with a thin credit file, a home buyer and a sole trader.",
      myPart: {
        items: [
          "I designed the app's infrastructure and architecture.",
          "I came up with the gamification concept: the dragon.",
          "I designed the Equifax credit score integration, the Fair Price Check and Open Doors.",
          "I made the demo videos and presentation materials.",
        ],
        note: "Credit Dragon is a team project. The AR dragon and the rest of the build were my teammates' work.",
      },
      steps: [
        { label: "Read", text: "The customer's own Westpac transactions" },
        { label: "Explain", text: "What moves their credit score" },
        { label: "Suggest", text: "Actions the customer approves, one at a time" },
        { label: "Grow", text: "Better habits grow the dragon", tone: "highlight" },
      ],
      howItWorksNote:
        "It only uses data Westpac already holds. The prototype is plain HTML on Westpac's GEL design system, checked by an automated audit of 252 checks, with the AR dragon in a native iOS app.",
      decisions: [
        {
          title: "No score promised",
          text: "Forecasts are ranges, each with the condition it depends on.",
        },
        {
          title: "No brand promoted",
          text: "The Fair Price Check compares bills with an Australian average and never names a provider.",
        },
        {
          title: "Savings are counted when they happen",
          text: "A saving doesn't count until a transaction shows it.",
        },
        {
          title: "Westpac only acts on Westpac",
          text: "We never change another company's contract or billing date. The fix is always a Westpac account or setting.",
        },
        {
          title: "The customer approves every action",
          text: "Nothing happens to an account until the customer says yes.",
        },
        {
          title: "Customer data stays inside Westpac",
          text: "The coaching model runs inside Westpac's network. A separate internal Benchmark Refresh API brings in Australian bill averages each quarter, so the AI never browses the web.",
        },
      ],
      spotlights: [
        {
          title: "Fair Price Check",
          text: "Compares a regular bill with the Australian average and puts the difference to work. The demo example:",
          example: {
            lines: [
              { label: "Phone bill", value: "$89 a month" },
              { label: "Australian average", value: "$47 a month" },
              { label: "Freed for the card", value: "$42 a month" },
            ],
            result: { label: "Card paid off", value: "about 3 months sooner" },
          },
        },
        {
          title: "Open Doors",
          text: "Added after feedback from our mentors. It links the customer's habits to real Westpac products.",
        },
      ],
      results: [
        { value: "10", label: "features, plus Open Doors" },
        { value: "4", label: "fictional personas on one engine, sample data only" },
        { value: "252", label: "checks in the prototype's automated audit" },
      ],
      photos: {
        heading: "From the finals",
        // One entry per photo in src/assets/credit-dragon/: alt text that says
        // what's in it, and an optional caption. Strip metadata first:
        // npm run strip-photo-metadata.
        items: [
          {
            file: "finals-presenting.jpg",
            alt: "Carlos Torres presenting Credit Dragon at the finals of the Westpac Innovation & Coding Competition 2026",
            caption: "Presenting Credit Dragon at the finals, 20 Nov 2026",
          },
        ],
      },
      // The owner's own words. Don't reword.
      learned: [
        "Credit Dragon showed me that the most valuable data is often already inside the company. We designed it around transactions Westpac already holds, so the customer has nothing new to hand over. The harder part was designing how to add to that data safely: connecting services like Equifax through controlled API calls, and keeping the AI inside the bank's network so customer data never leaves it.",
      ],
    },
  },
  {
    slug: "decarlos-kitchen",
    title: "deCarlos Kitchen",
    summary:
      "A personal meal, stock and grocery planner, built as a learning project. Stock and the shopping list work today; meal planning is next.",
    category: "Personal app",
    stack: ["Cloudflare Workers", "D1", "Svelte", "Tailwind CSS"],
    status: "Private app: stock and shopping list working, cookbook and receipt scanning in progress",
    links: { caseStudy: "/work/decarlos-kitchen" },
    chart: {
      name: "deCarlos Kitchen",
      result: "Private app: stock and shopping list",
      mark: "built",
      status: "Running, more on the way",
      text: "My private kitchen app. Stock and the shopping list run on real data today. The cookbook and receipt scanning are still being built.",
      facts: [
        { value: "Private", label: "app for one person" },
        { value: "51", label: "automated tests" },
        { value: "Free", label: "tier on Cloudflare" },
      ],
      tech: "Cloudflare Workers · D1 · Svelte",
    },
    figures: [],
    // Facts from the private decarlos-kitchen repo, main at 2b95d6a (step 7). Only what's
    // on main counts as built: the cookbook branch isn't merged. No app URL, worker,
    // database or account names, and no personal data (stock, spending, roster, receipts).
    // `npx vitest run` on main (after `vite build`): 51 tests pass.
    caseStudy: {
      kicker: "Case study · Personal app",
      preview: {
        name: "deCarlos Kitchen",
        line: "Private app · Stock and shopping list working · 51 automated tests",
        caption: "Stock and shopping list working",
      },
      intro:
        "A meal, stock and grocery planner I built for myself as a learning project. It runs on Cloudflare from a phone's home screen. Stock and the shopping list run on real data. The other screens are built from the design and still show sample data.",
      role: "Solo: design, review, decisions",
      runsOn: "Cloudflare Workers and D1, free tier",
      linksNote: "None, it's a private app",
      video: {
        placeholder: { title: "Demo video", text: "A tour of the app with a voice-over." },
      },
      problemLabel: "What it is",
      // The owner's own words. Don't reword.
      problem:
        "As someone who loves cooking and looks after my health through nutrition, I wanted one app for the whole kitchen cycle: buying groceries, knowing what's in the fridge, pantry and freezer, cooking from my own recipe collection through the week, and seeing what's left afterwards, so the next shopping list builds itself. deCarlos Kitchen is designed around that loop. Groceries come in, with receipt scanning to log them; stock goes down as recipes are cooked; and whatever runs low goes on the next list. Today, stock tracking and the shopping list run on real data, and the cookbook and receipt scanning are being built. It was also how I learned to build and ship a web app, from an empty folder to automatic deploys. It's a private web app for one person, saved to the iPhone home screen, so there's no App Store fee.",
      steps: [
        { label: "Push", text: "A push to main starts a Cloudflare build" },
        { label: "Migrate", text: "New database migrations go in first" },
        { label: "Deploy", text: "The Worker and the app go live" },
        { label: "Check", text: "Every API call checks the login token", tone: "highlight" },
      ],
      howItWorksNote:
        "A Cloudflare Worker serves the API and the built Svelte app. Data lives in D1, Cloudflare's SQLite database, and every change to it is a numbered migration that the deploy applies before the new code goes out. Branches and pull requests get a preview with a database of their own. The running app makes no AI calls yet: stock, totals and matching are plain SQL. I built it with Claude Code, giving it a brief per feature and a rules file in the repo for data, design and deploys. I decided the features, data and design, and reviewed each change.",
      decisions: [
        {
          title: "A failed migration stops the deploy",
          text: "Migrations run before the code, so new code never meets an old database. I never edit an old migration. A change gets a new one.",
        },
        {
          title: "Previews can't touch live data",
          text: "Previews use a separate database. The config that migrates it lists only that database, so a branch can't reach the real one.",
        },
        {
          title: "Two locks on the API",
          text: "Cloudflare Access asks for a login before anything loads. The Worker then checks the signed token on every API request, and refuses everything if a setting is missing.",
        },
        {
          title: "Stock is the sum of its history",
          text: "Every add, use, move or bin writes an event, and a batch's amount must equal the sum of its events.",
        },
        {
          title: "Exact units and money",
          text: "Amounts are stored in grams, millilitres or counts, money in whole cents, and dates as YYYY-MM-DD, shown DD/MM/YYYY.",
        },
        {
          title: "Unknown is blank, not zero",
          text: "Nutrition comes from the Australian Food Composition Database. A value it doesn't have stays blank, and any total that includes one is marked incomplete.",
        },
      ],
      spotlightsLabel: "Design",
      spotlights: [
        {
          title: "Dark, with Liquid Glass",
          text: "Dark mode only, in an Apple style. Frosted glass is only on floating controls like the tab bar, buttons and sheets. Lists and cards are solid. The palette is fixed and each colour has one meaning: green for fresh or done, orange for use soon, blue for frozen or thawing, red for expired.",
        },
        {
          title: "Five tabs",
          text: "Today, Plan, Cookbook, Stock and Shop, with a round + for quick adds beside the tab bar. Every screen was drawn first as a 390px mock, then built from shared components.",
        },
      ],
      results: [
        { value: "51", label: "automated tests, run against the same migrations as the live database", tone: "highlight" },
        { value: "14", label: "database migrations, applied on every deploy" },
        { value: "1,801", label: "rows of nutrition data from the Australian Food Composition Database" },
      ],
      screenshots: {
        heading: "Screens",
        items: [
          {
            shape: "phone",
            placeholder: { title: "Today", text: "Screenshot of the Today tab." },
          },
          {
            shape: "phone",
            placeholder: { title: "Stock", text: "Screenshot of the Stock tab." },
          },
          {
            shape: "phone",
            placeholder: { title: "Shop", text: "Screenshot of the Shop tab." },
          },
        ],
      },
      whatsNextNote: "The cookbook and receipt scanning are being built. The rest is planned, not built yet.",
      whatsNext: [
        "Receipts: read a photo of a receipt to update stock and track spending.",
        "Plan my week, cook now and a full cookbook, with defrost reminders.",
        "Macros and budget screens.",
        "AI where it helps: Gemini to read receipts and recipe links, Claude to suggest new recipes. Counting stays in the database.",
      ],
      learned: { title: "In my own words", text: "I'm still writing this one up." },
    },
  },
];

export function getProject(slug: string): Project {
  const project = projects.find((p) => p.slug === slug);
  if (!project) throw new Error(`No project with slug "${slug}"`);
  return project;
}

/** The order of the islands on the chart, the rows in the list and the home page's route. */
export const route = ["databricks-pipeline", "reconciliation", "credit-dragon", "anz-escrow", "decarlos-kitchen"].map(
  (slug, i) => {
    const project = getProject(slug);
    if (!project.links.caseStudy) throw new Error(`${slug} is on the route but has no page`);
    return {
      ...project.chart,
      slug,
      title: project.title,
      href: project.links.caseStudy,
      number: String(i + 1).padStart(2, "0"),
      /** Its colour on the chart, from global.css. */
      color: `var(--color-mark-${i + 1})`,
    };
  },
);

export type Stop = (typeof route)[number];
