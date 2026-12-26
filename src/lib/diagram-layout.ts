// Lays out an architecture diagram as plain shapes for ArchitectureDiagram.astro to draw.
// It runs at build time, so the page ships a finished SVG. SVG text doesn't wrap, so lines
// are broken here with approximate letter widths for Geist, rounded up to be safe.
import type { ArchitectureDiagram, DiagramNode, DiagramStage } from "../data/projects";

export type TextStyle = "title" | "body" | "strong" | "pass";
export interface Shapes {
  width: number;
  height: number;
  boxes: { x: number; y: number; w: number; h: number; inner?: boolean }[];
  texts: { x: number; y: number; text: string; style: TextStyle }[];
  dots: { x: number; y: number; r: number; accent?: boolean }[];
  /** Straight lines. `arrow` puts a head on the end. */
  lines: { x1: number; y1: number; x2: number; y2: number; arrow?: boolean }[];
}

const TITLE = 15;
const BODY = 13;
const LINE = 18;
const PAD = 16;

function textWidth(text: string, size: number, bold = false) {
  let em = 0;
  for (const c of text) {
    if (/[iljtfrI.,:;'"|()[\] ]/.test(c)) em += 0.36;
    else if (/[mwMW]/.test(c)) em += 0.9;
    else if (/[A-Z0-9$=+_]/.test(c)) em += 0.68;
    else em += 0.58;
  }
  return em * size * (bold ? 1.04 : 1);
}

function wrap(text: string, width: number, size: number, bold = false) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const longer = line ? `${line} ${word}` : word;
    if (line && textWidth(longer, size, bold) > width) {
      lines.push(line);
      line = word;
    } else line = longer;
  }
  return [...lines, line];
}

export function layout(diagram: ArchitectureDiagram, width: number, stacked: boolean): Shapes {
  const s: Shapes = { width, height: 0, boxes: [], texts: [], dots: [], lines: [] };

  /** Writes wrapped text with its top at y, and returns the y below it. */
  const write = (text: string, x: number, y: number, w: number, style: TextStyle) => {
    const size = style === "title" ? TITLE : BODY;
    const bold = style === "title" || style === "strong";
    for (const line of wrap(text, w, size, bold)) {
      s.texts.push({ x, y: y + 13, text: line, style });
      y += LINE;
    }
    return y;
  };
  const title = (text: string, x: number, y: number, w: number) => {
    s.dots.push({ x: x + 4, y: y + 8, r: 4, accent: true });
    return write(text, x + 16, y, w - 16, "title");
  };

  /** The result boxes at the foot of a stage. */
  const results = (stage: DiagramStage, x: number, y: number, w: number) => {
    for (const [i, result] of stage.results.entries()) {
      if (i) y += 8;
      const top = y;
      const box = { x, y: top, w, h: 0, inner: true };
      s.boxes.push(box);
      y = write(result.label, x + 10, y + 8, w - 20, result.tone === "pass" ? "pass" : "strong");
      if (result.text) y = write(result.text, x + 10, y, w - 20, "body");
      y += 8;
      box.h = y - top;
    }
    return y;
  };

  const stageText = (stage: DiagramStage, x: number, y: number, w: number) => {
    y = title(stage.label, x, y, w) + 6;
    for (const text of stage.text) y = write(text, x, y, w, "body") + 6;
    for (const point of stage.points ?? []) {
      s.dots.push({ x: x + 3, y: y + 9, r: 1.5 });
      y = write(point, x + 12, y, w - 12, "body") + 2;
    }
    return y + 6;
  };

  const node = (item: DiagramNode, x: number, y: number, w: number) => {
    y = write(item.label, x, y, w, "strong");
    return item.text ? write(item.text, x, y, w, "body") : y;
  };

  let y = 0;
  const gap = 28;
  const count = diagram.stages.length;
  const stageW = stacked ? width : (width - gap * (count - 1)) / count;
  const stageX = (i: number) => (stacked ? 0 : i * (stageW + gap));

  if (diagram.schedule) {
    const box = { x: 0, y: 0, w: width, h: 0 };
    s.boxes.push(box);
    y = title(diagram.schedule.label, PAD, PAD - 2, width - 2 * PAD);
    y = write(diagram.schedule.text, PAD + 16, y, width - 2 * PAD - 16, "body") + PAD - 2;
    box.h = y;
    // Wide only: a line down to each stage the schedule runs. Stacked, the text says it.
    if (!stacked) {
      diagram.stages.forEach((stage, i) => {
        if (stage.scheduled) s.lines.push({ x1: stageX(i) + stageW / 2, y1: y, x2: stageX(i) + stageW / 2, y2: y + gap, arrow: true });
      });
    }
    y += stacked ? 16 : gap;
  }

  if (stacked) {
    diagram.stages.forEach((stage, i) => {
      if (i) {
        s.lines.push({ x1: width / 2, y1: y, x2: width / 2, y2: y + gap, arrow: true });
        y += gap;
      }
      const box = { x: 0, y, w: width, h: 0 };
      s.boxes.push(box);
      y = results(stage, PAD, stageText(stage, PAD, y + PAD, width - 2 * PAD), width - 2 * PAD) + PAD;
      box.h = y - box.y;
    });
  } else {
    const top = y;
    const boxes = diagram.stages.map((_, i) => ({ x: stageX(i), y: top, w: stageW, h: 0 }));
    s.boxes.push(...boxes);
    const ends = diagram.stages.map((stage, i) => stageText(stage, stageX(i) + PAD, top + PAD, stageW - 2 * PAD));
    const heights = diagram.stages.map((stage) => {
      const before = [s.boxes.length, s.texts.length] as const;
      const h = results(stage, 0, 0, stageW - 2 * PAD);
      s.boxes.length = before[0];
      s.texts.length = before[1];
      return h;
    });
    // Results sit on the bottom edge, so they line up across the row.
    const bottom = Math.max(...ends.map((end, i) => end + heights[i]));
    diagram.stages.forEach((stage, i) => results(stage, stageX(i) + PAD, bottom - heights[i], stageW - 2 * PAD));
    boxes.forEach((box, i) => {
      box.h = bottom + PAD - top;
      if (i) s.lines.push({ x1: box.x - gap, y1: top + PAD + 8, x2: box.x, y2: top + PAD + 8, arrow: true });
    });
    y = bottom + PAD;
  }

  if (diagram.foundation) {
    const { label, items } = diagram.foundation;
    y += 16;
    const box = { x: 0, y, w: width, h: 0 };
    s.boxes.push(box);
    y = title(label, PAD, y + PAD, width - 2 * PAD) + 6;
    if (stacked) {
      for (const item of items) y = node(item, PAD, y, width - 2 * PAD) + 8;
      y -= 8;
    } else {
      const w = (width - 2 * PAD - 20 * (items.length - 1)) / items.length;
      y = Math.max(...items.map((item, i) => node(item, PAD + i * (w + 20), y, w)));
    }
    y += PAD;
    box.h = y - box.y;
  }

  // Delivery: small nodes in a row, or down a rail when stacked.
  y += stacked ? 28 : 32;
  y = title(diagram.delivery.label, 0, y, width) + 10;
  const { nodes } = diagram.delivery;
  if (stacked) {
    nodes.forEach((item, i) => {
      const top = y;
      s.dots.push({ x: 4, y: top + 9, r: 3 });
      y = node(item, 20, top, width - 20) + 12;
      if (i < nodes.length - 1) s.lines.push({ x1: 4, y1: top + 16, x2: 4, y2: y + 4, arrow: true });
    });
    y -= 12;
  } else {
    const w = (width - 24 * (nodes.length - 1)) / nodes.length;
    const top = y;
    const ends = nodes.map((item, i) => node(item, i * (w + 24) + 12, top + 12, w - 24));
    const h = Math.max(...ends) + 12 - top;
    nodes.forEach((_, i) => {
      const x = i * (w + 24);
      s.boxes.push({ x, y: top, w, h });
      if (i) s.lines.push({ x1: x - 24, y1: top + 21, x2: x, y2: top + 21, arrow: true });
    });
    y = top + h;
  }

  s.height = Math.ceil(y);
  return s;
}

/** The whole diagram as sentences, for screen readers. */
export function describe(diagram: ArchitectureDiagram) {
  const nodes = (items: DiagramNode[]) => items.map((n) => (n.text ? `${n.label} (${n.text})` : n.label));
  return [
    diagram.schedule && `${diagram.schedule.label}: ${diagram.schedule.text}`,
    ...diagram.stages.map((stage) => {
      const parts = [stage.text.join(" "), stage.points?.join(", "), `Result: ${nodes(stage.results).join("; ")}`];
      return `${stage.label}: ${parts.filter(Boolean).map((p) => p!.replace(/\.$/, "")).join(". ")}`;
    }),
    diagram.foundation && `${diagram.foundation.label}: ${nodes(diagram.foundation.items).join("; ")}`,
    `${diagram.delivery.label}: ${nodes(diagram.delivery.nodes).join(", then ")}`,
  ]
    .filter(Boolean)
    .map((p) => `${(p as string).replace(/\.$/, "")}.`)
    .join(" ");
}
