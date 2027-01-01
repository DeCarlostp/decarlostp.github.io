# Learning log

This is the story of the portfolio, written so it still makes sense months later: what we
changed, why, what we decided and what we learned from it. "We" is Carlos working with Claude.
For the technical record of each pull request, see [PROGRESS.md](PROGRESS.md).

**How to read it**

- The newest entry comes first. Dates are Brisbane time.
- Links like [[#Squash merge]] jump to the [[#Concepts]] section at the end, where each term
  is explained. They work in Obsidian. On GitHub they show as plain text.
- Claude wrote everything before 30/12/2026 afterwards, from the commits, pull requests and
  PROGRESS.md. *(Inferred)* marks a reason the repo doesn't give.
- This repo is public, so anyone can read this file. Secrets, personal details and private
  project details stay out.

---

## 01/01/2027: A redesign joins the plan

We added a redesign of the site to the plan. That's 20 tasks in five new phases, numbered 6 to
10: make the design decisions, try them as prototypes, set up the shared styles, build the
pages, then check the quality. Two are already done, because Carlos has chosen the opening
animation and the direction for the home page.

The idea is a sea chart. Carlos's initials turn into a boat, and the boat sails between five
islands, one for each project. Anyone in a hurry can switch to a plain list.

**Why**

- The current design looks too much like other portfolios, with a centred headline, a row of
  stat cards and grids of matching cards.
- A design review on the same day found 28 issues, two of them serious. Case studies didn't
  show a name or a way to get in touch, and two links on the Databricks page could only be told
  apart from the text by their colour. See [[#Severity levels]].
- An experienced web designer told Carlos to start from one or two reference sites, and to
  settle the style, colours, fonts and structure before building anything.

**What it adds.** About 67.5 hours of work, taking the middle of each estimated range. That
takes the whole plan from 168 hours to 235.5. See [[#Estimate and buffer]].

**Decisions**

- The two serious issues get fixed first, without waiting for the redesign.
- The chart is optional. The home page has to make sense straight away to someone who never
  opens it.
- If a visitor has asked their device for less motion, the opening animation is skipped and
  they see the finished picture. See [[#Progressive enhancement]].
- Still open: the exact headline, the heading font and a new look for the project pages.

### The plan, reordered the same day

Carlos set a clearer goal: get a working version of the drawn design onto the real site. Claude
then reordered the plan around it.

1. Fix the two serious issues from the review, merge the open pull requests and delete old
   branches.
2. Add the new shared styles and the boat logo, and design the phone layout.
3. Build the home page, then the page that shows the work as a chart or a list.
4. After that come security hardening, the boat animation, the project pages, checks, videos
   and the remaining case studies.

Steps 1 to 3 are about 31 estimated hours.

**Decisions**

- The headline, font and boat go live as they're drawn, and Carlos confirms them after seeing
  them on the real site. Seeing them in place makes the choice easier, and the
  [[#Design tokens]] keep a later font change small. *(Inferred: the plan records the order,
  not these reasons.)*
- Collecting reference sites moves to the end of the list. This goes against the designer's
  advice to start with them, so the design may need another pass later.
- Four older tasks were dropped, mostly because the redesign covers the same work. That takes
  27 hours off, leaving 208.5, or about 250 with the 20% buffer.
- The plan has no target dates. The tasks get done in order, at whatever pace suits.

### The boat design goes live (WEB-18 and WEB-19)

The new home page and the chart went live the same evening. Pull request [#25](https://github.com/DeCarlostp/decarlostp.github.io/pull/25)
fixed the two serious issues from the review. [#26](https://github.com/DeCarlostp/decarlostp.github.io/pull/26)
replaced the home page and added the Work page, which shows the five projects on a chart or in
a list. Case studies keep their old design for now.

**Decisions**

- Each island on the chart is a real button with its name always showing, so you can use the
  chart with a keyboard or a touch screen. Nothing depends on hovering with a mouse.
- The chart and the list are two separate pages, so each has its own link. If JavaScript is
  off, the chart shows the details of all five projects. See [[#Progressive enhancement]].
- Each project has its own colour, and its marker also has a shape: a dot for something built,
  a diamond for a team project and a ring for a concept. You don't need to tell the colours
  apart to read the chart.
- Some of the text in the drawing claimed more than the case studies do, so the site says less.

**What we learned**

- On a phone, closing one project's details moved everything below it up, and the island you'd
  just tapped slid off the screen. The script now measures where the island was and scrolls by
  the difference.
- Four pull requests were open at once, and some of them added a note to the same spot in
  PROGRESS.md. Git can't tell which note should come first, so it stops and asks. We moved one
  note lower down and the clash went away. See [[#Merge conflict]].

We haven't tried the new pages in Safari or Firefox, on a real phone, or with a screen reader.

### The real logo and the moving boat (WEB-20 and WEB-21)

The boat on the site is now traced from Carlos's original logo, and it's on the browser tab too.
That's live, from pull request [#27](https://github.com/DeCarlostp/decarlostp.github.io/pull/27).

[#29](https://github.com/DeCarlostp/decarlostp.github.io/pull/29) makes the boat move. It
was built but not merged when this was written. The initials C, T and P turn into the boat,
which sails over to the "Navigate my work" button. On the chart, the boat follows the dotted
route as you scroll, and each project opens when the boat reaches it.

**Decisions**

- The home page headline says what Carlos does, in place of the name. The name stays at the top
  beside the logo.
- We had planned to compare two animation libraries, GSAP and Motion, and chose neither. The
  opening only has to blend one set of points into another, so a small script of our own does
  it. That's less for visitors to download and one less thing to keep updated. *(Inferred: the
  repo gives the first reason, not the last two.)* See [[#Supply chain]].
- Clicking an island still works, for anyone who doesn't want to scroll through the whole chart.
- The row of projects at the foot of each case study will get a new design in its own pull
  request. Carlos hasn't picked one yet. It adds 6 hours to the plan, which now has 197.5 left.

**What we learned.** If something opens as you scroll and makes the page longer, everything
below it moves and the boat loses its place. Each project's details now keep their space from
the start and fade in. The phone problem above had the same cause.

---

## 30/12/2026: Starting this log

We started this log and filled in the project's history so far. PROGRESS.md already says what
each pull request did, but it assumes you know terms like *ruleset* and *squash merge*. Here
they're explained.

**Decisions**

- The entries and the concepts share one file, so the links between them still work if you
  rename the note or move it to another vault.
- It's plain Markdown, so you can open it without Obsidian. The downside is that you can't
  click the double-bracket links on GitHub.

**Where the site stands**

- The home page and five case studies are live. The last deploy was on 27/12/2026 and it
  worked.
- The videos, the ANZ architecture diagram, and the Kitchen page's screenshots and "What I
  learned" still say "Coming soon".
- We haven't tried the newest carousel in Safari or Firefox, on a real phone, or with a screen
  reader.

### The first plan

We now have a plan for the rest of the work: 32 open tasks in five phases. Phase 0 holds
everything already finished. This is a first draft that Carlos hasn't reviewed yet.

| Phase | Estimated hours |
|---|---|
| 1. Accurate and explainable | 48 |
| 2. Videos | 34 |
| 3. Complete case studies | 31 |
| 4. Motion and polish | 37 |
| 5. Keep it true | 18 |

That adds up to 168 hours, or about 202 with a 20% buffer for surprises. Claude estimated the
hours, so expect the real ones to differ. See [[#Estimate and buffer]].

**Why this order.** People can already visit the site, so the first job is to make sure it's
accurate. Videos come next because every case study has an empty space for one.

**Decisions**

- Each open question gets its own task, placed before the work that depends on it. We still
  have to decide on the finals photo, the video format and where to host it, what the private
  Kitchen project may show, which ANZ design to show, how much motion to add, and how to keep
  the figures up to date.
- Two ANZ tasks are blocked until the revised escrow design is ready. Their hours still count
  in the total.
- If we drop a task, it stays on the list marked as dropped, so we can see what changed.
- Claude suggested three tasks that weren't in the brief: security hardening for both repos,
  browser checks on every pull request, and a [[#Content security policy]].

---

## 27/12/2026: New look, preview images and a project carousel

Pull requests [#18](https://github.com/DeCarlostp/decarlostp.github.io/pull/18) to
[#21](https://github.com/DeCarlostp/decarlostp.github.io/pull/21) (WEB-14 to WEB-17), and
[#2](https://github.com/DeCarlostp/decarlostp/pull/2) in the profile README repo.

### Preview images for shared links (WEB-14)

When you share a link to a case study, it now shows a picture made for that page. The build
draws the picture from the page's own title and one line of facts, so if the title changes,
the picture changes with it. See [[#Open Graph tags]].

**What we learned.** The first pictures passed every check even though the title ran off the
side. The check looked at the size of the image and nothing else. We only noticed by opening
one, and the check now looks for cut-off text too. See [[#Test the checker]].

### New look (WEB-15)

The site got a near-black background, deep green cards with a silver edge, and a little gold.
We changed the banner and badges on the GitHub profile to match on the same day.

**Decision.** All the site's colours are written in one file, `global.css`. A test fails if a
colour turns up anywhere else in `src/`, and it also checks that text is easy to read against
its background. See [[#Design tokens]], [[#Single source of truth]] and [[#Contrast ratio]].

**What we learned**

- Four of the five colours for the contract-size chart were missing from the page, so those
  bars came out white. Tailwind, the styling tool, removes colours it thinks nobody uses, and
  it couldn't see that a script was using these. Every automatic check passed. We found it by
  looking at the page.
- One script found the home page headline by searching a file for the word "headline". When a
  second headline was added higher up, the script picked that one. Now it reads the exact
  value it needs.

### Project carousel (WEB-16 and WEB-17)

Every case study now ends with a row of cards for the other projects. WEB-17 fixed the row
jumping when you pressed the arrows quickly, and made the front card grow into the next page.

**Decision.** If someone has asked their device for less motion, or has JavaScript off, they
get a plain row that scrolls. See [[#Progressive enhancement]].

**What we learned**

- The row jumped because the browser and our script were both trying to move it. Now a single
  number holds the position and the cards are drawn from that. See [[#Race condition]] and
  [[#Single source of truth]].
- Case studies now switch without a full page reload, so scripts don't start again on their
  own. When we pressed Back, the charts stayed hidden. Each script now sets itself up when a
  page arrives and cleans up when it leaves. See [[#Client-side routing]].

---

## 26/12/2026: Diagrams that match the real systems

Pull requests [#16](https://github.com/DeCarlostp/decarlostp.github.io/pull/16) and
[#17](https://github.com/DeCarlostp/decarlostp.github.io/pull/17) (WEB-12 and WEB-13), and
[#1](https://github.com/DeCarlostp/decarlostp/pull/1) in the profile README repo.

We added architecture diagrams to the Databricks and reconciliation pages, and you can now
click a screenshot to zoom in. Each figure on the home page names its project and links to the
page that backs it up. The GitHub profile got its README.

**Decisions**

- We checked the diagrams against each project's repo and followed the repo when they
  disagreed. That changed two things:
  - The engineer and analyst roles are labelled "designed, not applied on Free Edition". The
    file that would create them exists, but nothing runs it.
  - Six of the nine rules in the silver (cleaned data) layer move a bad row to
    [[#Quarantine]]. The other three only add a warning.
- The arrows for the weekly job start at bronze, the raw data layer, because the files are
  still uploaded by hand.

**What we learned**

- Finding a file in a repo doesn't tell you that anything runs it. For security that's a big
  difference, because an access role protects nothing until someone applies it. See
  [[#Least privilege]].
- People will assume everything in a diagram is running, so label the parts that aren't.
- Our first pinch-to-zoom test said the page was broken. The page was fine and the test was
  wrong, so check the test before you change the code.

---

## 24/12/2026: Describing a concept honestly

Pull requests [#14](https://github.com/DeCarlostp/decarlostp.github.io/pull/14) and
[#15](https://github.com/DeCarlostp/decarlostp.github.io/pull/15) (WEB-10 and WEB-11).

We published the ANZ escrow case study as a concept design, and the Kitchen page got its own
"What it is" text.

**Decisions**

- The title says "designed to stop payment redirection", because nothing has been built or
  measured yet. For the same reason there's no Results section. The page also says it isn't
  affiliated with or endorsed by ANZ.
- Unfinished parts of the site now show a "Coming soon" card instead of text in brackets.

**What we learned.** Headings make claims too. The case-study template always showed "Stack"
and "Results", which would have made the concept look like a working system even with careful
wording underneath. Those headings can now be changed or left out.

---

## 23/12/2026: The Kitchen page and a blurry screenshot

Pull requests [#11](https://github.com/DeCarlostp/decarlostp.github.io/pull/11),
[#12](https://github.com/DeCarlostp/decarlostp.github.io/pull/12) and
[#13](https://github.com/DeCarlostp/decarlostp.github.io/pull/13) (WEB-7 to WEB-9).

We added the Databricks dashboard screenshot, then had to fix its quality. We also published
the deCarlos Kitchen case study.

**Decisions**

- Kitchen is a private app, so its page has no link to it and no internal names. We searched
  the built site for those names to be sure. See [[#Data minimisation]].
- The page only counts features on Kitchen's main branch. Newer work that hadn't been merged
  was left out.

**What we learned**

- The same setting can do different things to different files. `quality: 90` compresses a JPEG
  slightly, but it cut our PNG screenshot down to 256 colours. The check missed it because it
  only looked for hidden data in the file. See [[#Test the checker]].
- Test each fix separately. The colour problem was real, but most of the lost detail came from
  the page shrinking and compressing the image. Fixing the colours alone would hardly have
  shown.

---

## 22/12/2026: Interactive charts with checked data

Pull requests [#8](https://github.com/DeCarlostp/decarlostp.github.io/pull/8),
[#9](https://github.com/DeCarlostp/decarlostp.github.io/pull/9) and
[#10](https://github.com/DeCarlostp/decarlostp.github.io/pull/10) (WEB-4 to WEB-6).

We published the Databricks case study with four interactive charts. The About
text and the Credit Dragon lesson are in Carlos's own words.

**Decisions**

- The charts read a small file exported from the project, so the site never connects to a
  database. A static site has nowhere safe to keep a database password, and a file costs
  nothing to serve. *(Inferred: the repo records the $0, no-database rule, but not this
  reasoning.)* See [[#Static site]].
- Before each build, a check adds up the numbers in that file. If a total is a cent out, the
  build stops.
- The chart library is served from our own site, so visitors don't load code from another
  company's server. See [[#Supply chain]].

**What we learned**

- To check a total, you need to know what was left out of it. The contract-size chart skips
  credits and $0 rows, so its bars don't add up to the department totals. We store the exact
  difference for each department, because a "close enough" check would let a typo through. See
  [[#Reconciliation]].
- Start with a page that works without JavaScript. The numbers are already there in tables,
  and a script swaps in the charts. If it fails, you can still read the numbers. See
  [[#Progressive enhancement]].

---

## 20/12/2026: From nothing to a live, protected site

Pull requests [#1](https://github.com/DeCarlostp/decarlostp.github.io/pull/1) to
[#4](https://github.com/DeCarlostp/decarlostp.github.io/pull/4),
[#6](https://github.com/DeCarlostp/decarlostp.github.io/pull/6) and
[#7](https://github.com/DeCarlostp/decarlostp.github.io/pull/7) (the design reference, WEB-2,
WEB-2b, WEB-3 and the finals photo).

### First version (WEB-2)

The home page and the reconciliation case study went live. From this point, every pull request
is checked automatically, and merging one publishes the site. See [[#Continuous integration]]
and [[#Continuous deployment]].

**Decisions**

- We built a [[#Static site]] on GitHub Pages, so there's no server to look after and no
  hosting bill. *(Inferred: the repo sets the $0 rule but doesn't list the options that were
  compared.)*
- The site serves its own fonts, so visitors' browsers never contact Google for them.
- The text and figures live in two data files, and the pages are built from those. See
  [[#Single source of truth]].

**What we learned.** The mockup said the reconciliation tool had 118 tests, but the repo had
112. Check any number in a design against the real project before publishing it.

### Protecting the main branch (WEB-2b)

Nothing gets into `main` now without a pull request that passes the build. We also added a
link checker, weekly dependency updates and previews for shared links. See
[[#Branch ruleset]].

**What we learned**

- We built pull request #3 on top of #2's branch, and it was merged into that branch instead
  of `main`. GitHub said "merged", but none of it reached the live site. We redid the work
  from `main` in #4. See [[#Stacked pull request]] and [[#Squash merge]].
- Claude wasn't allowed to change the branch rules, so they were set by hand in GitHub's
  settings. That's a sensible limit, because a tool that writes code shouldn't be able to turn
  off the rules that check it. *(Inferred: the repo records the refusal, not the reason for
  it.)* See [[#Least privilege]].
- We broke a link on purpose to make sure the link checker would catch it. See
  [[#Test the checker]].

### Real details and a photo (WEB-3 and the finals photo)

We added the real profile details, the Credit Dragon case study and a photo from the finals.

**Decisions**

- We made our own LinkedIn card, so the page loads nothing from linkedin.com.
- We strip the hidden data from every photo, and a pull request fails its checks if any is
  left. See [[#Photo metadata]].
- We're staying on TypeScript 6 for now, because another tool the site needs doesn't support
  version 7 yet. See [[#Peer dependency]].

**What we learned.** If you commit a file and delete it later, it's still in Git's history. The
original photo had hidden data in it, so we replaced the whole commit with a clean one. See
[[#Git history]].

---

## Concepts

Each one starts in plain English, then says where you'll find it in this project.

### Branch ruleset

Rules that GitHub enforces on a branch. Here, a change can only reach `main` through a pull
request that passes the "build" check, and nobody can force-push to `main` or delete it. There
are no exceptions, even for the owner. Security people call this a *preventive control*,
because it stops a mistake before it happens. Related: [[#Continuous integration]].

### Client-side routing

Moving to another page by swapping the content, without the browser loading a whole new page.
It makes smooth transitions possible, but you have to tell your scripts when a page arrives or
leaves. The case studies do this with Astro's `<ClientRouter />`.

### Content security policy

A list that tells the browser where a page's scripts, images and other content may come from.
If an attacker slips in a script from somewhere else, the browser refuses to run it. It's
usually shortened to CSP. We've planned one but haven't added it yet. Related:
[[#Supply chain]].

### Continuous deployment

Publishing every approved change automatically. Here, merging to `main` starts `deploy.yml`,
which builds the site and hands it to GitHub Pages. The job proves who it is with a token that
soon expires, using *OpenID Connect* (OIDC), so there's no deploy password for anyone to
steal. Related: [[#Least privilege]].

### Continuous integration

Checking every change on a clean computer before it can be merged. It's usually shortened to
CI. Ours installs the site from scratch, checks the code, photos, colours and chart data, then
builds the pages and tests the links. Related: [[#Branch ruleset]].

### Contrast ratio

How different two colours are in brightness. It runs from 1:1, where they're the same, to
21:1, which is black on white. The accessibility standard (WCAG, level AA) asks for at least
4.5:1 for normal text. `npm test` works it out for each pair of text and background colours.

### Data minimisation

Collecting or publishing only what you need. If you never publish something, it can't leak from
your site. The Kitchen page explains how a private app was designed without saying where it
runs.

### Design tokens

Names for colours, fonts and spacing, such as `accent` for gold. Pages use the name, so you
change the value once and it changes everywhere. Related: [[#Single source of truth]].

### Estimate and buffer

An estimate is your best guess at how long the work will take. The buffer is extra time for
the surprises. Once some tasks are finished, you can compare the real hours with the estimates
and use the difference to improve the remaining ones.

### Git history

Git keeps every version you commit, so you can delete a file today and still find it in
yesterday's commit. If a password or key is ever committed to a public repo, assume someone
has it. Cancel it and make a new one first, then clean up the history.

### Least privilege

Giving each person or program only the access it needs, so a mistake or a break-in does less
damage. Here, the job that checks pull requests can only read the repo. The deploy job can also
publish to GitHub Pages, and that's all.

### Merge conflict

What happens when two branches change the same lines of a file. Git won't guess which version
you want, so it asks you to choose. You'll get fewer of them if pull requests are small and
merged soon after they're opened.

### Open Graph tags

Hidden lines in a page that tell LinkedIn, Slack and other apps which title, text and picture
to show when someone shares the link. The build checks that every page has them.

### Peer dependency

When a package says which versions of another package it works with. One of our tools works with
TypeScript 5 or 6. Dependabot, which suggests updates, offered version 7 and the install
failed. It now skips big TypeScript updates until the other tool catches up. Related:
[[#Supply chain]].

### Photo metadata

Details that a phone or camera hides inside a photo, such as the time, the device and sometimes
the GPS location. The common formats are called EXIF, XMP and IPTC. We remove them with
`npm run strip-photo-metadata`.

### Progressive enhancement

Building a plain version that works for everyone, then adding extras on top. If a script fails
on this site, you still get the chart's numbers in a table and a carousel you can scroll.

### Quarantine

Setting a bad row aside with the reason, so you can still explain your totals later. If you
deleted it, you couldn't. The Databricks pipeline does this in its silver layer. Related:
[[#Reconciliation]].

### Race condition

When two things change the same value at once and the result depends on which gets there first.
These bugs are hard to catch because they depend on timing. Our carousel only jumped when you
pressed the arrows quickly.

### Reconciliation

Checking that two sets of numbers agree and explaining every difference. Banks do this with
their accounts. Our chart check does it with the contract totals, down to the cent.

### Severity levels

Labels that say how serious a problem is, so you know what to fix first. Our design review used
P0 for something that stops a person completing a task, P1 for serious difficulty, P2 for an
annoyance you can work around, and P3 for polish. Security teams rank weaknesses in a similar
way, from critical to low.

### Single source of truth

Keeping each fact in one place and having everything else read it from there. If you keep two
copies, sooner or later they'll disagree. Here, project facts live in `projects.ts` and colours
in `global.css`.

### Squash merge

Combining all the commits in a pull request into one when you merge it. The history is easier
to read, but Git can't tell that the original commits were merged. If another branch was built
on them, you can get conflicts. Related: [[#Stacked pull request]].

### Stacked pull request

A pull request built on top of another one that isn't merged yet. Always check which branch
it's going into. It's simpler to wait for the first one to merge, then start the next from
`main`.

### Static site

A site whose pages are built ahead of time and sent out as plain files. No server code or
database of ours runs when you visit, so there's less to attack and it's cheap to host. The
downside is that you have to rebuild the site to change anything.

### Supply chain

All the code you depend on but didn't write. A problem in any of it can end up on your site. We
lock the exact versions in `package-lock.json`, get weekly update suggestions from Dependabot,
and don't load scripts from other companies' servers.

### Test the checker

Breaking something on purpose to see whether your check notices. If you've never seen a check
fail, you can't be sure it works. Our chart data test breaks a copy of the data in 12 ways and
expects to catch every one.
