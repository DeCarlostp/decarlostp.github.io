# Progress log

Newest entry at the top. Every PR adds one. What the PRs taught is under [Lessons](#lessons).

## 02/01/2027 · Brief WEB-25: new case study pages

- **Three layouts.** Each project has the one that shows it best. Databricks opens on a chart of its stages
  (System), and so does Secure settlement, with a lane for each party. Bank reconciliation reads like a
  ledger. Credit Dragon and deCarlos Kitchen follow a dotted route with the boat.
- **Easier to scan.** Each page comes down to four to six one-sentence findings, most with a figure. The
  details are folded under them. Nothing was dropped except the old introductions, which repeated the page.
- **Databricks charts.** All four are in a slider. They're plain HTML now, so they show with JavaScript
  off, and Observable Plot is gone. Every share has a label, which the 01/01 review asked for (DB3).
- **Review issues closed.** My name and contact details are on every case study (A1), the empty video and phone
  cards are gone (A2, K1), and the live app has the main button (R1).
- **Finals photo.** Cropped to leave out the Westpac logo.
- Checked in headless Chromium with the new `npm run check-case-studies`: 320 to 1600px with everything
  open, keyboard, moving between pages, reduced motion and JavaScript off. `npm run check-mini-chart` passes too.
- Not checked: Safari, Firefox, a real phone or a screen reader.
- Still to do: deCarlos Kitchen screenshots with sample data, its "What I learned", the videos, and the boat on
  the LinkedIn and GitHub banners.

## 02/01/2027 · Brief WEB-24: one boat at a time, and it sinks

- **One boat.** The logo at the top is the boat, so it leaves when the boat sets sail. A faint wave
  marks its place until the trip is over.
- **Back at the name.** The boat sinks beside it, stern first, with rings and bubbles. Then P, T and
  C dip under and come up in gold, and the logo returns.
- **Phone route.** The boat no longer leaves the screen. It sails down the right edge, turns round in
  the gap above or below "Navigate my work", whichever is in view, and comes back the same way.
- **Short computer screens.** The boat passes a little higher, so it stays in view.
- Checked in headless Chromium at 320 to 1280px wide: the whole loop frame by frame, pausing,
  resizing, sideways scrolling, reduced motion and JavaScript off.
- Not checked: Safari, Firefox, a real phone or a screen reader.
- Still to do: the boat on the LinkedIn and GitHub banners, and the case study redesign.

## 01/01/2027 · Brief WEB-23: the boat launches from my name, and a mini chart

- **Top of the page.** The logo and my full name are centred. Work, About and the pause button are
  gone, on the home page and the Work pages.
- **Launch.** C, T and P light up, jump to the left and become the boat, which lands with a splash,
  steadies and sails off from beside "Carlos". The first one goes to "Navigate my work".
- **Loop.** Later boats cruise round the page, come back to my name from the right and turn into its
  letters. Soon after, the next one jumps out.
- **Pausing.** Pressing my name stops the boat, and pressing it again starts it. It works from the
  keyboard too.
- **"More projects" is a mini chart.** It replaces the carousel. The boat can be dragged along the
  route, and each project appears as the boat gets close. Islands can also be picked, the card can
  be swiped, and the arrow keys work.
- **No more project numbers** on the chart, the list or the home page's route.
- Checked in headless Chromium from 320 to 1280px: the launch and loop frame by frame, pausing by
  mouse and keyboard, resizing, fast scrolling, reduced motion, JavaScript off and the new
  `npm run check-mini-chart`.
- Not checked: Safari, Firefox, a real phone or a screen reader.
- Still to do: the boat on the LinkedIn and GitHub banners, and the case study redesign.

## 01/01/2027 · Brief WEB-22: full name in the header, a boat that keeps sailing

- **Header.** My full name sits beside the logo on every page. The home page has one "Get in
  touch", beside the headline.
- **Home page arrival.** The boat now comes out of the initials in my name, from right to left.
  "Navigate my work" appears as the boat slows down in front of it.
- **Loop.** About every 30 seconds another boat forms from left to right and cruises past, behind
  the text. A pause button in the header stops it.
- **Chart on a computer.** The islands are further apart, and the boat stays near the middle of
  the screen and eases after the scroll. Cards open at the boat's pace.
- **Chart on a phone.** The browser itself now holds the boat in place, so it can't lag or jump.
  Opened projects stay open when scrolling back up.
- **The faint numbers on the chart are gone.** They were depth readings, as on a sea chart.
- **Project carousel.** Same cards, arrows and swiping. The boat on its route replaces the dots.
- **Preview images** have the boat instead of the gold dot.
- Checked in headless Chromium from 320 to 1440px: both animations frame by frame, pausing,
  resizing, fast scrolling both ways, reduced motion, JavaScript off and the carousel checks.
- Not checked: Safari, Firefox, a real phone or a screen reader.
- Still to do: the boat on the LinkedIn and GitHub banners, and the case study redesign.

## 01/01/2027 · Brief WEB-21: the boat moves

- **Home page intro.** C, T and P draw themselves, turn into the boat and sail to "Navigate my
  work", leaving a wake that fades. It plays on arrival or reload, for about 4.5 seconds.
- **New headline.** "I build systems that handle money carefully, and I show the working."
  replaces my name. The name stays beside the logo in the header.
- **Header logo.** The boat rocks on a wave on hover or keyboard focus.
- **The chart follows the scroll.** The boat sails along the dotted route and each project opens
  as it arrives. Picking an island still works. On a phone, opened projects stay open.
- **Tab icon.** Only the boat, with no dark square. The home screen icon keeps its background.
- **No animation library.** The intro only blends one set of points into another, so a small
  script does it.
- Reduced motion turns all of this off, and the pages read fully without JavaScript.
- Checked in headless Chromium from 320 to 1440px: the intro, the chart by scroll and
  keyboard, sideways scrolling and the carousel checks.
- Not checked: Safari, Firefox, a real phone or a screen reader.
- Still to do: the boat on the link preview images and on the LinkedIn and GitHub banners.

## 01/01/2027 · Brief WEB-20: the original boat logo and the signature

- **The boat is now drawn from my original logo**, in place of the canvas sketch: header, boat
  button, chart and contact block. Its shape and line weight match the file. The flag's pink
  and blue gradient became plain gold, to stay in the palette.
- **Icons.** The browser tab and home screen icons are the boat instead of a gold dot.
- **Case studies** have the boat beside the name too.
- **Signature.** The home and Work pages end with my deCarlos signature, the compact version.
- Checked in headless Chromium at 390 and 1280px.
- Not checked: the new icon in Safari or on a phone's home screen.
- Still gold dots: the link preview images. The LinkedIn and GitHub banners also need the boat.

## 01/01/2027 · Brief WEB-19: the boat home page and the chart

- **New home page**, from the boat pathway canvas: name, boat button, what I bring with the
  projects that prove it, the Databricks project, the route, credentials, About and contact.
- **New Work page** at `/work`, with a list view at `/work/list`. The chart has five islands.
  Picking one opens its details and the boat sails over. The phone layout is one column.
- **Headings** on these pages use Archivo, self-hosted and 90KB. On the case studies, only
  "All work" changed: it opens the chart.
- **Copy checked against the case studies.** The canvas draft went further than they do in some
  places, so the site says less. deCarlos Kitchen isn't described as reading receipts with AI,
  and the settlement concept doesn't mention sealed records or a four-phase plan.
- **A few canvas lines are left out** until I confirm them for the public site.
- **The photo** is a crop of the finals photo already on the Credit Dragon page.
- **The home page's preview image** has the new line. The icons are still the gold dot.
- Checked in headless Chromium from 320 to 1280px: no sideways scrolling, the chart by
  keyboard and tap, reduced motion, and JavaScript off.
- Not checked: Safari, Firefox, a real phone or a screen reader.
- Still to do: the boat intro, the boat from the original logo file, the icons, the LinkedIn
  and GitHub banners, and the case study redesign.

## 01/01/2027 · Brief WEB-18: contact on case studies, underlined source links

The two P1 issues from the design review (`docs/reviews/impeccable-2027-01-01.md`, in #24).

- **Name and contact on every case study.** A row above "← All work" has the name (to the
  home page), Get in touch (to the contact card on the home page), LinkedIn and GitHub.
- **Source links on the Databricks page.** "CC BY 4.0" and "SOURCES.md" are underlined, so
  they no longer differ from the sentence around them by colour alone.
- Not checked: Safari, Firefox, a real phone or a screen reader.

## 01/01/2027 · Learning log: the redesign plan

- `docs/LEARNING_LOG.md` has an entry for the redesign: why it was added, what was
  decided and the new order of work. It also explains severity levels.
- It also covers the boat design going live and moving (WEB-18 to WEB-21), and
  explains merge conflicts.

## 30/12/2026 · Learning log

- **`docs/LEARNING_LOG.md`** explains the project's history for study: what changed, why, what
  was decided and what it taught, with a list of concepts. It's plain Markdown for Obsidian.
  This file stays the record of each pull request.
- Entries before today are written from the commits, pull requests and this file. Reasons the
  repo doesn't state are marked as inferred.
- Today's entry includes the first draft of the plan for the remaining work.
- The log goes through the Humanizer skill, and rule 8 in `CLAUDE.md` now says so.
- No page, script or style changed.

## 27/12/2026 · Brief WEB-17: carousel fixes

- **No "Next" button.** The cards under "More projects" are the way on. By keyboard, Tab
  reaches the next project's card and Enter opens it.
- **Fast input.** Swiping or pressing quickly no longer makes the loop jump. The arrows,
  keys, swipe and trackpad now move one position that counts up for ever
  (`src/lib/carousel-loop.ts`), so going past the last project is just one more step. Every
  press counts, and the cards pass at 14 a second at most.
- **Zoom into the page.** Clicking the front card grows its image into the next page's
  header while the page fades in. Case studies now use Astro's `<ClientRouter />`; the home
  and 404 pages still load normally. Without the View Transitions API, and with reduced
  motion, it's a short fade. On a phone the card is already most of the width, so it grows
  only a little.
- **Controls** are under the cards: previous, three dots, next.
- **Phones.** The front card is 82% of the screen with its neighbours peeking. A caption
  with the short name and one fact replaces the repeated title. At 390x844 the whole
  carousel is 343px, 41% of the screen.
- **Icons.** All made from `favicon.svg`, with a 16px and 32px `favicon.ico`, 192px and
  512px icons, a web manifest and `?v=2` on the links.
- **Checks.** `npm test` runs rapid presses and swipes against the carousel's numbers and
  checks the icons. `npm run check-carousel` does it in headless Chromium at 390, 768 and
  1280px: 10 presses each way, touch swipes, keyboard, reduced motion, the zoom and Back.
- Not checked: Safari (desktop or iOS, including the new icon), Firefox, a real phone or
  trackpad, or a screen reader.

## 27/12/2026 · Brief WEB-16: more projects at the foot of each case study

- **A project slider on every case study**, above the "Next" link. This page's card is at
  the front and the others sit behind it, turned and faded. It loops, and a new entry in
  `projects.ts` shows up without other changes.
- **Moving it:** swipe, trackpad, the arrow buttons or the arrow keys. Clicking a card
  behind brings it forward, and clicking the front one opens it.
- **Phones** (under 768px) show only the edges of the neighbouring cards.
- **Reduced motion and no JavaScript** get a flat row that scrolls.
- Cards use the preview images the build already draws at `/og/`. No new library.
- No image transition between pages: the case studies have no hero image for it to grow into.
- Checked in headless Chromium at 390, 768 and 1280px, with the keyboard, with reduced
  motion and with JavaScript off.
- Not checked: Safari, Firefox, a real phone or trackpad, or a screen reader.

## 27/12/2026 · Brief WEB-15: new look and design rules

- **New look on every page.** Carbon background, deep green cards with a silver top edge,
  gold accent, regular-weight headings, Geist Mono for labels and numbers, and 8px corners.
  The contact card is no longer white, and the green for passed results is gone: the one
  result that matters in a section is gold instead.
- **Home stat links** have no underline until you hover over them, like the links in the
  contact card.
- **One place for colours.** They're all in `global.css`. Tailwind's own palette is turned
  off, and the preview images, icons and checks read the same file.
- **Accent per project.** `accent` in `projects.ts` changes one case study and its preview
  image. No project sets it yet, so every page is gold. I tried a green one locally on the
  reconciliation page, then took it out.
- **Charts.** Single bars are silver. The contract size bands go from light to dark green.
  Hovering a bar now outlines it instead of dimming the others, which made their labels
  hard to read.
- **Preview images** are redrawn in the new colours and fonts, and so are the icons.
- **Tests.** `npm test` works out the contrast of 21 colour pairs. The lowest is 4.69:1. It
  also fails if a colour is written outside `global.css`.
- **Design rules** are in `CLAUDE.md`, and `design/README.md` has the new tokens.
- Checked in headless Chromium at 390, 768 and 1280px, on all six pages and the 404: no
  sideways scrolling, no cut-off text and no text under 4.5:1.
- Not checked: Safari, a real phone, or the new previews in LinkedIn and other apps.
- Still to do: the LinkedIn banner and the GitHub profile banner need the new colours. The
  profile banner is in another repo.

## 27/12/2026 · Brief WEB-14: a preview image for every page

- **Preview images.** Each case study has its own image for shared links, in the style of the
  home page's: "Case study" and the project's short name, the page title, one line of facts
  and the accent bar. The home image hasn't changed, and the 404 page still uses it.
- **Made by the build.** `src/pages/og/[slug].png.ts` draws one for every project with a case
  study, using satori for the layout and sharp for the PNG. The title comes from
  `projects.ts`, and so do the short name and the line, in a new `preview` field. A case
  study without that field fails the type check.
- **The lines** repeat what each page already says. The ANZ one says it's a concept design,
  not affiliated with or endorsed by ANZ. There are no logos or screenshots.
- **Head tags.** They were already on every page. Case studies now point `og:image` and its
  alt text at their own image.
- **Check.** `npm run build` ends with `scripts/check-social-previews.mjs`, so CI and the deploy
  both run it. Every page needs its tags and a 1200x630 PNG that exists, has no metadata and
  isn't cut off, and a case study can't share an image. 14 tests break a small site to show
  it catches each problem.
- `design/screens/social-previews.png` shows all six images.
- Not checked: the cards in LinkedIn, Slack, iMessage or email, which can only read the images
  once they're deployed.

## 26/12/2026 · Brief WEB-13: architecture diagrams, home stats, image zoom

- **Architecture diagrams.** `/work/databricks-pipeline` and `/work/reconciliation` have real
  diagrams in place of the "Coming soon" cards. They're inline SVG drawn at build time from
  `projects.ts`, with no library. From 1024px they run left to right, and below that the same
  content is stacked. A caption and one line per stage sit underneath, replacing the four step
  cards that said the same thing.
- **Checked against the repos** (`databricks-finance-pipeline` at `5cce4c1`,
  `data-quality-recon` at `aebe7d3`). Every number in the brief matched, and `uv run pytest`
  still passes 112 tests. Two statements didn't match, so the diagram follows the repo:
  - The engineer and analyst roles in `sql/grants.sql` are "designed, not applied on Free
    Edition". The repo says nothing runs that file.
  - Six of the nine silver rules send a row to quarantine. The other three (missing ABN, $0
    value, value under $10,000) only add a warning, and the row stays in silver.
- **The weekly job's arrows** point at bronze, silver and gold, not at Land, because the files
  are uploaded by hand.
- **Home stats.** Each figure names its project and links to its page. The $0 figure covers
  both projects, so it has two links. The reconciliation page's Results gained 40 problems
  found, 0 stored cloud keys and $0 idle cost, and the Databricks page says "$0 when idle".
- **`/work/databricks-pipeline`** now says "Runs every Sunday as a scheduled Databricks job."
- **Image zoom.** The "Open full size" link is gone. The dashboard screenshot and the Credit
  Dragon photo zoom out of their place over the dimmed, blurred page, and close with a click
  anywhere, Esc or the close button. It's a native `<dialog>` and a small script. With reduced
  motion it only fades, and with JavaScript off the image links to the original file.
- Checked in headless Chromium at 390, 768, 1024 and 1280px: no sideways scrolling and no
  diagram text outside its box. The zoom was tested by mouse, tap, keyboard and pinch.
- Not checked: Safari, or a real phone.

## 26/12/2026 · Brief WEB-12: Databricks job status

- **Home tile.** The Databricks note said "scheduled job in progress". It now says "Pipeline
  and dashboard done, job scheduled weekly". `status` in `projects.ts` has the same text.
- **The job.** `finpipe weekly` is scheduled for Sundays at 16:00 Brisbane time. Its first
  run, started by hand on 23/12/2026, finished with all four tasks green. Both facts match
  the `databricks-finance-pipeline` README.
- **`/work/databricks-pipeline`.** No change. The page doesn't mention the job and has no
  "What's next" list.

## 24/12/2026 · Brief WEB-11: Kitchen "What it is" text

- **`/work/decarlos-kitchen`.** The "What it is" paragraph is now my own text, exactly as I
  wrote it, without the Humanizer pass.
- **Rest of the page.** The new text says the cookbook and receipt scanning are being built.
  The line above "What's next" said everything there was "Planned, not built yet", so it now
  separates those two from the rest. The list itself is unchanged.
- **Home tile.** Kitchen's note now says the cookbook and receipt scanning are in progress,
  instead of "planning in progress".
- Checked in a headless browser at 390px and 1280px: no sideways scrolling.

## 24/12/2026 · Brief WEB-10: ANZ escrow case study

- **`/work/anz-escrow`.** The case study for my concept design from the ANZ Cyber Crime
  Challenge 2026: the challenge, the problem, the idea, five stages, design principles,
  trade-offs, what's next and what I learned. Facts come from the brief. It's text only,
  with no images or logos.
- **A proposal, not a system.** The heading is "How it would work", the status is "Concept
  design, in progress", and there's no Results section because nothing has been measured.
  The line saying it isn't affiliated with or endorsed by ANZ is under the intro.
- **Title.** "Stopping payment redirection in property settlements" is now "A settlement flow
  designed to stop payment redirection", since a concept hasn't stopped anything yet.
- **Placeholders.** The demo video and the architecture diagram are "Coming soon" cards
  (`ComingSoon.astro`). Every bracket placeholder on the other pages is now the same card:
  the videos, the two architecture diagrams, the Kitchen screenshots and Kitchen's "What I
  learned". The diagram brackets used to sit at the end of a paragraph; they're now cards
  under it. The Kitchen screenshots have no captions until the images arrive.
- **Layout.** Case studies can now have a disclaimer, a background section, an idea section,
  steps with an explanation (these stack in one column) and their own headings for the steps
  and decisions. Results are optional.
- **"What I learned"** went in exactly as I wrote it, without the Humanizer pass.
- **Home tile.** ANZ links to the new page, and its note says "Concept design, in progress".
  Its slug changed from `settlement-security` to `anz-escrow`.
- Checked in a headless browser at 390px and 1280px: no sideways scrolling. No page in
  the built site has bracket text. The Databricks page's "Next" link now goes to this page.

## 23/12/2026 · Brief WEB-9: deCarlos Kitchen case study

- **`/work/decarlos-kitchen`.** Same layout as the other case studies: what it is, how it
  works, decisions, design, results, screens, what's next and what I learned. Facts come from
  the private `decarlos-kitchen` repo, read only, at `main` (`2b95d6a`, step 7). The
  `cookbook` branch isn't merged, so the page doesn't count the cookbook as built.
- **Only what works.** Stock, the shopping list and food matching run on real data. The page
  says the other screens are built but still show sample data. Receipts, planning, macros and
  AI in the app are under "What's next", marked "Planned, not built yet". The app makes no AI
  calls yet. The page says AI was used to build it (Claude Code), and where it's planned.
- **Figures.** 51 tests: `npx vitest run` on a copy of `main` after `vite build` (the repo
  itself wasn't touched). 14 migrations in `migrations/` on `main`. 1,801 AFCD rows, from the
  header of migration 0011.
- **Privacy.** No app URL, no worker, database, Access team or account names, no link to the
  repo, and no personal data. The built site was searched for those names.
- **Placeholders.** The demo video, three phone screenshots with their captions, and "What I
  learned".
- **Layout.** Case studies can now have several screenshots side by side (`screenshots`,
  with a portrait "phone" placeholder), a "What's next" list, a heading for the spotlights
  section, and a note under "Links" when there's no public link.
- **Home tile.** Kitchen links to the new page. Its note says it's private, that stock and the
  shopping list work, and that planning is in progress.
- Checked in a headless browser at 390px and 1280px: no sideways scrolling.

## 23/12/2026 · Brief WEB-8: dashboard screenshot quality

- **The cause.** `npm run strip-photo-metadata` passed `quality: 90` for every format. For a
  PNG, that makes sharp write a 256-colour palette, so `full_dashboard.png` had lost colours.
  PNGs are now written lossless and in full colour; JPEG and WebP stay at quality 90.
  `npm test` strips an RGB and an RGBA PNG and compares every pixel. With the old setting
  put back, both tests fail.
- **The image.** `full_dashboard.png` is again the full-colour file from the
  `databricks-finance-pipeline` repo (`docs/images/`), byte for byte: 2993x1513, RGBA,
  313 kB. The metadata check passes on it.
- **`ScreenshotSlot.astro`.** Screenshots are now WebP at quality 90 (Astro's default is
  80), in widths up to 2400. The image and an "Open full size" line under it are one link to
  the original PNG, so it's a single stop for the Tab key.
  - A 390px phone at 3x loads the 1200 px file and a desktop at 2x the 1600 px file, both
    enough for the size shown. The 2000 and 2400 px files are for denser screens or browser
    zoom.
- **Credit Dragon photo.** Not affected. It's a JPEG, so it never got a palette: 225,646
  colours, 3840x2160, quality 90. The file is unchanged.
- Checked in a headless browser at 390px and 1280px: the link works by keyboard with a
  visible focus ring, it opens the 2993 px PNG, and nothing scrolls sideways.

## 23/12/2026 · Brief WEB-7: Databricks dashboard screenshot

- **`/work/databricks-pipeline`.** The dashboard screenshot replaces its placeholder. The
  image is `full_dashboard.png` from the `databricks-finance-pipeline` repo (PR #4,
  `docs/images/`), and its alt text gives the dashboard's headline figures.
- The design README no longer lists the dashboard screenshot as a placeholder.
- The screenshot's metadata is stripped with `npm run strip-photo-metadata`. CI caught it:
  screenshots go through the same check as photos.

## 22/12/2026 · Brief WEB-6: About text, one sentence

- **About.** "especially in banking" is now "especially where people's money and personal
  information are involved". The rest of the text is unchanged, and the new wording went in
  exactly as I wrote it, without the Humanizer pass.

## 22/12/2026 · Brief WEB-5: About text and the Credit Dragon lesson

- **About.** The About tile on the home page now has my own text in place of the placeholder.
- **`/work/credit-dragon`.** "What I learned" is filled in, also in my own words.
- Both texts went in exactly as I wrote them, without the usual Humanizer pass.
- The design README no longer lists them as placeholders. The videos,
  architecture diagrams and dashboard screenshot are still to come.

## 22/12/2026 · Brief WEB-4: Databricks case study and interactive charts

- **`/work/databricks-pipeline`.** Same layout as the other case studies, with placeholders
  for the video, the architecture diagram and the dashboard screenshot. Facts come from the
  `databricks-finance-pipeline` repo, including its open PR #4 (`p1-d-governance`, read at
  `10458d0`). The page doesn't mention the scheduled job. It also leaves out the ABN mask
  and the governance notebook, because they haven't run in Databricks yet.
- **Four charts**, the same four as the Databricks dashboard: net value, value by contract
  size, limited tender share and top 10 supplier share. Observable Plot draws them in the
  browser. The library is about 125 kB gzipped and loads only when a chart comes near the
  screen, from our own site. There's a tooltip on hover or tap, and no animation.
  - The contract size chart shows shares of each department's value. In dollars, Energy's
    bar would be too short to see next to Housing's.
  - Each chart has a caption and a data table. With JavaScript off, or if a script fails to
    load, the table is open and the empty chart is hidden.
  - The limited tender chart says 453 of 8,191 contracts publish a method. DASHBOARD.md
    says 456 of 8,579. Both are right: 456 counts raw rows, and 453 counts contracts in
    silver, after quarantine.
- **`databricks-gold.json`** holds the values from the 21/12/2026 run, to be confirmed by
  regenerating them on the Mac. `npm run check-data` runs at the start of every build, in
  CI and in the deploy. It checks the shape, rejects any extra field, and checks the totals
  to the cent. `npm test` breaks a copy in 12 ways and expects each one to be caught.
  - Size bands leave out credits and $0 rows, and the JSON has no field for those. The
    check holds what's left over per department: Environment 85 contracts and
    -$120,954.00, Energy 2 contracts and -$83,989.90, Housing and Police nothing. These
    come from subtracting the brief's own numbers, so confirm them against gold's `Credit`
    and `Value not stated` bands.
- **Home.** The Databricks tile links to the page. It shows 8,191 silver rows and 4 gold
  tables, and says "Pipeline and dashboard done, scheduled job in progress".
- `ScreenshotSlot.astro` shows a placeholder until `screenshot.file` is set in
  `projects.ts`. The build fails if the file is missing or has no alt text.
- The design README has the size band colours and the chart rules.
- Checked in a headless browser: no sideways scroll at 390px, no overlapping chart labels,
  tooltips by mouse and tap, JavaScript off, chart scripts blocked, and no request to
  another site. `astro check` has 0 errors.
- Next: regenerate the JSON on the Mac, then add the dashboard screenshot, the diagram and
  the video.

## 20/12/2026 · Credit Dragon: photo from the finals

- "From the finals" on `/work/credit-dragon` now shows one photo of me presenting, with alt
  text and the caption "Presenting Credit Dragon at the finals, 20 Nov 2026".
- The photo was uploaded from a phone. `npm run strip-photo-metadata` removed its EXIF, XMP
  and IPTC data, and `--check` passes. The upload commit was replaced with the cleaned one,
  so the original file isn't in the branch history. Renamed to `finals-presenting.jpg`.
- With a single photo the section is full width; two or more go back to two columns.
  Astro builds 480, 800 and 1200 px WebP versions (16 to 57 kB) from the 1.1 MB original.
- Dependabot PR #5 (TypeScript 6 to 7) fails `npm ci`: `@astrojs/check` 0.9.12 only accepts
  TypeScript 5 or 6 as a peer. `dependabot.yml` now skips TypeScript major versions until
  `@astrojs/check` supports 7.
- Checked: `astro check` (0 errors), build, no sideways scroll at 390px.

## 20/12/2026 · Brief WEB-3: real profile details and the Credit Dragon case study

- **Profile.** `profile.ts` now has the real name, email (a `mailto:` link), LinkedIn URL and
  the full degree: Bachelor of Information Technology (Networks and Cybersecurity), Griffith
  University, Gold Coast, 120 of 240 credit points, graduating June 2028. The About tile
  lists three achievements: the International Academic Merit Scholarship (2026), finalist
  in the Westpac Innovation & Coding Competition 2026, and the Diploma of IT (Business
  Analysis) from Mindroom Innovation, which gave 80 credit points of advanced standing. The
  About text is still a placeholder. No phone number, address, student ID, date of birth or
  scholarship value is on the site.
- **LinkedIn card.** `LinkedInCard.astro` is our own card under the contact card: initials,
  name, "IT student · Networks and Cybersecurity", Griffith University and a "View on
  LinkedIn" link styled as a button. Nothing loads from linkedin.com (checked in a headless
  browser: every request went to the site itself). With a real LinkedIn link on the site,
  CI's LinkedIn-only link step no longer needs `failIfEmpty: false`, so it's gone.
- **`/work/credit-dragon`.** Same case-study layout as `/work/reconciliation`, with a demo
  video placeholder. Facts come from the team's judges' guide. The page says finalist and
  nothing about a prize, says it's a team project, and the "My part" list is exactly what I
  did. Westpac is named in text only, with no logo or brand assets.
  - The layout gained optional sections that the reconciliation page doesn't use: "My part",
    "Up close" (Fair Price Check with its worked example, and Open Doors) and a photo
    section. The "Runs on" and "The problem" labels can be renamed per project; this page
    uses "Data" and "The idea".
  - The home page's Westpac tile is now "Credit Dragon", links to the case study and shows a
    "Finalist" badge. Its slug changed from `credit-score` to `credit-dragon`.
  - "What I learned" is a placeholder for now.
  - Two decision cards now use the judges' guide's wording. "No brand promoted": the Fair
    Price Check compares bills with an Australian average and never names a provider.
    "Westpac only acts on Westpac": we never change another company's contract or billing
    date, and the fix is always a Westpac account or setting.
- **Photos from the finals.** The section reads photos from `src/assets/credit-dragon/` and
  stays hidden while the folder is empty, as it is now. Astro's `<Image>` resizes each one
  (480, 800, 1200 px), serves WebP and lazy-loads it. The build fails if a photo has no alt
  text in `projects.ts`. A photo can also have a caption, shown under it.
  `npm run strip-photo-metadata` removes EXIF (GPS included), XMP and IPTC, turning the photo upright first so the orientation tag isn't needed. CI runs it with
  `--check`. Tested with a JPEG carrying a camera tag and GPS: the check failed, the strip
  removed both, the check then passed, and the build made four WebP sizes. The test photo
  isn't committed. `sharp` is now a direct dev dependency, at the version Astro already used.
- Checked: `astro check` (0 errors), build, no sideways scroll at 390px on the home page or
  the new page.
- Next: the About text, the demo video, photos from the finals, then the Databricks case
  study.

## 20/12/2026 · Brief WEB-2b: protect main and useful extras (redone onto main)

- This PR replaces #3. #3 was stacked on the WEB-2 branch, and after #2 was merged it went
  into that branch instead of `main`, so none of it reached the live site. This branch
  starts from `main` and carries the same changes as one commit, including the LinkedIn
  and cold-start tweaks to the link check.

- **Ruleset "protect-main": set up by hand in Settings.** The GitHub API refused to create
  it from here (HTTP 403, "Write access to this GitHub API path is not permitted through
  this proxy"). Checked through the API afterwards: active on the default branch, no
  bypass list, pull request required (0 approvals), status check "build" required, force
  pushes and deletion blocked.
- **Social preview.** Every page now has Open Graph and Twitter card tags: title,
  description, URL and a 1200x630 image with alt text. Case studies use `og:type` article.
  `public/og.png` is the home page headline in Geist on the dark background, with no photo
  or logo. `scripts/make-social-images.mjs` (`npm run social-images`) renders it from
  `profile.ts`, along with `apple-touch-icon.png` and `favicon.ico`.
- **Sitemap and robots.txt.** `@astrojs/sitemap` writes `sitemap-index.xml`, leaving out
  the 404 page. `robots.txt` is a small endpoint that allows everything and points at the
  sitemap.
- **Link check.** After the build, the "build" job runs lychee (`lycheeverse/lychee-action@v2`)
  over every page in `dist/`. Internal links and `#anchors` are checked as files, and
  external links over the network. Settings are in `lychee.toml`. The only exclusion is the
  site's own `https://decarlostp.github.io` URLs, because on a PR the live site doesn't have
  the new pages yet. The same pages are checked locally in `dist/`.
  - Tested by breaking a link and an anchor in a copy of `dist/`: lychee reported both.
  - External links couldn't be checked from this session's sandbox, so the first CI run on
    this PR is the real test of those.
  - LinkedIn answers checkers with status 999, so a real profile link would fail the check.
    lychee can't accept a status for one host only, so the main pass skips linkedin.com
    and a second, LinkedIn-only step accepts 999. Because LinkedIn sends 999 for missing
    pages too, that step only catches typos in the domain or connection failures. Check a
    new LinkedIn link by hand.
  - External links get a 45-second timeout and 3 retries 10 seconds apart, so a cold start
    on the Cloud Run app doesn't fail the build.
- **Dependabot.** `.github/dependabot.yml`: weekly, npm and GitHub Actions, one grouped PR
  each.
- **README.** It covers what the site is, how to run it, where the content lives and that
  `design/` is the reference.
- Next: fill in the placeholders, record the walkthrough video, then the Databricks
  case study.

## 20/12/2026 · Brief WEB-2: site skeleton, home and Project 2 page

- Astro 7 with Tailwind 4, static output, `site` set to https://decarlostp.github.io.
  Geist and Geist Mono are self-hosted from Fontsource, so no request goes to Google Fonts.
- `src/data/profile.ts` and `src/data/projects.ts` hold the content. The home page and
  the case study are built from them. Unknowns show as `[PLACEHOLDERS]`, and a
  placeholder email or LinkedIn is plain text, not a link.
- Home page follows design B (bento): headline, five project tiles, four figures, About
  tile with the degree progress bar, and the light contact card.
  - Reconciliation links to its case study. Databricks and ANZ say "Case study coming
    soon" and don't link anywhere. Westpac links to the team repo on GitHub and is
    labelled a team project. deCarlos Kitchen has no link.
- `/work/reconciliation`: the case-study layout, with a video slot that shows a
  placeholder until `video.src` is set in `projects.ts`. The "Next" link points to the
  Databricks project, which has no page yet, so it says so and links back to all work.
- Changed from the mockup, to match the repos:
  - Tests on the reconciliation tool: **112**, not 118. That's what `uv run pytest`
    collects on `data-quality-recon` main today.
  - The first "What I learned" point now says what happened: the sample dates had been
    moved to hide a Thursday payment posting on Monday. The third point ("every choice
    above has a decision record") wasn't true, since the formula and keyless-deploy
    choices aren't in DECISIONS.md. It now describes the PR #3 lesson about CI blocking
    a merge.
  - The video caption reads "[VIDEO OF YOU EXPLAINING THE SOLUTION, ABOUT 2 MIN]", because
    the video doesn't exist yet.
- Checked against the repos: the reconciliation lines ($2,500,000.00, −$71,515.70,
  +$25,427.15, $0.00) and 154 matched / 10 to look into come from `dq-recon data/sample`.
  8,579 rows is in the Databricks PROGRESS.md; the 9 silver rules are on its open silver
  branch.
- Contrast: muted text on tiles is 7.0:1, accent links on the page 5.4:1, green 8.9:1.
- No horizontal scroll at 390px on either page (checked with a headless browser).
- CI (`ci.yml`): job "build" runs `astro check` and `astro build` on every PR.
  Deploy (`deploy.yml`): `withastro/action@v6` and `actions/deploy-pages@v5` on push to main.
- Astro's build-time telemetry is turned off in both workflows. `npm audit` reports a
  moderate advisory in `css-what` through Astro's `svgo`. It only runs at build time,
  and the suggested fix is a downgrade to Astro 5, so it's left for now.
- Added `.claude/settings.json` to turn off the automatic attribution lines.
- No motion yet.
- Next: fill in the placeholders, record the walkthrough video, then the Databricks
  case study.

## Lessons

- **WEB-25: layered styles lose to unlayered ones.** Tailwind's classes sit in a CSS layer, so a plain
  `.case p { margin: 0 }` in another file beat `mt-2` on the same paragraph. The case study styles set
  those margins themselves.

- **WEB-22: on a phone, let the browser hold what should stay on the screen.** A phone scrolls
  the page without waiting for JavaScript, so a boat moved by a script was always catching up. It
  also jumped whenever the address bar slid away, because that counts as a resize. With
  `position: sticky` there's nothing to catch up.

- **WEB-21: content that opens on scroll must not change the page's height.** If a card takes up
  space only once it opens, the page grows while it's being scrolled and the boat's position
  jumps. Each card now keeps its space and only fades in.

- **WEB-19: closing one card moves the next.** On a phone each island's card opens in the page,
  so closing the one above pulled the tapped island off screen. The script measures the island
  before and after, and scrolls by the difference.

- **WEB-17: two owners of one position will fight.** The old loop let the browser animate the
  scroll while the script moved the scroll to re-centre the cards. A quick second press
  landed in the middle of that and the row jumped. Now one number says where the carousel
  is and the cards are drawn from it.
- **WEB-17: a client router changes when scripts run.** After going Back to the Databricks
  page the charts stayed hidden, because neither script ran again without a page load. Any
  script on a case study now sets up after each page swap and cleans up before the next.

- **WEB-16: transforms move scroll-snap points.** Snapping follows an element's transformed
  box, so turning the slide itself would shift where it stops. The slide stays still and
  the card inside it turns.
- **WEB-16: a loop doesn't need copied cards.** CSS `order` rotates the slides to keep the
  front one in the middle, so each link exists once. The Tab order still starts at the
  current project.

Newest first. Add one whenever a PR teaches something.

- **WEB-15: Tailwind drops tokens it can't see being used.** The size bands are only named
  inside a script, so four of the five colours never reached the page and those bars came
  out white. Types, tests and the build all passed. `@theme static` keeps every token.
- **WEB-15: a search for "headline" finds the first one.** The home preview image read the
  headline with a pattern, and the LinkedIn card had since added its own `headline` higher
  up in the file. The redrawn image had the wrong sentence at the right size, so the preview
  check passed it. The script now imports the profile instead of searching its text.

- **WEB-14: the right size doesn't mean the right picture.** The first images were 1200x630 PNGs
  and passed every check, but the title ran off the side and the bottom row was missing.
  satori adds padding to the outside of a box unless it's told `border-box`. I only saw it by
  opening them. The check now also looks for anything in the margins and for the blue bar.
- **WEB-13: a design file isn't a running feature.** The grants file is in the repo and has a
  test, so listing its roles beside the lineage and the column mask looked right. Its first
  comment says no notebook runs it. A diagram makes everything in it look live, so it has to
  say which parts aren't.
- **WEB-13: check the test before the page.** The first pinch test said zooming didn't work.
  Sending real two-finger touches, with the image open and closed, showed the page was fine
  and the simulated gesture had done nothing.
- **WEB-10: a template can make a claim by itself.** The case-study layout had fixed "Stack",
  "Results" and "How it works" headings, which suit something that's running. For a concept
  they would have suggested a built system even with careful copy, so they're now optional or
  can be renamed.
- **WEB-9: describe the main branch, not the working copy.** The kitchen repo had a newer
  branch checked out, with a cookbook that isn't merged or live. Reading `origin/main` with
  `git show` kept the page to what's deployed, and running the tests in a copy left the
  private repo untouched.
- **WEB-8: the same option can mean different things per format.** In sharp, `quality: 90` on
  a JPEG is mild compression. On a PNG it turns on a 256-colour palette. The metadata check
  passed, because it only looked for metadata. A script that rewrites images also needs a
  test that the picture is the same afterwards.
- **WEB-8: measure each fix by itself.** The palette was a real bug, but at the sizes the page
  serves, the WebP compression and the shrinking cost far more detail than the palette did.
  Fixing the PNG alone would hardly have shown. For small text, the link to the original
  helps most.

- **WEB-4: a total can only be checked if the data says what was left out.** The size bands
  don't add up to the department totals, because credits and $0 rows aren't in them. A
  check for "roughly equal" would also accept a typo. Writing down the exact leftover for
  each department means a one-cent change is caught.
- **WEB-4: the nearest bar isn't always the one under the pointer.** Picking the nearest
  middle, as chart tooltips often do, can choose a thin segment while the pointer is on
  the wide one beside it. The tooltip now looks up which segment covers the pointer.
- **WEB-4: start from the version that works without JavaScript.** The page ships with the
  tables open, and a script swaps in the charts. If that script never loads, the reader
  still has the numbers.

- **Photo: a dependency bot doesn't read peer ranges.** Dependabot proposed TypeScript 7
  while `@astrojs/check` still pins 5 or 6, so `npm ci` failed before any check ran. An
  `ignore` rule for that major version keeps the weekly PR useful.

- **WEB-3: Astro's `<Image>` makes one format; `<Picture>` makes several.** `formats` is a
  `<Picture>` prop, so `<Image>` gets a single `format`, here WebP.
- **WEB-3: a worked example needs the full width.** The Fair Price Check figures wrapped
  onto extra lines in a half-width card. Putting the "Up close" cards in one column fixed it.
  A screenshot showed it; the build didn't.

- **WEB-2b: a page rendered with `setContent` can't load `file://` fonts.** The first
  preview image quietly fell back to a system font. Inlining the font as a data URL fixed
  it. Look at a generated image before you commit it.
- **WEB-2b: a stacked PR merges into the branch it was stacked on.** GitHub moves a PR to
  `main` only when its base branch is deleted. #2 was merged but its branch was kept, so
  #3 merged into a branch the site never deploys from. Squash-merging #2 also meant that
  branch could no longer merge cleanly into `main`. Turning on "Automatically delete head
  branches" fixes the first part. Better still, start each brief from `main` once the
  previous PR has merged.
- **WEB-2b: a status code that always means "denied" tells you nothing.** LinkedIn's 999
  covers live and dead pages alike. Accepting it keeps the build honest about what it
  can check, but a new LinkedIn link still needs a look by hand.
- **WEB-2b: test that the checker fails.** A link checker that passes proves nothing until
  it has caught a broken link. Breaking one on purpose showed the internal checks work.

- **WEB-2: check a mockup's numbers against the repo.** The design said 118 tests; the
  repo has 112. A figure in a mockup is a guess until a test run or log backs it.
- **WEB-2: a link needs a destination.** Three tiles in the mockup were links to `#`.
  A tile with nowhere to go is now a plain card, so a keyboard or screen-reader user
  never lands on a dead link.
- **WEB-2: Tailwind v4 orders variants by breakpoint, not by class order.** An arbitrary
  `min-[860px]:` variant came out before `sm:`, so the four-step row stayed at two
  columns on desktop. Mixing arbitrary and named breakpoints on one property needs a
  screenshot to confirm.
