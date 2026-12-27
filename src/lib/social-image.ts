// The preview image shared links show, drawn at build time: satori lays the text out as an
// SVG and sharp turns it into a PNG. Same look as the home image (public/og.png), which
// scripts/make-social-images.mjs makes. Colours are the tokens in src/styles/global.css.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import satori from "satori";
import sharp from "sharp";
import type { Project } from "../data/projects";

export const size = { width: 1200, height: 630 };

const color = { bg: "#0A0A0B", text: "#F5F5F7", muted: "#A1A1A6", track: "#2C2C2E", accent: "#0A84FF" };

// satori can't use the variable font the pages load: it only draws its default weight.
const fontFile = (weight: number) =>
  readFile(join(process.cwd(), `node_modules/@fontsource/geist/files/geist-latin-${weight}-normal.woff2`));
const fonts = await Promise.all(
  ([400, 600] as const).map(async (weight) => ({
    name: "Geist",
    weight,
    style: "normal" as const,
    data: await fontFile(weight),
  })),
);

type Node = Parameters<typeof satori>[0];
const box = (style: Record<string, string | number>, children?: string | Node[]) =>
  ({ type: "div", props: { style: { display: "flex", ...style }, children } }) as Node;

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
  const small = { fontSize: 24, color: color.muted, letterSpacing: "-0.01em" };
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
        box(small, label),
        box(
          { fontSize: 72, lineHeight: 1.05, fontWeight: 600, letterSpacing: "-0.035em", textWrap: "balance", color: color.text },
          title,
        ),
        box({ justifyContent: "space-between", alignItems: "center" }, [
          box({ ...small, maxWidth: 840 }, line),
          box({ width: 140, height: 10, borderRadius: 5, overflow: "hidden", backgroundColor: color.track }, [
            box({ width: 70, height: 10, backgroundColor: color.accent }),
          ]),
        ]),
      ],
    ),
    { ...size, fonts },
  );
  // sharp writes no metadata unless asked to.
  return sharp(Buffer.from(svg)).removeAlpha().png().toBuffer();
}
