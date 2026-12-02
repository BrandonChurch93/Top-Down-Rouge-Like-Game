# Record of the approved set compiler

This folder is the record of the helper that compiled the list of approved reference pictures for Dusk Knight on Dec 2, 2026. The list itself, its README and the six contact sheets are in `references/approved/` and are not copied here.

## The files

| File | What it is |
|---|---|
| `NOTES.md` | Every reading made, the ids with no file of their own, the doubts and the lead's ruling on each, what was left out and why, the candidates, the counts |
| `build.py` | Holds the list as a spec. Writes `APPROVED.tsv`, `keys.json`, `MANIFEST.sha256` and `work/candidates.json` |
| `gen_docs.py` | Writes `README.md`, `SETTLED-DIFFERENCES.md` and `REJECTED.tsv` of `references/approved/`. Stops if a quote is not on its line of `PLAN.md` |
| `make_sheets.py` | Writes `contact-sheet-1.jpg` to `contact-sheet-6.jpg` |
| `gen_notes.py` | Writes `NOTES.md`. Stops if a quote is not on its line of `PLAN.md` |
| `verify.py` | Proves `APPROVED.tsv`, `keys.json` and `MANIFEST.sha256` against the repo. Writes `VERIFY.txt` |
| `VERIFY.txt` | The print of the last run of `verify.py`, Dec 2, 2026. Its last line starts with `PASS` |
| `work/candidates.json` | Where more than one clean file could be the picture: the candidates and the take that was taken. Written by `build.py`, read by `gen_notes.py` |

## To run a script again

Each script reads and writes beside itself. So first put the scripts and `work/` in one folder with `APPROVED.tsv`, `keys.json` and `MANIFEST.sha256` from `references/approved/`. Then, in that folder:

```
python3 build.py 2>work/build.log
python3 gen_docs.py
python3 make_sheets.py
python3 gen_notes.py
python3 verify.py
```

`build.py` writes the three list files anew, so run it only to rebuild the list. `verify.py` alone is enough to check the list. Each needs Python 3 with Pillow.

## Paths of the planning machine that the scripts read

- `/tmp/dk_integrate`: a worktree of the repo with every blob of commit `5cf695e2` in its store. All five scripts read it, and only read it, with `git show` and `git ls-tree`. On another machine, change the path `/tmp/dk_integrate` near the top of each script to a clone that holds `5cf695e2`.
- `/usr/share/fonts/truetype/dejavu/`: the two DejaVu Sans fonts. Only `make_sheets.py` reads them.
- The scripts do not read the plan copy `/tmp/plan_5cf695e2/` (that copy is `PLAN.md`, `README.md` and `game-plan/` of the repo at commit `5cf695e2`). They read `PLAN.md` from the repo itself.

The Builder's check of the approved pictures is not here. It is `sha256sum -c MANIFEST.sha256`, run in `references/approved/`.
