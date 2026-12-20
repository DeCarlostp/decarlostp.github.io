# Progress log

Newest entry at the top. Every PR adds one. What the PRs taught is under [Lessons](#lessons).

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

Newest first. Add one whenever a PR teaches something.

- **WEB-2: check a mockup's numbers against the repo.** The design said 118 tests; the
  repo has 112. A figure in a mockup is a guess until a test run or log backs it.
- **WEB-2: a link needs a destination.** Three tiles in the mockup were links to `#`.
  A tile with nowhere to go is now a plain card, so a keyboard or screen-reader user
  never lands on a dead link.
- **WEB-2: Tailwind v4 orders variants by breakpoint, not by class order.** An arbitrary
  `min-[860px]:` variant came out before `sm:`, so the four-step row stayed at two
  columns on desktop. Mixing arbitrary and named breakpoints on one property needs a
  screenshot to confirm.
