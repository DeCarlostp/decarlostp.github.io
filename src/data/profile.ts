// Facts about the site owner. Anything not yet known stays a visible
// [PLACEHOLDER] until the owner fills it in. Never replace one with a guess.

export interface Profile {
  name: string;
  /** Beside the logo in every header. C, T and P are the letters the boat is made from. */
  fullName: string;
  email: string;
  linkedin: {
    label: string;
    url: string | null;
  };
  github: { handle: string; url: string };
  /** After the name in the home page's title. */
  label: string;
  /** The home page's headline, also on its preview image. */
  headline: string;
  intro: string;
  lookingFor: string;
  /** The short list beside the name. */
  quickFacts: { label: string; text: string }[];
  /** What I can do, each with the projects that prove it (slugs in projects.ts). */
  strengths: { title: string; text: string; proof: string[] }[];
  credentials: { label: string; text: string }[];
  principles: { title: string; text: string }[];
  about: string;
}

export const profile: Profile = {
  name: "Carlos Torres",
  fullName: "Carlos Torres Palop",
  email: "decarlostp@gmail.com",
  linkedin: {
    label: "carlos-tp",
    url: "https://www.linkedin.com/in/carlos-tp",
  },
  github: { handle: "DeCarlostp", url: "https://github.com/DeCarlostp" },
  label: "Cloud, data and security",
  headline: "I build systems that handle money carefully, and I show the working.",
  intro:
    "IT student at Griffith University, majoring in Networks and Cybersecurity. Pipelines, reconciliation and security architecture, with the tests and decision records to back them.",
  lookingFor: "Looking for internships in cloud, data and security.",
  quickFacts: [
    { label: "Studying", text: "IT, Networks and Cybersecurity · Griffith" },
    { label: "Focus", text: "Data pipelines, cloud, secure design" },
    { label: "Recent", text: "Westpac Innovation & Coding 2026 finalist" },
    { label: "Graduating", text: "June 2028" },
  ],
  strengths: [
    {
      title: "Data you can trust",
      text: "I bring messy files into one schema and check every row. Rows that fail a rule are kept with a plain-English reason.",
      proof: ["databricks-pipeline", "reconciliation"],
    },
    {
      title: "Cloud, deployed properly",
      text: "My apps deploy from GitHub to Google Cloud Run and Cloudflare Workers. The Cloud Run one signs in with short-lived identity, so there are no stored keys, and it costs $0 when idle.",
      proof: ["reconciliation", "decarlos-kitchen"],
    },
    {
      title: "Security by design",
      text: "I start from what an attacker would try. That leads to bank details kept out of email, passkeys for consent, and an API that refuses everything if a security setting is missing.",
      proof: ["anz-escrow", "decarlos-kitchen"],
    },
  ],
  credentials: [
    { label: "Competition", text: "Finalist, Westpac Innovation & Coding Competition 2026" },
    { label: "Scholarship", text: "International Academic Merit Scholarship, Griffith University" },
    { label: "Diploma", text: "Diploma of IT (Business Analysis), Mindroom Innovation" },
    { label: "Degree", text: "Bachelor of IT, 120 of 240 credit points done" },
  ],
  principles: [
    { title: "Show the working", text: "Every figure on this site comes from the project's own repo." },
    { title: "Check before trusting", text: "Data goes through quality rules, and code goes through automated tests." },
    { title: "Secure by default", text: "Least access, no secrets in code, and checks that refuse when something is missing." },
  ],
  // The owner's own words. Don't reword.
  about:
    "I'm Carlos, an IT student at Griffith University majoring in Networks and Cybersecurity. I'm passionate about tech and sports, and driven by curiosity. My Diploma of IT (Business Analysis) showed me how much value sits in data, and how much it matters to keep it secure, especially where people's money and personal information are involved. Now I build projects that handle data carefully from end to end, and I'm working towards a career in cloud and security architecture.",
};

/** True while a value is still a [PLACEHOLDER]. Placeholders render as text, never as links. */
export function isPlaceholder(value: string | null | undefined): boolean {
  return !value || /\[[^\]]+\]/.test(value);
}
