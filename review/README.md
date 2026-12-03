# The review page

The source of the review page of Dusk Knight (`paths.review` of `config/showcase.json`).

- `template.html`: the page, with marks in double braces that `tools/review.mjs` fills.
- `page.css`: the layout, for a phone held upright (390 px wide) up to a wide screen.

`npm run review` builds the page as plain static HTML into `out/work/review/site/`: `index.html`, `page.css`, `kit.css` (written by the tool: the typefaces, the colours of `src/data/ui/styles.json` and the kit pieces cut by `references/kit/parts/kit_parts_measured.json`), `kit/`, `fonts/` and `pictures/`. Every path is relative, there is no script, and nothing is loaded from another site. `npm run hostcheck -- --dir out/work/review/site` searches it for outside addresses and broken paths.

The tool also opens the page in the headless browser at 390x844 and at 1920x1080 and keeps the stills under `out/work/review/` (`review-390x844.png`, `review-1920x1080.png`, and one per section under `sections/`). It stops with a fault when the page scrolls sideways, asks for a file that is not there, or asks for anything outside itself.

What each section reads is said at the top of `tools/review.mjs`. The pure parts are in `tools/review-lib.mjs` and are tested by `tests/tools/review.test.ts`.
