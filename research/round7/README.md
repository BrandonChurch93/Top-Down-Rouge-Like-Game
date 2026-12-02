# Round 7: what is in this folder

Project Planner, 11:12 AM MT, Wed Dec 2, 2026 (clock read). Every count on this page is MEASURED by the script that laid the files, `lead/integrate3/push/stage_push.py`, at that time, against commit c34ab152. Its list of every file it laid is `lead/integrate3/push/manifest_push.tsv`; what it left out, file by file with the reason, is `lead/integrate3/push/stayed_out.tsv`. Files added after that time are not in these counts.

| Folder | What it holds | Files | MB |
|---|---|---|---|
| `compose/` | the compose tool, its parts, the screens it drew and their records (the rows below are parts of it) | 8,459 | 1006.9 |
| `compose/screens/` | one module a screen: what stands on it, in which moments and shapes | 54 | 2.1 |
| `compose/layouts/` | the layouts of the fourth drawing, one a picture, with `LAYOUTS.tsv` | 3,914 | 100.5 |
| `compose/gallery/` | the pictures of the fourth drawing at 100% text size | 3,246 | 691.8 |
| `compose/look/` | each screen as it was closed: `DIFF.md`, `OPEN.md`, `RULES.md` | 299 | 59.0 |
| `compose/known/` | the crops of the known items | 76 | 35.9 |
| `compose/list/` | the lists the screens are drawn from | 17 | 1.3 |
| `compose/k-measure/` | the K records for the kit's cutter | 601 | 103.8 |
| `lead/` | the lead's rulings, mails, checks and tools | 19,313 | 345.0 |
| `reports/` | the helpers' reports, one folder a helper | 3,965 | 619.9 |
| all of `research/round7/` | | 31,750 | 1971.8 |

## Read first

- `compose/STAND-INS.md`: what on the composed screens is a stand-in and what ends it.
- `compose/KNOWN-ITEMS.md` with `compose/KNOWN.tsv` and `compose/known/`: the known items of the fourth drawing, each with its cure.
- `compose/README.md` and `compose/RELEASE-NOTE.md`: the tool and which release this copy is.
- `lead/machine/README.md`: the rulings name files, folders and commands of the planning machine; this table says for each where it stands in the repo or that it was not kept.
- `reports/WHAT-IS-HERE.md`: what of the helpers' folders is here and what stayed out.

## What is not here

- The pictures at 125% and 150% text size are not in the repo. Their layouts are: of the 3,913 layouts in `compose/layouts/`, 1,296 are at 100%, 1,306 at 125% and 1,311 at 150% (`LAYOUTS.tsv`, column `text_size`; a file of the larger sizes ends in `_t125.json` or `_t150.json`). The gallery holds 3,246 pictures, all at 100%.
- The layouts as the render farm sent them are not kept a second time under `lead/farm/r4/layouts/`. `compose/layouts/LAYOUTS.tsv` gives for each layout the md5 here and the md5 as sent (`farm_md5`); 660 of 3,913 differ, in path values turned from the planning machine's paths to the repo's.
- From the lead's folder, 4 files (30.6 MB) stayed out: a packed copy of the logs that lie unpacked beside it.
- From the lead's folder, 7 files (0.0 MB) stayed out: laid in its own place by this script.
- From the lead's folder, 12 files (19.8 MB) stayed out: pages of sheets, pictures only, the sheets themselves are under references/.
- From the lead's folder, 3,913 files (100.0 MB) stayed out: the layouts of round 4 are in compose/layouts/.
- `compose/list/screens_run.json` is the screen list builder's order of Nov 30 and is stale (Level up has 15 of its 21 moments there). No script reads it. The screens' modules under `compose/screens/` govern.
