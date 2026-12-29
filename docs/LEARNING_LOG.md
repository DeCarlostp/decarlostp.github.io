# Learning log

What changed on the portfolio, why, what was decided and what it taught, written to make
sense months later. [PROGRESS.md](PROGRESS.md) is the engineering record of each pull
request. This log is the study version of it.

**How to read it**

- Newest entry first. Dates are Brisbane time.
- Links like [[#Squash merge]] jump to the [[#Concepts]] section at the end. They work in
  Obsidian. On GitHub they show as plain text.
- Claude drafts the entries from the repo's history. Everything before 30/12/2026 was
  written afterwards, from commits, pull requests and PROGRESS.md.
- *(Inferred)* marks a reason the repo doesn't state.
- This repo is public, so anyone can read this file. Secrets, personal details and private
  project details stay out.

---

## 30/12/2026: Starting this log

**What changed.** This file was added, starting with the project's history so far.

**Why.** PROGRESS.md says what each pull request did and what was tested. It assumes you
already know terms like *ruleset* or *squash merge*. This log explains them.

**Decisions**

- One file, with the concepts in the same file as the entries. A link to a heading in the
  same note keeps working if the note is renamed or moved to another vault.
- Plain Markdown only, so it also opens outside Obsidian. The cost is that the double-bracket
  links aren't clickable on GitHub.

**Where the site stands**

- The home page and five case studies are live. The last deploy, on 27/12/2026, succeeded.
- Still "Coming soon": the videos, the ANZ architecture diagram, and the Kitchen page's
  screenshots and "What I learned".
- Not yet checked: Safari, Firefox, a real phone and a screen reader for the newest carousel.

### The first plan

**What changed.** The remaining work now has a plan: 32 open tasks in five phases, after a
Phase 0 that holds the work already done. This is the first draft, and Carlos hasn't reviewed
it yet.

| Phase | Estimated hours |
|---|---|
| 1. Accurate and explainable | 48 |
| 2. Videos | 34 |
| 3. Complete case studies | 31 |
| 4. Motion and polish | 37 |
| 5. Keep it true | 18 |

That's 168 hours, or about 202 with a 20% buffer. At 10 hours a week it finishes around
20/05/2027. The hours are Claude's estimates and the pace is a placeholder, so the date will
move once real hours are logged. See [[#Estimate and buffer]].

**Why this order.** The site is already public, so making it accurate and being able to
explain it come first. Videos are next because every case study has an empty video slot.

**Decisions**

- Each open question is a task of its own, placed before the work that needs it. Still open:
  the finals photo, video format and hosting, what the private Kitchen project may show, which
  ANZ design to show, how much motion to add, and how to keep figures current.
- The two ANZ tasks are marked blocked, because they wait for the revised escrow design. They
  still count in the forecast.
- Dropped tasks will stay on the list, marked as dropped, so the history isn't lost.
- Claude suggested three tasks that weren't in the brief: security hardening for both repos,
  browser checks on every pull request, and a [[#Content security policy]].

---

## 27/12/2026: New look, preview images and a project carousel

Pull requests [#18](https://github.com/DeCarlostp/decarlostp.github.io/pull/18) to
[#21](https://github.com/DeCarlostp/decarlostp.github.io/pull/21) (WEB-14 to WEB-17), and
[#2](https://github.com/DeCarlostp/decarlostp/pull/2) in the profile README repo.

### Preview images for shared links (WEB-14)

**What changed.** Each case study has its own picture for when its link is shared. The build
draws it from the page's title and one line of facts. See [[#Open Graph tags]].

**Decision.** The build draws the images from the same data as the pages, so a changed title
can't leave an old picture behind.

**What it taught.** The first images were the right size and passed every check, but the
title ran off the side. The check only knew about size. Someone had to open the picture to
see the problem, and the check now looks for it too. See [[#Test the checker]].

### New look (WEB-15)

**What changed.** Carbon background, deep green cards with a silver edge, and gold used
sparingly. The profile README's banner and badges were restyled to match the same day.

**Decision.** Colours are written in one file, `global.css`, and a test fails if one appears
anywhere else in `src/`. The same test works out text contrast. See [[#Design tokens]],
[[#Single source of truth]] and [[#Contrast ratio]].

**What it taught**

- Four of the five chart colours never reached the page, because Tailwind removes tokens it
  can't see being used. Types, tests and the build all passed. Looking at the page found it.
- A script that found the headline by searching the text picked up the wrong "headline" once
  a second one existed. It now imports the value. Importing data is safer than
  searching text for it.

### Project carousel (WEB-16 and WEB-17)

**What changed.** Every case study ends with a row of the other projects. WEB-17 fixed how it
behaved under quick presses, and made the front card grow into the next page.

**Decision.** With reduced motion on, or JavaScript off, it's a plain row that scrolls. See
[[#Progressive enhancement]].

**What it taught**

- The row jumped because the browser and the script were both moving it. Now one number says
  where it is, and everything is drawn from that number. See [[#Race condition]] and
  [[#Single source of truth]].
- Moving between pages without a full reload means scripts don't start again by themselves.
  The charts stayed hidden after pressing Back until every script learned to set up and clean
  up around each page change. See [[#Client-side routing]].

---

## 26/12/2026: Diagrams that match the real systems

Pull requests [#16](https://github.com/DeCarlostp/decarlostp.github.io/pull/16) and
[#17](https://github.com/DeCarlostp/decarlostp.github.io/pull/17) (WEB-12 and WEB-13), and
[#1](https://github.com/DeCarlostp/decarlostp/pull/1) in the profile README repo.

**What changed.** The Databricks and reconciliation pages got architecture diagrams. The home
page's figures now name and link to their projects. Screenshots zoom in place. The GitHub
profile got its README.

**Why.** Every figure on the home page should lead to the page that backs it up.

**Decisions**

- The diagrams were checked against each project's repo, and the repo won where they
  disagreed. Two statements changed as a result:
  - The engineer and analyst roles are labelled "designed, not applied on Free Edition",
    because nothing runs the file that would create them.
  - Six of the nine silver rules send a row to [[#Quarantine]]. The other three only warn.
- The weekly job's arrows start at bronze, because the files are still uploaded by hand.

**What it taught**

- A file in a repo isn't proof that something runs. This matters most for security: a role
  written in a script protects nothing until it's applied. See [[#Least privilege]].
- A diagram makes everything in it look live, so it has to say which parts aren't.
- The first pinch-zoom test failed because the test was wrong, not the page. Check the test
  before changing the code.

---

## 24/12/2026: Describing a concept honestly

Pull requests [#14](https://github.com/DeCarlostp/decarlostp.github.io/pull/14) and
[#15](https://github.com/DeCarlostp/decarlostp.github.io/pull/15) (WEB-10 and WEB-11).

**What changed.** The ANZ escrow case study went up as a concept design. The Kitchen page got
its own "What it is" text.

**Decisions**

- The title says "designed to stop payment redirection". Nothing has been built or measured,
  so the page has no Results section and says it isn't affiliated with or endorsed by ANZ.
- Every unfinished part of the site became a "Coming soon" card instead of text in brackets.

**What it taught.** A template can make a claim by itself. Fixed headings like "Stack" and
"Results" would have suggested a working system, however careful the words under them were.

---

## 23/12/2026: The Kitchen page and a blurry screenshot

Pull requests [#11](https://github.com/DeCarlostp/decarlostp.github.io/pull/11),
[#12](https://github.com/DeCarlostp/decarlostp.github.io/pull/12) and
[#13](https://github.com/DeCarlostp/decarlostp.github.io/pull/13) (WEB-7 to WEB-9).

**What changed.** The Databricks dashboard screenshot was added and then fixed. The
deCarlos Kitchen case study was published.

**Decisions**

- Kitchen is a private app, so its page has no link and no internal names. The built
  site was searched for those names before release. See [[#Data minimisation]].
- The page counted only what was on that project's main branch, not newer unmerged work.

**What it taught**

- The same setting can mean different things. `quality: 90` lightly compresses a JPEG, but on
  a PNG it cut the picture down to 256 colours. The metadata check passed because it only
  looked at metadata. See [[#Test the checker]].
- Measure each fix by itself. The colour bug was real, but the page's own compression and
  shrinking cost far more detail.

---

## 22/12/2026: Interactive charts with checked data

Pull requests [#8](https://github.com/DeCarlostp/decarlostp.github.io/pull/8),
[#9](https://github.com/DeCarlostp/decarlostp.github.io/pull/9) and
[#10](https://github.com/DeCarlostp/decarlostp.github.io/pull/10) (WEB-4 to WEB-6).

**What changed.** The Databricks case study went up with four interactive charts. The About
text and the Credit Dragon lesson were filled in with Carlos's own words.

**Decisions**

- The charts read a small exported file, not a live database. A static site has nowhere safe
  to keep a database password, and a file costs nothing to serve. *(Inferred: the repo
  records the $0, no-database rule, but not this reasoning.)* See [[#Static site]].
- The build checks that file's shape and totals first, and stops if a figure is a cent out.
- The chart library comes from the site itself, never from another company's server. See
  [[#Supply chain]].

**What it taught**

- A total can only be checked if the data says what was left out. "Roughly equal" would also
  accept a typo, so the check stores the exact leftover for each department. See
  [[#Reconciliation]].
- Start from the version that works without JavaScript. The tables are always in the page and
  a script swaps in the charts. See [[#Progressive enhancement]].

---

## 20/12/2026: From nothing to a live, protected site

Pull requests [#1](https://github.com/DeCarlostp/decarlostp.github.io/pull/1) to
[#4](https://github.com/DeCarlostp/decarlostp.github.io/pull/4),
[#6](https://github.com/DeCarlostp/decarlostp.github.io/pull/6) and
[#7](https://github.com/DeCarlostp/decarlostp.github.io/pull/7) (the design reference, WEB-2,
WEB-2b, WEB-3 and the finals photo).

### First version (WEB-2)

**What changed.** The home page and the reconciliation case study went live, with automatic
checks on every pull request and automatic publishing after a merge. See
[[#Continuous integration]] and [[#Continuous deployment]].

**Decisions**

- A [[#Static site]] on GitHub Pages: nothing to patch and no hosting bill. *(Inferred: the
  repo sets the $0 rule but doesn't list the options that were compared.)*
- Fonts are served from the site itself, so visitors' browsers never contact Google for them.
- All text and figures live in two data files, and the pages are built from them. See
  [[#Single source of truth]].

**What it taught.** The mockup said the reconciliation tool had 118 tests. The repo had 112. A
figure in a design is a guess until a test run or a log backs it.

### Protecting the main branch (WEB-2b)

**What changed.** `main` now only accepts pull requests that pass the build. Link checking,
weekly dependency updates and link previews were added. See [[#Branch ruleset]].

**What it taught**

- Pull request #3 was built on top of #2's branch and merged into that branch, so nothing in
  it reached the live site. #4 redid it from `main`. "Merged" only means something once you
  know what it was merged into. See [[#Stacked pull request]] and [[#Squash merge]].
- The ruleset had to be set by hand, because Claude's session was refused permission to
  change it. That's a sensible limit: the tool that writes the code shouldn't also be able to
  switch off the rules that check it. *(Inferred: the repo records the refusal, not the
  reason for it.)* See [[#Least privilege]].
- A link checker that passes proves little until it has caught a broken link. See
  [[#Test the checker]].

### Real details and a photo (WEB-3 and the finals photo)

**What changed.** Real profile details, the Credit Dragon case study, and a photo from the
finals.

**Decisions**

- The LinkedIn card was built by hand, so nothing loads from linkedin.com.
- Photos have their hidden data removed, and CI fails if any is left. The original
  upload was also kept out of the branch's history. See [[#Photo metadata]].
- TypeScript 7 was put on hold, because another tool the site needs doesn't support it yet.
  See [[#Peer dependency]].

**What it taught.** Deleting a file in a later commit doesn't remove it from Git, so the
upload commit itself was replaced with a clean one. See [[#Git history]].

---

## Concepts

Plain English first, then how it shows up in this project.

### Branch ruleset

Rules GitHub enforces on a branch, whoever is pushing. Here `main` needs a pull request and a
passing "build" check, and it can't be force-pushed or deleted. The bypass list is empty, so
the rules apply to the owner too. In security terms this is a *preventive control*: it stops
the mistake, where a log would only record it. Related: [[#Continuous integration]].

### Client-side routing

Moving to another page by swapping the content, without the browser loading a whole new page.
It allows smooth transitions, but scripts that expected a fresh load must be told when a page
arrives and leaves. The case studies do this with Astro's `<ClientRouter />`.

### Content security policy

A list a page gives the browser, saying where scripts, images and other content may come from.
If an attacker slips in a script from somewhere else, the browser refuses to run it. Usually
shortened to CSP. It's planned here, not in place yet. Related: [[#Supply chain]].

### Continuous deployment

Every approved change is published automatically. Here a merge to `main` starts `deploy.yml`,
which builds the site and hands it to GitHub Pages. The job proves who it is with a
short-lived token, using *OpenID Connect* (OIDC), so there's no deploy password to store or
leak. Related: [[#Least privilege]].

### Continuous integration

A clean computer checks every change before it can be merged. Usually shortened to CI. Here it
installs the site from scratch, checks types, photos, colours and chart data, builds the pages
and tests the links. Related: [[#Branch ruleset]].

### Contrast ratio

How far apart two colours are in brightness, from 1:1 (the same) to 21:1 (black on white). The
accessibility standard, WCAG, asks for at least 4.5:1 for normal text at level AA. `npm test`
works it out for each text pair.

### Data minimisation

Publish or collect only what the purpose needs. Something that was never published can't leak.
The Kitchen page explains the design of a private app without saying where it runs.

### Design tokens

Named values for colours, fonts and spacing, such as `accent` for gold. Pages use the name, so
changing the value once changes it everywhere. Related: [[#Single source of truth]].

### Estimate and buffer

An estimate is a guess at the work you can see. The buffer is extra time for what you can't.
Comparing actual hours with estimates on finished tasks shows how far off the guesses run, and
the forecast can then use that instead of the buffer.

### Git history

Git keeps every committed version, so a file deleted today can still be read in yesterday's
commit. On a public repo, treat a committed secret as leaked: cancel and replace it first,
then clean the history.

### Least privilege

Give each person or program only the access its job needs, so a mistake or a break-in does less
damage. The CI job here can only read the repo. The deploy job can also publish to Pages, and
nothing more.

### Open Graph tags

Hidden lines in a page that tell LinkedIn, Slack and others which title, text and picture to
show when someone shares the link. The build checks that every page has them.

### Peer dependency

A package saying "I work alongside version 5 or 6 of that other package". Installing version 7
breaks the agreement and `npm ci` stops. Dependabot proposed exactly that, so it now skips
major TypeScript versions until the other tool catches up. Related: [[#Supply chain]].

### Photo metadata

Details a camera or phone hides inside a photo, such as the time, the device and sometimes the
GPS location. The common formats are EXIF, XMP and IPTC. `npm run strip-photo-metadata` removes
them, and CI fails if any remain.

### Progressive enhancement

Build the plain version that works for everyone, then add the extras on top. If a script fails
here, the reader still gets the chart's table and a carousel that scrolls.

### Quarantine

Setting a bad row aside with a reason, instead of deleting it or letting it through. The totals
can then be explained. The Databricks pipeline does this in its silver layer.
Related: [[#Reconciliation]].

### Race condition

Two things acting on the same value at once, so the result depends on which gets there first.
These bugs come and go with timing, which is why the carousel only jumped on quick presses.

### Reconciliation

Proving that two sets of numbers agree, and explaining every difference. It's a banking habit
that suits any data: the chart check here accounts for every cent left out of a chart.

### Single source of truth

Each fact lives in one place and everything else reads it from there. Two copies will
disagree sooner or later. Here that means `projects.ts` for facts and `global.css` for colours.

### Squash merge

Joining all of a pull request's commits into one new commit on the target branch. The history
is easier to read, but Git no longer sees the original commits as merged, so other branches
built on them can conflict. Related: [[#Stacked pull request]].

### Stacked pull request

A pull request built on another open one instead of on `main`. Check its target branch before
merging. The simplest way to avoid trouble is to start each piece of work from `main` after the
last one has merged.

### Static site

Pages built ahead of time and served as plain files. No server code or database runs when
someone visits, which leaves attackers less to aim at and costs little to host. The trade-off
is that new content needs a new build.

### Supply chain

All the code you rely on but didn't write. A problem in any of it can reach your site. Here
the lock file (`package-lock.json`) fixes exact versions, Dependabot suggests updates each
week, and no scripts load from other companies' servers.

### Test the checker

Break something on purpose and confirm that the check fails. Until then, a green tick might
mean the check looks at nothing. The chart data test breaks a copy of the data in 12 ways and
expects each one to be caught.
