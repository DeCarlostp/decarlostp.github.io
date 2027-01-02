# Design reference

Mockups for the portfolio site, made on a design canvas. They are the
reference for the build, not production code.

The home page and the Work pages changed in WEB-19. Their source is the boat pathway
canvas, and `screens/web-19-*.png` show the build. Case studies still have the WEB-15 look
(`screens/web-15-case-study.png`) until their redesign. The older mockups below are
still the reference for layout and copy, but not for colour, weight or radius.

## What to build

- **Home page** (`screens/web-19-home.png`, `web-19-home-phone.png`). The headline
  beside the boat button and quick facts, then What I bring, the featured project, the
  route, credentials, About and the contact block.
- **The work** (`screens/web-19-chart.png`, `web-19-chart-phone.png`, `web-19-list.png`).
  Five islands down a dotted route, or the same five as rows.
- The bento home page (`home-b-bento.*`, `web-15-home.png`) is the old one.
- **Project pages: the case-study layout** (`screens/project-page-part-1.png`,
  `screens/project-page-part-2.png`, `source/project-page.dc.html`).
  Header and facts, a video slot near the top, then The problem, How it
  works, Decisions, Results, What I learned, and "More projects".
- Direction A (`home-a-case-studies.*`) was the alternative home page. Keep
  it for reference only; its calmer project rows may be reused later.

The `.dc.html` files are canvas sources: read them for exact copy, sizes,
spacing and colours. They need the canvas runtime to render, so use the
PNGs to see them.

## Tokens

The values live in `src/styles/global.css` and nowhere else. `npm test` fails if a
colour is written in another file under `src/`, or if a pair below drops under 4.5:1.

| Token | Value | Use |
|---|---|---|
| `bg` (carbon) | `#121413` | page, inset boxes inside a card, text on gold |
| `card` (deep green) | `#0C1712` | cards |
| `silver` | `#C4C9CE` | a card's 2px top edge, muted text, single-series bars |
| `label` | `#9AA19D` | small labels and notes |
| `text` | `#F4F4F2` | headings, body text, focus outline |
| `accent` (gold) | `#C9A54C`, hover `#E2C36F` | main button, links, one highlight per section |
| `line` | `#2A2E2B` | dividers, the other three sides of a card, chart tooltip |
| `outline` | `#3A3F3C` | outlined buttons, badges, progress track |
| `mark-1` to `mark-5` | `#E0885A` `#6FB3A8` `#D0705E` `#8FA8DE` `#93BF74` | one per project, in route order, on small marks only |
| `band-1` to `band-5` | `#E3EFE7` `#B4D1BE` `#86B097` `#619273` `#497758` | contract size in charts, smallest to largest |

- **Accent per project.** `accent` in `projects.ts` changes `--accent` on that case study
  and its preview image. The hover shade follows from it. No project sets one yet.
- **Case study hero.** A 13px uppercase mono label in gold, the headline,
  silver intro text, a gold main button and an outlined second one. Case studies use
  their kicker as the label.
- **Stat cards.** Card with the silver edge and a mono number. One per section is gold.
- Home and Work headings: **Archivo** at width 125, weight 500. Home headline 50px / 1.08 (34-38px on a
  phone), page title 56px, section headings 36px (28px on a phone).
- Type: **Geist** for text, **Geist Mono** for labels, numbers and stats. Case study headings are
  weight 400: headline 64px / 1.05 / -0.035em, h2 22-28px. Body 15-20px / 1.5-1.6.
  Text inside diagrams stays in Geist, because the boxes are measured for it.
- Radius: 8px for every box, button and badge. Dots and flow stages are circles, and a
  bar's ends are 4px.
- Content width 1280px with 72px gutters (home and Work), 1080px with 32px (project pages).
- Dark theme only. Text contrast at least 4.5:1.

## The chart

- An island is a button: its mark, name and one-line result, always visible. The
  contour lines are decoration.
- Marks differ by shape as well as colour: dot for built and running, diamond for a team
  project, ring for a concept.
- The boat follows the dotted route as the page scrolls, close to the middle of the screen, with
  a wake behind it. The part already sailed is a solid line. Islands are 560px apart, so each
  project gets its own stretch of scrolling.
- A details card opens beside its island at the pace of the boat, one at a time. Picking an
  island scrolls the page there.
- Under `prefers-reduced-motion` the boat is only ever at an island, with no wake. Without
  JavaScript all five cards show.
- Below 1100px: one column, a straight route on the left and the boat held 42% down the screen.
  A card opens under its island as it comes up, and stays open. With reduced motion all five show.

## "More projects" on the case studies

- A small version of the chart: five islands either side of the dotted route, with the boat on it.
  Island names show from 860px. On a phone the islands have only their marks.
- The boat starts at the project being read. Once the chart is on screen, it sails to the next one.
- Dragging the boat opens each project's card as it gets close. Picking an island, swiping the card
  and the arrow keys work too. One card at a time, in the same place, so the page never changes
  height.
- No project numbers here, on the chart or in the list.

## The boat and the signature

- **Top of the page:** the logo and the full name, centred, in Archivo. No menu and no buttons.
- **Arrival** (home page): C, T and P light up in the name, jump to the left and turn into the boat.
  It drops into the water beside "Carlos" with a splash and rings, steadies, and sails to "Navigate
  my work", which appears as the boat slows down and then glows. It plays on a visit or a reload,
  not on Back or from another page of the site.
- **One boat at a time:** the logo is the boat, so while it's away only a faint wave marks its place.
- **Loop:** the next boats launch the same way, cruise round the page and come back to the name from
  the right. There the boat sinks stern first, with rings and bubbles. P, T and C dip under their own
  line and come up in gold, one after the other, and the logo returns. Shortly after, it jumps again.
- **On a phone** the boat stays on the screen: under the name, down the right edge, along the lowest
  gap between two rows that's in view, round, and back the same way.
  Further down the page a boat crosses the nearest gap between two sections. Boats stay behind the
  text and leave a wake that fades.
- **Pausing:** pressing the name, or Enter on it from the keyboard, stops the boats and dims the logo.
  Pressing it again plays them.
- None of this runs under `prefers-reduced-motion`.
- **Header logo:** on hover or focus the boat rocks, a wave passes under it and the flag moves.
- The boat is the original logo (`source/boat-logo.svg`) as single gold lines: no gradient and
  no fills. 13 wide on the logo's own scale, 16 under 40px, 22 in the icons.
- The deCarlos signature, 240px wide in silver, closes the home and Work pages.

## Charts

- One measure per chart. Single-series bars are silver; size bands use the
  green scale above, light for small contracts to dark for $10M and over, so they differ
  in lightness as well as colour.
- Bars are horizontal and 20px thick, with the name and a note above each bar
  and the number at its end. Text is never in a series colour. Text on a band is
  the page background colour, except on the darkest, where it is Text.
- Every chart has a visible caption, a hover or tap tooltip and a data table. The bar the
  tooltip is about gets an outline. The others aren't dimmed, so their labels stay readable.
  With JavaScript off, only the caption and the table show.
- No animation.

## Architecture diagrams

- Inline SVG in the site's tokens: a card, `bg` boxes with an `outline` border, `label`
  arrows and a silver dot before each stage name. Results sit in small boxes at the foot
  of a stage, with at most one in the accent colour.
- Full width under the "How it works" heading, then a caption, then one line per stage.
  That list replaces the step cards in the mockup.
- Left to right from 1024px. Below that, the same content stacked top to bottom.

## Image zoom

- Clicking or tapping a screenshot or photo zooms it from its place to the middle of the
  screen (320ms), over the page dimmed to 65% and blurred by 16px. There's no "Open full
  size" link.
- A click anywhere, Esc or the close button (44px, top right) zooms it back. Under
  `prefers-reduced-motion` it only fades.

## More projects

- At the foot of every case study, and the way to the next project: one card per project,
  with its link preview image, in portfolio order starting with the current one and looping.
- The front card is flat, with a gold edge under the silver one. The others sit behind it,
  turned, smaller and faded.
- Under the cards, centred: previous arrow, three dots, next arrow. The middle dot is gold
  and bigger and stands for the card in front; the other two stand for its neighbours.
  Arrows are 44px with a silver outline, 8px radius and a gold focus ring.
- Below 768px the front card is 82% of the screen with about 8% of each neighbour showing,
  barely turned. The title under the image gives way to one caption in 14px Geist: the
  short name and its key fact (`preview.caption` in `projects.ts`).
- Swipe, trackpad, mouse drag, the arrow buttons or the arrow keys move it, one project a
  press. A click on a card behind brings it forward; a click on the front card opens the page.
- Opening the front card grows its image into the next page's header (View Transitions API,
  420ms, the image zoom's easing) while the page fades in under it. Without the API, under
  `prefers-reduced-motion` and for every other move between case studies, it only fades.
- Under `prefers-reduced-motion`, and without JavaScript, it's a flat row that scrolls.

## Icons

- The gold boat, drawn heavier than the logo so it shows at 16px. `npm run social-images` makes `favicon.svg` from the tokens, and
  every other icon and `site.webmanifest` from that SVG (`scripts/make-icons.mjs`).
- Tab icons have no background. Home screen and manifest icons keep the carbon square,
  because iPhones fill a transparent icon with black. Icon links carry `?v=4`: raise it when
  an icon changes.

## Link preview images

- 1200x630, on `bg` with 80px and 88px padding (`screens/social-previews.png`).
- The gold boat and a 22px uppercase mono label at the top, the title at 72px / 1.08 / 400 in
  `text`, then a 24px silver line beside a 140px bar half filled with the accent.
- Text only: no logos and no screenshots.

## Content rules

- Every figure is real and comes from a project's repo (tests, rows,
  reconciliation totals). Never invent a value.
- Anything not ready yet shows a "Coming soon" card (a badge, a title and one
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
