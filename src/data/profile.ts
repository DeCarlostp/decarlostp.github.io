// Facts about the site owner. Anything not yet known stays a visible
// [PLACEHOLDER] until the owner fills it in. Never replace one with a guess.

export interface Profile {
  name: string;
  email: string;
  linkedin: {
    label: string;
    url: string | null;
    /** Shown on the site's own LinkedIn card. Nothing is loaded from linkedin.com. */
    headline: string;
    organisation: string;
  };
  github: { handle: string; url: string };
  /** Small line above the headline. */
  label: string;
  headline: string;
  intro: string;
  lookingFor: string;
  degree: {
    title: string;
    university: string;
    creditPoints: { earned: number; total: number };
    graduation: string;
  };
  /** Awards and qualifications, newest first. Shown as a list in the About tile. */
  achievements: string[];
  about: string;
}

export const profile: Profile = {
  name: "Carlos Torres",
  email: "decarlostp@gmail.com",
  linkedin: {
    label: "carlos-tp",
    url: "https://www.linkedin.com/in/carlos-tp",
    headline: "IT student · Networks and Cybersecurity",
    organisation: "Griffith University",
  },
  github: { handle: "DeCarlostp", url: "https://github.com/DeCarlostp" },
  label: "Cloud, data and security",
  headline: "I build cloud data systems that finance teams can trust.",
  intro:
    "IT student at Griffith University, majoring in Networks and Cybersecurity. Pipelines, reconciliation and security architecture, with the tests and decision records to back them.",
  lookingFor: "Looking for internships in cloud, data and security.",
  degree: {
    title: "Bachelor of Information Technology (Networks and Cybersecurity)",
    university: "Griffith University, Gold Coast",
    creditPoints: { earned: 120, total: 240 },
    graduation: "June 2028",
  },
  achievements: [
    "International Academic Merit Scholarship, Griffith University (2026)",
    "Finalist, Westpac Innovation & Coding Competition 2026 (presented at the finals, 20 Nov 2026)",
    "Diploma of Information Technology (Business Analysis), Mindroom Innovation, 2026, which gave 80 credit points of advanced standing",
  ],
  // The owner's own words. Don't reword.
  about:
    "I'm Carlos, an IT student at Griffith University majoring in Networks and Cybersecurity. I'm passionate about tech and sports, and driven by curiosity. My Diploma of IT (Business Analysis) showed me how much value sits in data, and how much it matters to keep it secure, especially where people's money and personal information are involved. Now I build projects that handle data carefully from end to end, and I'm working towards a career in cloud and security architecture.",
};

/** True while a value is still a [PLACEHOLDER]. Placeholders render as text, never as links. */
export function isPlaceholder(value: string | null | undefined): boolean {
  return !value || /\[[^\]]+\]/.test(value);
}
