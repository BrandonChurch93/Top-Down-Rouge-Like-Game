# The review page

The source of the review page of Dusk Knight (`paths.review` of `config/showcase.json`).

- `template.html`: the page, with marks in double braces that `tools/review.mjs` fills.
- `page.css`: the layout, for a phone held upright up to a wide screen (the two windows of the stills, below).

`npm run review` builds the page as plain static HTML into `out/work/review/site/`: `index.html`, `page.css`, `kit.css` (written by the tool: the typefaces, the colours of `src/data/ui/styles.json` and the kit pieces cut by `references/kit/parts/kit_parts_measured.json`), `kit/`, `fonts/` and `pictures/`. Every path is relative, there is no script, and nothing is loaded from another site. `npm run hostcheck -- --dir out/work/review/site` searches it for outside addresses and broken paths.

The tool also opens the page in the headless browser in the game's own two windows, the upright phone and the wide screen (`STILL_WINDOWS` of `tools/review-lib.mjs`: `windows.phoneUpright` and `windows.wide` of `config/showcase.json`), each opened by points at the device's own scale, and keeps the stills under `out/work/review/` (`review-<width>x<height>.png`, by the pixels of each picture, and one per section under `sections/`). It stops with a fault when the page scrolls sideways, asks for a file that is not there, or asks for anything outside itself.

## What the clone must hold

The page is built from two folders that the agents' common sparse clone leaves out:

- `references/kit/parts/`: the kit pieces and their measures (`kit_parts_measured.json`).
- `references/approved/`: the approved pictures (`keys` of the config) and the contact sheets (`paths.contactSheet`).

In a clone without them `npm run review` stops with one line that names what is missing and the line that adds it, exit code 1, and writes nothing. In a clone made with patterns (not cone mode) that line is:

```
git sparse-checkout add '/references/kit/parts/' '/references/approved/'
```

One picture missing from a folder that is held is a note in the command's output, not a stop. The typefaces are tracked under `research/round7/compose/fonts/` and are read from git itself (`git cat-file`), so they need no folder; without them the page falls back to a serif of the machine. `npm test` needs none of these folders: the tests make their own small fixtures, and the one test that reads the repo's own kit measures is skipped by name without them.

What each section reads is said at the top of `tools/review.mjs`. The pure parts are in `tools/review-lib.mjs` and are tested by `tests/tools/review.test.ts`.
