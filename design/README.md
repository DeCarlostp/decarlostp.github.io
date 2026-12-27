# Design reference

Mockups for the portfolio site, made on a design canvas. They are the
reference for the build, not production code.

## What to build

- **Home page: direction B, bento** (`screens/home-b-bento.png`,
  `source/home-b-bento.dc.html`). A headline, then project tiles that each
  show something real (the reconciliation lines, the bronze/silver/gold
  bars, the five-stage flow), a row of real figures, an About tile with the
  degree progress bar, and a light contact card.
- **Project pages: the case-study layout** (`screens/project-page-part-1.png`,
  `screens/project-page-part-2.png`, `source/project-page.dc.html`).
  Header and facts, a video slot near the top, then The problem, How it
  works, Decisions, Results, What I learned, and a link to the next project.
- Direction A (`home-a-case-studies.*`) was the alternative home page. Keep
  it for reference only; its calmer project rows may be reused later.

The `.dc.html` files are canvas sources: read them for exact copy, sizes,
spacing and colours. They need the canvas runtime to render, so use the
PNGs to see them.

## Tokens

| Token | Value | Use |
|---|---|---|
| Background | `#0A0A0B` | page |
| Surface | `#161618` | tiles, cards |
| Inset | `#0E0E10` | the reconciliation box inside a tile |
| Hairline | `rgba(255,255,255,.08)` card border, `.12` dividers | |
| Text | `#F5F5F7` | |
| Muted text | `#A1A1A6` | labels, body copy |
| Accent | `#0A84FF` | links, progress bar, highlights |
| Pass | `#30D158` | results that passed (e.g. `$0.00`, "Live") |
| Medallion | bronze `#A8621C`, silver `#8E8E93`, gold `#C09000` | Project 1 bars only |
| Size bands | `#D6E9FF` `#94C6FF` `#4DA3FF` `#0A84FF` `#0A5DB5` | contract size in charts, smallest to largest |

- Type: **Geist** for everything, **Geist Mono** for financial figures.
  Headline 64px / 1.02 / -0.035em; h2 24-32px / 600; body 15-20px / 1.5-1.6.
- Radii: tiles 24px, inner boxes 16px, buttons fully rounded.
- Content width 1240px (home), 1080px (project pages); 32px gutters.
- Dark theme only (an Apple Dark Mode feel). Text contrast at least 4.5:1.

## Charts

- One measure per chart. Single-series bars use the accent; size bands use the
  blue scale above, light for small contracts to dark for $10M and over.
- Bars are horizontal and 20px thick, with the name and a note above each bar
  and the number at its end. Text is never in a series colour. Text on a band is
  the page background colour, except on the darkest, where it is Text.
- Every chart has a visible caption, a hover or tap tooltip and a data table.
  With JavaScript off, only the caption and the table show.
- No animation.

## Architecture diagrams

- Inline SVG in the site's tokens: a Surface card, Inset boxes with a 12% border, muted
  arrows and an accent dot before each stage name. Results sit in small boxes at the foot
  of a stage, with Pass green only for a result that passed.
- Full width under the "How it works" heading, then a caption, then one line per stage.
  That list replaces the step cards in the mockup.
- Left to right from 1024px. Below that, the same content stacked top to bottom.

## Image zoom

- Clicking or tapping a screenshot or photo zooms it from its place to the middle of the
  screen (320ms), over the page dimmed to 65% and blurred by 16px. There's no "Open full
  size" link.
- A click anywhere, Esc or the round close button (44px, top right) zooms it back. Under
  `prefers-reduced-motion` it only fades.

## Link preview images

- 1200x630, on Background with 80px and 88px padding (`screens/social-previews.png`).
- A 24px muted label at the top, the title at 72px / 1.05 / 600 in Text, then a 24px muted
  line beside a 140px bar half filled with Accent.
- Text only: no logos and no screenshots.

## Content rules

- Every figure is real and comes from a project's repo (tests, rows,
  reconciliation totals). Never invent a value.
- Anything not ready yet shows a "Coming soon" card (a pill, a title and one
  line), never bracket text. It has the shape of the real thing: 16:9, a phone
  screen, or just its content for text. Still to come: the walkthrough and demo
  videos, the ANZ escrow architecture diagram, the deCarlos Kitchen screenshots and its
  "What I learned".
- Every home page figure names its project and links to its page, and the page shows
  the same figure.
- The ANZ escrow page is a concept design, so it has a status in place of a
  stack and no Results section.

## Motion (for later, not the first build)

The site will get Apple-style scroll effects once the content is in place:

- Smooth scrolling (Lenis) and scroll-driven reveals and pinned sections
  (GSAP ScrollTrigger; GSAP is free, under its own no-charge licence).
- Native CSS where it's enough: `scroll-behavior`, scroll-driven animations,
  and Astro View Transitions between pages.
- Every effect turns off under `prefers-reduced-motion`, and nothing is
  hidden until an animation shows it: the page must read fully with
  JavaScript off.
