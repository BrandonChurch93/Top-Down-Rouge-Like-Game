# The gallery of the composed screens: task for the gallery builder

From Project Planner (`/root`, the lead), 3:17 AM MT, Wed Dec 2, 2026 (clock read). Read first, whole: `/home/user/workspace/dk_decisions/round7/lead/integrate3/ENDGAME.md` (what finished means, how a file is named in the repo, the rules for everything written). Report to `/root` by message only, under 150 words, ugly parts first, with the real time (`TZ=America/Boise date '+%-I:%M %p'`).

## What it is for

Brandon, about 5:20 PM MT, Nov 28, 2026: "Then we can regenerate any of these screens that needs to change so we get finalize views of whatever everything is actually going to look like." The composed screens are those views. The gallery puts them in the repo so that he, and the build chat after him, can open every screen at every moment on the four shapes without running a tool.

## What stands where

- The pictures: `/home/user/workspace/dk_compose/out/<module>/<moment>_<shape>.webp` at Text size 100% (the same name with `_t125` or `_t150` is the larger Text size and is not in the gallery). Lossy WebP at quality 92, as the compose tool wrote them. Shapes: `upright_phone`, `sideways_phone`, `ipad`, `computer`.
- The layout a picture was drawn from: `/home/user/workspace/dk_compose/layouts/<module>/<moment>_<shape>.json`.
- The 49 modules: the keys of `/home/user/workspace/dk_decisions/round7/lead/farm/r3/split.json` taken together. Not in the gallery: `_example_parts`, `_example_pause`, `_example_store`, `examples`, `proof`.
- Which screen and which row a module belongs to: the table in ENDGAME.md (LR492 to LR510), and LR517 for `packs` and `pack_page`. `kit_swatch` and `app_icon`: say where you put them and why.
- In the repo the gallery stands at `research/round7/compose/gallery/`.

## What you make

One script, `lead/gallery/make_gallery.py --out <folder> [--modules a,b]`, that writes:

1. `<folder>/<module>/<moment>_<shape>.webp`: the picture itself, byte for byte, as a hard link (`os.link`; the disk has about 600 MB free and the set is about 600 MB, so no copy). If a link cannot be made, stop and say so. Do not copy.
2. `<folder>/<module>/thumbs/<moment>_<shape>.jpg`: a small picture that fits inside 440 by 440 px, JPEG at quality 80. All thumbs together must stay under 40 MB: measure, and say the number.
3. `<folder>/<module>/README.md`: the screen's name and row, then one table, a moment a line, the four shapes across, each cell the thumb as a link to the picture beside it. Moments in the order the module itself draws them (read it from the module or its list under `dk_compose/list/`; say which you used). Where a layout carries its own line on what the moment shows, set that line under the moment's name, word for word in code marks; invent none. A moment that is not drawn on a shape leaves its cell empty.
4. `<folder>/README.md`: what the gallery is, in at most twelve plain lines (the head I give below, to be filled at the end), then one table of the 49 modules by screen: screen, row, module as a link, moments, pictures.
5. `<folder>/GALLERY.tsv`: module, picture, its bytes and md5, its layout file and the layout's md5, and whether the layout is older than the picture (it must be).

The head of `<folder>/README.md`, a PROPOSAL of Project Planner, with the four `{...}` filled by the script from arguments I give at the end:

```
# The composed screens

Every screen of the game at every moment it has, on four shapes: an upright phone, a sideways phone, an iPad and a computer. {pictures} pictures of {modules} modules, drawn on {date} by the compose tool ({release}) from the layouts under `research/round7/compose/layouts/`, with the landed kit pieces and the game's own words at Text size 100%.

These are pictures of an arrangement, not of the running game. The layout files govern arrangement; a picture shows what its layout gives. What on them is still a stand-in, and what ends it, is listed in `research/round7/compose/STAND-INS.md`. The larger Text sizes (125% and 150%) have their layouts in the repo and no pictures here.
```

## Rules

- You judge no picture and change none. You write no word about how a screen looks.
- Quotation marks stand around Brandon's words alone. A file's or a layout's words stand in code marks. No dashes. Never the words scrape or crawl.
- Nothing is written under `dk_compose/`. Scratch under `/tmp/gallery_builder/`.
- No commit, no push.

## Now

Build the script and try it on three modules of your choice into `/tmp/gallery_builder/trial/` (thumbs and links; the trial costs no more than 3 MB). Check on the trial: every link in every README leads to a file that exists; every picture's md5 equals its source's; the tables read right when the Markdown is rendered (render one README to HTML and open it, or read the table rows by code). Then one line to me with the script's md5, the trial's folder, the thumbs' bytes for the three modules and what the whole would come to.

## Then, on my mail

Round 4, the last drawing round, is drawn this morning. When it is read I mail you the folder to write into, the four values of the head and the hour. You run the whole, check it the same way and report the counts. Until then nothing more.
