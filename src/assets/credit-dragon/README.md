# Photos from the finals

Photos for the "From the finals" section of `/work/credit-dragon`. The section
stays hidden while this folder has no photos.

To add one:

1. Put the photo here (JPEG, PNG, WebP or AVIF).
2. Run `npm run strip-photo-metadata`. It removes EXIF, including GPS location,
   and the other metadata. CI runs it with `--check` and fails if any is left.
3. Add `{ file: "name.jpg", alt: "what the photo shows" }` to
   `caseStudy.photos.items` in `src/data/projects.ts`. The build fails if a
   photo has no alt text.

Astro's `<Image>` resizes each photo, serves it as WebP and lazy-loads it.
