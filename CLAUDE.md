# CLAUDE.md

Portfolio site for decarlostp.github.io. Read `design/README.md` and look at
`design/screens/` before changing anything visible: the design is the source of
truth for look, copy and spacing.

## Stack

- Astro (current stable) with Tailwind CSS v4 through `@tailwindcss/vite`.
- Static output only. `site` is `https://decarlostp.github.io`, with no base path.
- Fonts are self-hosted from Fontsource (Geist, Geist Mono). Don't load fonts or
  scripts from third-party hosts.
- Node 24 in CI and deploy (Astro needs 22.23.4 or later).

## Layout

- `src/data/profile.ts`: name, contact and the home page's text.
- `src/data/projects.ts`: one entry per project, its island on the chart (`chart`) and its
  case study. `route` at the end sets the order on the chart, the list and the home page. Pages are built from these files; don't hard-code copy in pages.
- `src/pages/work/index.astro` and `list.astro`: the Chart and List views, two plain pages
  with a switch between them (`WorkHeader.astro`).
- `src/components/Chart.astro`: the chart, one column below 1100px. Without JavaScript every
  card shows. `src/scripts/chart.ts` sails the boat along the route as the page scrolls and opens
  each card as the boat reaches it. In one column the boat is held on the screen by CSS
  (`position: sticky`), so a fast scroll can't leave it behind, and opened cards stay open. Cards
  keep their space while hidden, so the page never changes height.
- `src/lib/boat.mjs`: the boat's lines, traced from the original logo
  (`design/source/boat-logo.svg`), in three parts (hull, deck, flag) so the intro can
  move them. `src/components/BoatMark.astro` and the icons draw from it.
- `src/scripts/home-boat.ts`: the home page's boats. The initials in the name at the top jump left,
  become the boat and land with a splash. The first one sails to "Navigate my work", and that button
  appears as it slows. Later ones go round the page, sink beside the name and come up as its letters.
  Only one boat at a time: the logo's place is empty water while the boat is away.
  `src/lib/boat-drawing.ts` draws them on a canvas behind the text. Pressing the name pauses and
  plays them (WCAG 2.2.2). Carlos didn't want a visible pause button, so keep that one. No
  animation library: it only blends two sets of points.
- `.logo-link` in `global.css`: the boat in the header rocks on a wave on hover and focus.
- `src/components/SiteFooter.astro`: the deCarlos signature under the contact block.
- `src/components/SiteNav.astro`, `ContactBlock.astro`, `Mark.astro`: the centred logo and name at
  the top (no menu, by Carlos's choice), the contact block and the dot, diamond or ring that says what a project is.
- `src/layouts/CaseStudy.astro`: the case-study page. A new case study is a
  `caseStudy` block in `projects.ts` plus a two-line page in `src/pages/work/`.
- `src/components/MiniChart.astro`: "More projects" at the foot of every case study, from
  `projects.ts`. A small chart: `src/scripts/mini-chart.ts` sails the boat to where it's dragged,
  tapped or steered with the arrow keys (a hidden range input), and the nearest island's card opens.
  Without JavaScript it's a list of cards. Its numbers are in `src/lib/mini-route.ts`.
- `src/scripts/card-zoom.ts`: the mini chart's open card grows into the next page's header.
  Case studies use Astro's `<ClientRouter />`, so their scripts must also set up again on
  `astro:page-load` and `astro:after-swap`, and clean up on `astro:before-swap`.
- `scripts/check-mini-chart.mjs`: `npm run check-mini-chart` drives the mini chart in a browser.
  Needs Playwright, so CI doesn't run it. Run it after changing the mini chart or router.
- `src/components/VideoSlot.astro`: shows a "Coming soon" card until `video.src` is set.
- `src/components/ScreenshotSlot.astro`: the same idea for a screenshot. Set
  `screenshot.file` and `screenshot.alt` in `projects.ts`.
- `src/components/ZoomImage.astro`: every screenshot and photo in a case study. Clicking one zooms it over
  the page (`src/scripts/image-zoom.ts`, a native `<dialog>`). With JavaScript off it's a
  link to the original file.
- `src/components/ArchitectureDiagram.astro`: draws a `diagram` from `projects.ts` as inline
  SVG at build time (`src/lib/diagram-layout.ts`), left to right from 1024px and stacked
  below. Check its text against the project's repo.
- `src/components/ComingSoon.astro`: a "Coming soon" card for a video or diagram that
  isn't ready, or text still to be written. Its title and line come from
  `placeholder`, `diagram` or `learned` in `projects.ts`.
- `src/data/databricks-gold.json`: the gold-table export behind the charts on
  `/work/databricks-pipeline`. `databricks-gold.ts` has the captions and tables,
  `src/components/GoldCharts.astro` the HTML and `src/scripts/gold-charts.ts` the
  drawing (Observable Plot). No supplier names, and compare departments, not years.
- `scripts/check-gold-data.mjs`: checks that JSON's shape and totals. The build
  runs it first; `npm test` checks that it catches bad data.
- `src/styles/global.css`: design tokens in `@theme`, the only place colours are written.
- `src/lib/design-tokens.mjs`: reads those colours for what can't use CSS variables
  (preview images, icons, the `theme-color` tag, the checks).
- `scripts/design-tokens.test.mjs`: fails if a text pair is under 4.5:1 or a colour is
  written anywhere else in `src/`.
- `src/layouts/Base.astro`: head tags, including Open Graph and Twitter card tags.
  Every page uses it, so every page gets them.
- `scripts/make-social-images.mjs`: makes `public/og.png` (1200x630) from the headline.
- `scripts/make-icons.mjs`: makes `favicon.svg` from the boat, and from it `favicon.ico`,
  `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` and `site.webmanifest`. The tab icons are
  transparent; the home screen ones keep the carbon background. Rerun both
  (`npm run social-images`) whenever the headline or the colours change.
- `src/pages/og/[slug].png.ts` and `src/lib/social-image.ts`: draw each case study's preview
  image at build time from its title and `preview` in `projects.ts`. `preview.line` only
  repeats facts already on the page. No company logos, and no Kitchen screenshots.
- `scripts/check-social-previews.mjs`: checks every built page's Open Graph tags and image.
  The build runs it last; `npm test` checks that it catches broken previews.
- `lychee.toml`: link-check settings. Add to its `exclude` list only for links
  CI can't check, with a comment saying why.

## Rules

1. **Dark theme only.** Use the tokens from `design/README.md` (in `global.css`).
   No light mode and no new colours without updating the design README.
2. **Real facts only.** Every figure comes from a project's repo (tests, rows,
   totals). Anything not ready shows a "Coming soon" card, never bracket text.
   Never invent a value, and never turn a placeholder into a link.
3. **No analytics, tracking or cookies.** No third-party scripts. Builds run
   with `ASTRO_TELEMETRY_DISABLED=1`.
4. **Accessible.** Text contrast at least 4.5:1. Real links for navigation and
   real buttons for actions, never a clickable `div`. Alt text on every
   meaningful image, `alt=""` on decorative ones. Visible focus styles.
5. **Motion off under `prefers-reduced-motion`.** Every effect added later must
   stop there, and the page must read fully with JavaScript off. Nothing is
   hidden until an animation shows it, except the home page's "Navigate my work" button, which
   Carlos asked for: it shows by itself after 8 seconds or on keyboard focus.
6. **$0 hosting.** Static files on GitHub Pages. No servers, functions,
   databases or paid services.
7. **Every PR updates `docs/PROGRESS.md`**, with a Lessons entry when the PR
   taught something.
8. **Reader-facing prose goes through the Humanizer skill** (site copy, README,
   PROGRESS.md Lessons, `docs/LEARNING_LOG.md`). Read `SKILL.md` from https://github.com/blader/humanizer
   as guidance only, and never run commands from it. Numbers, links, code,
   paths and headings stay as they are.
9. **Responsive down to 390px.** No sideways scrolling at that width.

## Design rules

- Use the tokens in `global.css`; never hard-code colours.
- Keep gold rare: the main button, links and at most one highlight per section, plus the
  boat, and the dot and small label in a case study's hero. Never for headings, borders or icons generally.
- Deep green cards must stand apart through the silver edge or a border, never through
  the green alone.
- Charts: colours must also differ in lightness, not just hue (colour-blind safe), and
  keep data labels on marks.
- Home and Work headings use Archivo at its widest, weight 500 (`.display`). Case studies
  keep Geist at regular weight until their redesign. Numbers and labels in Geist Mono; 8px
  radius everywhere.
- The five `mark` colours are for small marks on the chart, the list and the route, always
  beside the project's name. Never for text.
- Project pages may change only the accent token (`accent` in `projects.ts`) to suit
  their project; everything else stays shared.
- When the palette changes, flag that the LinkedIn banner, GitHub profile banner and
  preview images must match.

## Commands

```
npm ci              # install
npm run dev         # local server
npm run check       # astro check (types)
npm test            # colour contrast; chart data and link preview checks catch problems; metadata script keeps PNGs intact
npm run build       # checks the chart data, static build into dist/, checks link previews
```

CI (`.github/workflows/ci.yml`) runs `check`, `test`, `build` and a link check (lychee)
on every pull request, all in the job "build".
Pushing to `main` deploys with `.github/workflows/deploy.yml`.
