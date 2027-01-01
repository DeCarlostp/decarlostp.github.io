// The preview image shared links show, drawn at build time: satori lays the text out as an
// SVG and sharp turns it into a PNG. Same look as the home image (public/og.png), which
// scripts/make-social-images.mjs makes. The colours come from src/styles/global.css.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import satori from "satori";
import sharp from "sharp";
import type { Project } from "../data/projects";
import { boat } from "./boat.mjs";
import { token } from "./design-tokens.mjs";

export const size = { width: 1200, height: 630 };

const color = {
  bg: token("--color-bg"),
  text: token("--color-text"),
  silver: token("--color-silver"),
  track: token("--color-outline"),
  accent: token("--accent"),
};

// satori can't use the variable fonts the pages load: it only draws their default weight.
const fonts = await Promise.all(
  ([["Geist", "geist"], ["Geist Mono", "geist-mono"]] as const).map(async ([name, file]) => ({
    name,
    weight: 400 as const,
    style: "normal" as const,
    data: await readFile(join(process.cwd(), `node_modules/@fontsource/${file}/files/${file}-latin-400-normal.woff2`)),
  })),
);

type Node = Parameters<typeof satori>[0];
const box = (style: Record<string, string | number>, children?: string | Node[]) =>
  ({ type: "div", props: { style: { display: "flex", ...style }, children } }) as Node;

const boatImage = (accent: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${boat.viewBox}" fill="none" stroke="${accent}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="${boat.hull}${boat.deck}${boat.flag}"/></svg>`)}`;

/** The text on a project's image. */
export function previewText(project: Project) {
  const { name, line } = project.caseStudy!.preview;
  return { label: `Case study · ${name}`, title: project.title, line };
}

/** Where a project's image is served, and its alt text. */
export function socialImage(project: Project) {
  const { label, title, line } = previewText(project);
  return { path: `/og/${project.slug}.png`, alt: `${label}. “${title}” in white on a dark background. ${line}.` };
}

export async function drawSocialImage(project: Project): Promise<Buffer> {
  const { label, title, line } = previewText(project);
  const accent = project.accent ?? color.accent;
  const svg = await satori(
    box(
      {
        ...size,
        // satori defaults to content-box, which pushes the text off the image.
        boxSizing: "border-box",
        padding: "80px 88px",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: color.bg,
        fontFamily: "Geist",
      },
      [
        box({ alignItems: "center", gap: 18, fontFamily: "Geist Mono", fontSize: 22, letterSpacing: "0.08em", textTransform: "uppercase", color: accent }, [
          { type: "img", props: { src: boatImage(accent), width: 44, height: 44 } } as Node,
          box({}, label),
        ]),
        box(
          { fontSize: 72, lineHeight: 1.08, fontWeight: 400, letterSpacing: "-0.035em", textWrap: "balance", color: color.text },
          title,
        ),
        box({ justifyContent: "space-between", alignItems: "center" }, [
          box({ fontSize: 24, color: color.silver, letterSpacing: "-0.01em", maxWidth: 840 }, line),
          box({ width: 140, height: 10, borderRadius: 5, overflow: "hidden", backgroundColor: color.track }, [
            box({ width: 70, height: 10, backgroundColor: accent }),
          ]),
        ]),
      ],
    ),
    { ...size, fonts },
  );
  // sharp writes no metadata unless asked to.
  return sharp(Buffer.from(svg)).removeAlpha().png().toBuffer();
}
