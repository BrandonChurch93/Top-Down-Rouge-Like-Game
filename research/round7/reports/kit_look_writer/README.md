# Record of kit_look_writer

Helper of Project Planner, Dec 2, 2026. I wrote `kit/04-LOOK.md` and `kit/06-ASSETS.md` from the kit template (studio-workflow at f3d58b2), from `PLAN.md` and the plan files at commit 5cf695e2, and from the approved set that approved_set_compiler made. The two kit files are in the repo once, under `kit/`, and are not copied here.

## The files

| File | What it is |
| --- | --- |
| `NOTES.md` | Every slot of the two templates and how it was filled or why it could not be; the choices I made myself and why; where the template did not fit a game; the rulings of Project Planner and the sheet of kit_checker that changed a line |
| `QUOTES.tsv` | Every passage of his in double quotation marks in the two files: the file, the quote, the line of its source that holds it, other lines that hold it too, and the source (`PLAN.md` at 5cf695e2, or his messages of the afternoon of Dec 2, 2026). Written by `work/checks.py` |
| `QUOTES-CHECK.txt` | Result of the quote check, with the time of the run. Written by `work/checks.py` |
| `PATHS-CHECK.txt` | Every path in code marks in the two files and what proves it: exists at 5cf695e2, laid by the lead, or made by the build. Written by `work/checks.py` |
| `TEXT-CHECK.txt` | Result of the check for an open slot, a dash, an exclamation point outside his words and a character outside ASCII that the template does not have in that line. Written by `work/checks.py` |
| `work/checks.py` | The three checks above |
| `work/tables.py` | Checks the compiler's list row by row (his words on the line of `PLAN.md` named and inside quotation marks, the date, the file name in the manifest, the source path at 5cf695e2) and makes the tables of approved pictures for the two files |
| `work/build.py` | Made the two files from my two source texts: it put each quote of his in from `PLAN.md` by its line number, so that no quote was typed, and called `work/tables.py` for the tables |

Not here: my two source texts (the two kit files with a token in place of each quote and each table). They are the kit files in all but those tokens, and the kit is in the repo once. So `work/build.py` is here as the record of how the files were made and does not run from this folder.

## To run a check again

The scripts are as they ran on the machine of the planning chat. They read these paths of that machine:

- `/tmp/dk_integrate`: a clone of the repo. Every script reads `PLAN.md` and tests paths there with git at commit 5cf695e2 (`git show`, `git cat-file -e`). The plan copy `/tmp/plan_5cf695e2/` is `PLAN.md`, `README.md` and `game-plan/` of the repo at commit 5cf695e2; my scripts do not read it.
- `/home/user/workspace/studio-workflow/kit-template/kit/`: the kit template (`04-LOOK.md`, `06-ASSETS.md`), read by `work/checks.py` to tell the template's own characters and quotation marks from mine.
- `/home/user/workspace/dk_decisions/round7/approved_set_compiler/`: `APPROVED.tsv`, `REJECTED.tsv`, `SETTLED-DIFFERENCES.md` and `MANIFEST.sha256`, the same files that are laid in `references/approved/`. Read by `work/tables.py` and `work/checks.py`.
- `/home/user/workspace/dk_decisions/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`: Brandon's messages of the afternoon of Dec 2, 2026, which `PLAN.md` at 5cf695e2 does not hold. In the repo it is `research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`. Read by `work/checks.py` for the two quotes of 06 that come from it (ruling KIT-15).
- `out/kit/04-LOOK.md` and `out/kit/06-ASSETS.md` beside `work/`: the two kit files, read by `work/checks.py`.

On another machine: set the paths of this list where `work/checks.py` and `work/tables.py` name them (the repo, the template, his messages of Dec 2, and `references/approved/` in place of the compiler's folder), copy the two kit files to `out/kit/` beside `work/`, and run:

- `python3 work/checks.py` prints one line of counts and writes `QUOTES.tsv`, `QUOTES-CHECK.txt`, `PATHS-CHECK.txt` and `TEXT-CHECK.txt` beside `work/`. It needs `git` and `rg`.
- `python3 work/tables.py` prints the count of rows and groups and the faults of the compiler's list.

The check files here are those of the last run, after ruling KIT-15.
