# Progress log

Newest entry at the top. Every PR adds one. What the PRs taught is under [Lessons](#lessons).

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

Newest first. Add one whenever a PR teaches something.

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
