# decarlostp.github.io

My portfolio site: https://decarlostp.github.io

It shows the projects I've built in cloud, data and security. The home
page says what I do, and `/work` puts the five projects on a chart, with a list view for
anyone in a hurry. Each project has a case-study page with the problem, the decisions and
what I learned. Every
figure comes from the project's own repo.

The site is static pages on GitHub Pages, built with Astro and Tailwind. It has
no tracking, no cookies and no hosting bill.

## Run it locally

Needs Node 22.23.4 or later.

```
npm ci
npm run dev        # http://localhost:4321
npm run check      # type-check
npm test           # colours, chart data, link previews, metadata, icons and mini chart
npm run build      # checks the chart data, builds dist/, then checks the link previews
npm run check-mini-chart  # after a build: the mini chart in a real browser (needs Playwright)
```

## Where the content lives

- `src/data/profile.ts`: name, email, links and the home page's text.
- `src/data/projects.ts`: one entry per project. The chart, the list, the home page's
  route and the case-study pages are built from it.
- `src/data/case-pages.ts`: each case study's layout and its one-sentence findings.
- `src/data/databricks-gold.json`: the numbers behind the charts on the Databricks
  page, exported from the pipeline's gold tables. The build stops if they don't add up.

Anything that isn't ready says "coming soon". Change it in those files,
not in the pages.

Each case study's preview image for shared links is drawn during the build, from its
title and `preview` text in `projects.ts`.

The home page's preview image (`public/og.png`) is made from the headline in
`profile.ts`, and the icons from the colours. After changing either, run
`npm run social-images` (needs Playwright with Chromium). If an icon changes, raise the
`?v=` on the icon links so browsers fetch it again.

## Design

`design/` is the reference for look, copy and spacing: `design/README.md` has the
colours, type and layout rules, and `design/screens/` has the mockups.

## How changes ship

Every change goes through a pull request. CI builds the site, type-checks it,
checks the chart data and link previews, and checks every link, internal and external. Merging to `main` deploys to
GitHub Pages. Progress and lessons are in `docs/PROGRESS.md`.
