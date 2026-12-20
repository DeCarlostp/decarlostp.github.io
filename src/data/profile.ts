// Facts about the site owner. Anything not yet known stays a visible
// [PLACEHOLDER] until the owner fills it in. Never replace one with a guess.

export interface Profile {
  name: string;
  email: string;
  linkedin: { label: string; url: string | null };
  github: { handle: string; url: string };
  headline: string;
  intro: string;
  lookingFor: string;
  degree: {
    title: string;
    university: string;
    creditPoints: { earned: number; total: number };
    graduation: string;
    advancedStanding: string;
  };
  scholarship: string;
  about: string;
}

export const profile: Profile = {
  name: "[YOUR NAME]",
  email: "[YOUR EMAIL]",
  linkedin: { label: "[YOUR PROFILE]", url: null },
  github: { handle: "DeCarlostp", url: "https://github.com/DeCarlostp" },
  headline: "I build cloud data systems that finance teams can trust.",
  intro:
    "IT student at Griffith University, majoring in Networks and Cybersecurity. Pipelines, reconciliation and security architecture, with the tests and decision records to back them.",
  lookingFor: "Looking for internships in cloud, data and security.",
  degree: {
    title: "Bachelor of IT, Networks and Cybersecurity",
    university: "Griffith University",
    creditPoints: { earned: 120, total: 240 },
    graduation: "June 2028",
    advancedStanding:
      "80 credit points of advanced standing from my Diploma of IT (Business Analysis).",
  },
  scholarship: "[SCHOLARSHIP NAME, YEAR].",
  about: "[A FEW LINES ABOUT YOU, IN YOUR WORDS].",
};

/** True while a value is still a [PLACEHOLDER]. Placeholders render as text, never as links. */
export function isPlaceholder(value: string | null | undefined): boolean {
  return !value || /\[[^\]]+\]/.test(value);
}
