# Photos from the finals

`/work/credit-dragon` opens on the first photo in `caseStudy.photos`. Crop out company
logos first.

To add one:

1. Put the photo here (JPEG, PNG, WebP or AVIF).
2. Run `npm run strip-photo-metadata`. It removes EXIF, including GPS location,
   and the other metadata. CI runs it with `--check` and fails if any is left.
3. Add `{ file: "name.jpg", alt: "what the photo shows" }` to
   `caseStudy.photos` in `src/data/projects.ts`. The build fails if a
   photo has no alt text.

Astro's `<Image>` resizes each photo, serves it as WebP and lazy-loads it.
