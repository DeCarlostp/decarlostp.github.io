# decarlostp.github.io

My portfolio site: https://decarlostp.github.io

It shows the projects I've built in cloud, data and security. Each tile on the
home page shows a real result from the project, and the bigger projects get a
case-study page with the problem, the decisions and what I learned. Every
figure comes from the project's own repo.

The site is static pages on GitHub Pages, built with Astro and Tailwind. It has
no tracking, no cookies and no hosting bill.

## Run it locally

Needs Node 22.23.4 or later.

```
npm ci
npm run dev        # http://localhost:4321
npm run check      # type-check
npm run build      # static site in dist/
```

## Where the content lives

- `src/data/profile.ts`: name, email, links, degree, credit points and the About text.
- `src/data/projects.ts`: one entry per project. The home tiles and the case-study
  pages are built from it.

Anything still unknown is a visible `[PLACEHOLDER]`. Change it in those two files,
not in the pages.

The social preview image (`public/og.png`) and the icons are made from the
headline in `profile.ts`. After changing the headline, run
`npm run social-images` (needs Playwright with Chromium).

## Design

`design/` is the reference for look, copy and spacing: `design/README.md` has the
colours, type and layout rules, and `design/screens/` has the mockups.

## How changes ship

Every change goes through a pull request. CI builds the site, type-checks it
and checks every link, internal and external. Merging to `main` deploys to
GitHub Pages. Progress and lessons are in `docs/PROGRESS.md`.
