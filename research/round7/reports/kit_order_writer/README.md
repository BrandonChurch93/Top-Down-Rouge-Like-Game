# Record of kit_order_writer

Helper of Project Planner, Dec 2, 2026. It wrote three files of the build kit of Dusk Knight: `kit/07-QUALITY-BAR.md`, `kit/08-BUILD-ORDER.md` and `kit/09-QA-GAUNTLET.md`. The three files are in the repo once, under `kit/`; no copy of them is here. While they were written they stood in `out/kit/` of the helper's folder, and the notes, the prints and the scripts call them by that place.

## The files

| File | What it is |
|---|---|
| `NOTES.md` | Every slot of the template that could not be filled from Brandon's words or the brief, every choice the helper made itself and why, every place where the template did not fit a game, and the rulings of the lead (KIT-1 to KIT-6, KIT-9, KIT-13, KIT-15, KIT-16, KIT-18, KIT-19, KIT-24, KIT-28, KIT-30) and the sheets of the checker as they were taken in. It says why a line of the kit differs from the template |
| `QUOTES.tsv` | Every quote of Brandon in the three files: the file, the quote, and the line of `PLAN.md` at commit 5cf695e2 or, for his words of the afternoon of Dec 2, 2026, the file and line of the record under `research/round7/lead/mail/p196/`. Written by `tools/check_quotes.py` |
| `QUOTES-CHECK.txt` | The print of the last run of `tools/check_quotes.py`: each quote is an exact substring of `PLAN.md` at commit 5cf695e2, or of the record of his words of Dec 2, 2026 (`HIS-DEC2-AFTERNOON.txt`, `PARTNER-KIT-CHECK.answer.txt`), or one of the template's own quoted strings, listed |
| `PATHS-CHECK.txt` | The print of the last run of `tools/check_paths.py`: every path, ruling number, setting name, config key, command and named section in the three files, with the proof that it exists or the note that the build makes it |
| `TEXT-CHECK.txt` | The print of the last run of `tools/check_text.py`: the lines that are not lines of the template hold ASCII only, no em or en dash, no exclamation point outside his words, and no open slot |
| `tools/check_paths.py` | The script of `PATHS-CHECK.txt` |
| `tools/check_quotes.py` | The script of `QUOTES-CHECK.txt` and `QUOTES.tsv` |
| `tools/check_text.py` | The script of `TEXT-CHECK.txt` |

## Running a check again

The scripts read the three kit files from `out/kit/` beside `tools/`, and write their prints beside `tools/`. So, in this folder:

```
mkdir -p out/kit
cp <repo>/kit/07-QUALITY-BAR.md <repo>/kit/08-BUILD-ORDER.md <repo>/kit/09-QA-GAUNTLET.md out/kit/
python3 tools/check_paths.py
python3 tools/check_quotes.py
python3 tools/check_text.py
rg -n '<FILL' out/
```

`check_paths.py` takes about half a minute. The last command prints nothing when no slot is open. Remove `out/` afterwards: it is a copy of kit files.

## Paths of the planning machine that the scripts read

The scripts hold these paths as they were on the machine of the planning chat. A reader on another machine changes them at the top of each script.

- `/tmp/dk_integrate`: a clone of the project repo. The scripts read it only with `git show 5cf695e2:<path>` and `git grep` at commit 5cf695e2 (`check_paths.py`, `check_quotes.py`).
- `/tmp/dk_tree.txt`: the list of every tracked path at commit 5cf695e2, the same as `git ls-tree -r --name-only 5cf695e2` prints (`check_paths.py`).
- `/home/user/workspace/studio-workflow`: the workflow repo, at commit 7921650 at the last run (f3d58b2 before ruling KIT-15), with `kit-template/kit/`, `HOUSE-RULES.md`, `PERPLEXITY-FACTS.md` and `shared/` (all three scripts).
- `/home/user/workspace/dk_decisions/round7/kit_rules_writer/out`: the files of the helper kit_rules_writer as they stood then. In the repo they are `config/showcase.json`, `kit/CLOCK.json`, `kit/PROGRESS.md` and `AGENTS.md` (`check_paths.py`).
- `/home/user/workspace/dk_decisions/round7/lead/mail/p196/`: `HIS-DEC2-AFTERNOON.txt`, `PARTNER-KIT-CHECK.answer.txt` and `PARTNER-KIT-CHECK-2.answer.txt`, the record of his words after commit 5cf695e2. In the repo they are under `research/round7/lead/mail/p196/` with the same names (`check_quotes.py`, `check_paths.py`).

The plan copy `/tmp/plan_5cf695e2/` of that machine is `PLAN.md`, `README.md` and `game-plan/` of the repo at commit 5cf695e2. These scripts do not read it; they read the same commit through git.

## What the checks do not cover

- `game-plan/SOUND.md`, `game-plan/sound/music.tsv` and `game-plan/sound/MUSIC-PLAN.md` were laid by Project Planner on Dec 2, 2026, after commit 5cf695e2. `check_paths.py` passes those paths, and the sections of `game-plan/SOUND.md` that the kit names, without reading them.
- A heading of `AGENTS.md` or of another kit file that is named in plain words (not in code marks) is not tested by a script. Each was looked up by hand in the files of the other writers, and the checker tests them.
- `check_paths.py` holds two lists typed by hand: `WORDS` (tokens in code marks that are words and not paths) and `BUILD_MADE` (paths the build makes). A token in one of them is passed on that list alone.
