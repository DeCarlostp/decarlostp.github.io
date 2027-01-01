# Impeccable review, 2027-01-01

A review of the site at commit `522bc29`. No site files were changed.

*Reviewed in one pass instead of two independent reviews, because one pass per
area was asked for.* The automated scan ran during the same pass, so it may
have influenced the design judgement.

## Summary

The site is well built. It has no sideways scrolling at 320, 390, 768 or
1024px, works with JavaScript off, makes no third-party requests and keeps to
its colour tokens. The largest gap is against its purpose: a recruiter who lands
on a case study sees no name and no way to make contact.

- **Audit: 15/20.** The number is in the "Good" band, but the two P1 issues cap
  the rating at **Acceptable**.
- **Issues:** 0 P0, 2 P1, 10 P2, 16 P3.

P0 blocks a task. P1 causes serious difficulty or breaks WCAG AA. P2 is an
annoyance with a workaround. P3 is polish.

## Scores by area

Six of Nielsen's ten heuristics are scored from 0 to 4, for a maximum of 24.
Error prevention, error recovery, help and expert shortcuts are left out: these
pages have no forms or errors to score. A P1 caps an area's rating at
Acceptable.

| Area | Status | Plain language | Control | Consistency | Recognition | Minimal | Total | Rating |
|---|---|---|---|---|---|---|---|---|
| Home hero and stats | 3 | 4 | 3 | 3 | 3 | 3 | 19/24 | Good |
| `/work/databricks-pipeline` | 2 | 3 | 3 | 3 | 3 | 3 | 17/24 | Acceptable |
| `/work/reconciliation` | 3 | 3 | 3 | 3 | 3 | 4 | 19/24 | Acceptable |
| `/work/credit-dragon` | 3 | 3 | 3 | 3 | 3 | 3 | 18/24 | Acceptable |
| `/work/decarlos-kitchen` | 3 | 3 | 3 | 3 | 3 | 2 | 17/24 | Acceptable |
| `/work/anz-escrow` | 3 | 3 | 3 | 3 | 3 | 2 | 17/24 | Acceptable |
| "More projects" carousel | 2 | 3 | 3 | 3 | 2 | 3 | 16/24 | Acceptable |
| Image zoom | 3 | 3 | 4 | 4 | 3 | 4 | 21/24 | Good |

## Audit scores

| Dimension | Score | Main finding |
|---|---|---|
| Accessibility | 3/4 | Two links on the Databricks page are told apart by colour alone |
| Performance | 2/4 | The Databricks header shifts on desktop (layout shift 0.25 to 0.66) |
| Theming | 4/4 | Colours come from tokens, and the contrast tests pass |
| Responsive design | 3/4 | Zooming an image on a phone barely enlarges it |
| Anti-patterns | 3/4 | Large empty "Coming soon" cards; no template filler or decorative effects found |
| **Total** | **15/20** | **Acceptable** (capped by P1) |

## Issues

### Every case study

**A1. P1. No name and no way to make contact.** The only page chrome is
"← All work". Someone arriving from a shared link never sees "Carlos Torres" on
the page, and has to go back to the home page and scroll to find the contact
card. At the end of a case study the only next step is another project.
*Fix:* add the site nav (name, Work, About, Contact) at the top, and one line
with the email and LinkedIn links above "More projects".
`src/layouts/CaseStudy.astro`

**A2. P2. An empty video card is the first thing after the facts.** On all five
pages a "Coming soon" card (16:9, about 570px tall on desktop) pushes the
problem below it. *Fix:* until there's a video, use the short `text` shape or
move the card lower. See decision D6.

**A3. P3. Demo videos are announced as "Walkthrough video".** `VideoSlot.astro`
hard-codes that label, also on the three pages whose card says "Demo video".
*Fix:* take the label from `placeholder.title`.

**A4. P3. "← All work" sits outside every landmark.** *Fix:* put it in a `nav`.
A1 would cover this.

**A5. P3. Long lines and single-word last lines.** Some desktop paragraphs run
to 88 to 108 characters a line, and several end on one word. *Fix:* cap body
text near 70 characters and add `text-wrap: pretty`.

**A6. P3. Some controls are small for a thumb.** "All work", "Live app", "Code",
"Data table" and the nav and contact links are 18 to 26px tall. They appear to
meet WCAG 2.2 AA through the spacing or inline exceptions. *Fix:* pad them
towards 44px.

### Home: hero and stats

Working well: a specific headline, one main button and one secondary, and each
figure names its project and links to it.

**H1. P3. "0" and "$0" read as "nothing" at a glance.** The meaning is in the
small text underneath. *Fix:* give the label more weight, or pair the number with
a short unit, such as "0 keys".

**H2. P3. The four figures behave differently.** Three cards are clickable
anywhere. The "$0" card has two small links, each about 18px tall, and one wraps
onto two lines on a phone. *Fix:* give every figure one destination.

**H3. P3. The stats come late.** They follow all five tiles, far down the page on
a phone. *Fix:* consider moving them under the hero. See decision D7.

### `/work/databricks-pipeline`

Working well: every chart has a caption and a data table, the tables show with
JavaScript off, and the limits of the data are stated.

**DB1. P1. Two links are told apart by colour alone.** "CC BY 4.0" and
"SOURCES.md" in the source note are gold inside silver text (1.4:1 against each
other), with no underline (WCAG 1.4.1). The home page figure links are styled the
same way, though the scanner didn't flag them. *Fix:* underline links that sit
inside a sentence. `src/components/GoldCharts.astro`

**DB2. P2. The header jumps on desktop.** Layout shift measured 0.25 to 0.66 at
1440px across local runs; under 0.1 counts as good. The intro takes three lines
in the fallback font and four in Geist, so everything below moves about 31px.
Phone width measured 0. The run with fonts blocked still measured 0.25, so there
is a second source to trace. *Fix:* preload the Geist file or add a
metric-matched fallback font, then measure again.

**DB3. P2. Some shares have no label on a phone.** Stacked segments under 40px
wide are left blank, so Housing shows only 27% and 57%. The values are still in
the tooltip and data table. *Fix:* list the small shares under each bar. See
decision D3.

**DB4. P3. Data tables use 11px text on a phone.** *Fix:* use 12 or 13px and let
the table scroll, which its wrapper already allows.

**DB5. P3. The chart SVGs fail an ARIA rule.** Observable Plot puts `aria-label`
on plain `g` elements (axe: `aria-prohibited-attr`, 4 charts). The charts have
their own label and table, so the effect is small. *Fix:* mark the SVG
`aria-hidden` inside the labelled box.

**DB6. P3. A very long page with no way to jump.** It is about 9,500px tall on a
phone, and the step list repeats much of the diagram above it. *Fix:* add a short
"on this page" row, or trim the list.

### `/work/reconciliation`

Working well: the clearest page. The problem statement is plain, and the results
are concrete and say they come from sample data.

**R1. P2. The live app is easy to miss.** It is the strongest proof on the site,
shown as a 14px link among the facts. *Fix:* make "Live app" the page's main
button, with "Code" as the outlined one.

### `/work/credit-dragon`

Working well: "My part" separates your work from the team's.

**CD1. P3. The finals photo is far down.** It is the best proof of the finalist
result and sits near the end. *Fix:* move it up, possibly into the video's place
until the video exists.

**CD2. P3. The intro and "The idea" repeat each other.** *Fix:* cut the intro to
two sentences.

### `/work/decarlos-kitchen`

**K1. P2. Three empty phone screens.** Stacked on a phone they take about
1,800px. *Fix:* show one compact card until there are screenshots. See decision
D6.

**K2. P2. "What it is" is one long paragraph** at 19 to 22px, which fills a phone
screen and more. *Fix:* split it into two or three paragraphs without changing
the words. See decision D8.

"What I learned" still shows "Coming soon". That is known, so it isn't counted.

### `/work/anz-escrow`

Working well: the page says several times that this is a concept and isn't
affiliated with ANZ.

**E1. P2. Two "Coming soon" cards and no picture of the flow.** The video and the
architecture diagram are both empty, so a security architecture page is all text.
*Fix:* draw the five stages with the existing diagram component, or drop the
diagram card until it's ready.

**E2. P3. The problem comes second.** "The challenge", including that the team
didn't make the final six, comes before the fraud the design answers. *Fix:* lead
with the problem. See decision D6.

### "More projects" carousel

Working well: arrows are 44px, the keyboard works, reduced motion gives a plain
row, and `scripts/check-carousel.mjs` passed (run with installed Chrome).

**C1. P2. The front card is the page you're on.** The biggest, gold-edged card
leads nowhere new. *Fix:* start with the next project in front. See decision D9.

**C2. P2. Moving it says nothing to a screen reader.** The arrows rotate the
cards, but no live region names the new front project. *Fix:* add a polite,
visually hidden status such as "Databricks pipeline, 2 of 5". Check it with
VoiceOver.

**C3. P3. The dots don't show position.** There are always three with the middle
one lit, for five projects. *Fix:* five dots, or a "2 / 5" count. See decision
D9.

**C4. P3. Text inside the preview images is unreadable** at card size. Captions
cover the front card. *Fix:* accept it, or draw a simpler image for the carousel.

### Image zoom

Working well: it opens from the keyboard, focus moves to a 44px close button and
returns afterwards, Esc closes it and the scroll position is kept.

**Z1. P2. On a phone, zooming barely enlarges the image.** At 390px the image
goes from 350px to 374px wide. The dashboard's text stays unreadable unless the
visitor also pinches. *Fix:* on narrow screens, open at a larger width that can be
panned. See decision D10.

**Z2. P3. The original photo is larger than needed.** The zoom loads a 3840x2160,
1.1MB JPEG. *Fix:* serve a copy about 2400px wide in WebP.

## Needs my decision

These conflict with the Design rules in `CLAUDE.md`, the design reference in
`design/README.md`, or a fixed decision. Nothing here should change without your
say.

| # | Conflict | What it touches | Suggestion |
|---|---|---|---|
| D1 | The scanner calls Geist and Geist Mono overused | Fixed fonts | Keep them |
| D2 | The scanner flags the small uppercase label above each headline | Design rules: a dot and small label in the hero | Keep it |
| D3 | Chart segments under 40px have no label (DB3) | Design rules: "keep data labels on marks" | Add the labels below the bars |
| D4 | The home "work" section has gold in several places: the reconciliation result, the medallion bar and the last flow dot | Design rules: at most one highlight per section | Either count each tile as its own section, and say so in the rules, or keep gold on one |
| D5 | The dashboard screenshot uses red, green, orange and blues that differ mainly by hue | Design rules: chart colours also differ in lightness | Keep it as an honest screenshot, or restyle the dashboard and recapture it. The redrawn charts already comply |
| D6 | Where "Coming soon" cards go, their shape, and section order (A2, K1, E2) | Design reference: video near the top, cards shaped like the real thing | Use compact cards until the real thing exists |
| D7 | Moving the stats under the hero (H3) | Design reference: tiles, then figures | Keep the order unless recruiters miss the figures |
| D8 | Splitting the deCarlos Kitchen paragraph (K2) | The text is marked as your own words | Add paragraph breaks only |
| D9 | Which card starts in front, and the three dots (C1, C3) | Design reference: starts with the current project, three dots | Start with the next project |
| D10 | A larger, pannable zoom on phones (Z1) | Design reference: zooms to the middle, no "Open full size" link | Change it for narrow screens only |

The chart legend squares also have a 3px radius, against "8px radius
everywhere". At 12px wide an 8px radius would make them circles, so leaving them
is reasonable.

## Scanner results

The bundled detector found nothing in `src/`. On the built and rendered pages it
reported:

- **Overused font, hero label:** see D1 and D2.
- **Nested cards** (home, Credit Dragon): false positive. These are the inset
  boxes the design tokens define.
- **Line length and single-word lines:** real, minor (A5).

## What was checked

- Chrome at 1440x900 and 390x844 for every area; overflow also at 320, 768 and
  1024px.
- axe (WCAG 2.2 AA and best practices), keyboard tab order on the home page,
  zoom by keyboard, reduced motion, JavaScript off.
- `npm run check`, `npm test` (78 passed) and `npm run build` after `npm ci`.

Not checked: a real phone, real touch or pinch gestures, a screen reader, Safari
or Firefox, browser text zoom, and speed on the live site over a real network.
