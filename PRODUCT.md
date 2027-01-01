# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters and hiring managers filling internship roles in cloud, data and
security. They usually arrive from a link, skim, and may be on a phone.

## Product Purpose

Carlos Torres's portfolio. It shows projects in cloud, data and security, each
with a real result and, for the bigger ones, a case study covering the problem,
the decisions and what was learned. Success is a contact about an internship or
a job.

## Positioning

An IT student's projects shown with the tests, reconciliation totals and
decision records behind them. Every figure comes from a project's repo.

## Operating Context

Static pages on GitHub Pages, built with Astro and Tailwind CSS. Every change
ships through a pull request with CI checks.

## Capabilities and Constraints

- Static output, no servers or paid services.
- No analytics, tracking, cookies or third-party scripts.
- The page reads fully with JavaScript off, and motion stops under
  `prefers-reduced-motion`.
- Works down to 390px with no sideways scrolling.
- Dark theme only.

## Brand Commitments

Fixed decisions, not open to redesign. `CLAUDE.md` ("Design rules") and the
tokens in `src/styles/global.css` are the reference:

- Carbon page, deep green cards with a silver edge, a gold accent used rarely.
- Geist for text, Geist Mono for numbers and labels. Archivo at its widest for headings on
  the home and Work pages; case studies keep Geist at regular weight.
- The boat made of the initials C, T and P.
- 8px radius.
- Project pages may change only the accent token.

Text marked in `src/data` as the owner's own words is not reworded.

## Evidence on Hand

- Project facts and case-study copy: `src/data/projects.ts`.
- Profile, degree and achievements: `src/data/profile.ts`.
- Databricks gold-table export: `src/data/databricks-gold.json`.
- Screenshot and finals photo: `src/assets/`.
- Not ready, shown as "Coming soon": walkthrough and demo videos, the ANZ escrow
  diagram, the deCarlos Kitchen screenshots and its "What I learned".

## Product Principles

1. Real facts only. Nothing invented, and unfinished work says so.
2. A skimming recruiter should be able to find the proof and the way to get in
   touch.
3. The work is the subject; effects never hide content.
4. Say what is a concept, a team effort or a sample.

## Accessibility & Inclusion

WCAG 2.2 AA.
