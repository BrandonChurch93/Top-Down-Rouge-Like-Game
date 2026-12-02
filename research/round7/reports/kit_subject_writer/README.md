# Record of kit_subject_writer

Helper of Project Planner, Dec 2, 2026. I wrote two files of the build kit of Dusk Knight: `kit/01-BRIEF.md` and `kit/02-SUBJECT.md`. This folder is what I kept beside them. The two kit files are in the repo once, under `kit/`, and are not copied here.

## The files

| File | What it is |
|---|---|
| `NOTES.md` | Every slot of the template I could not fill from Brandon's words or the brief, every choice I made myself and why, every place the template did not fit a game, and what I mended on each ruling (KIT-2, KIT-3, KIT-4, KIT-6, KIT-15, KIT-16, KIT-19, KIT-24) and on each sheet of the checker. |
| `QUOTES.tsv` | Every passage of Brandon's in the two files: the file, its line, the quote, the line of `PLAN.md` at commit `5cf695e2`, or the line of `HIS-DEC2-AFTERNOON.txt` for his words of the afternoon of Dec 2, 2026. Written by `checks.py`. |
| `QUOTES-CHECK.txt` | Each quote is an exact part of `PLAN.md` at `5cf695e2`, or of `research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt` where the kit line cites that file and types the time of the message. Written by `checks.py`. |
| `PATHS-CHECK.txt` | Each path in code marks: in the repo at `5cf695e2` (`git cat-file -e`), a file of the kit, a path the build makes, or a file laid after `5cf695e2` (printed as LAID). Written by `checks.py`. |
| `TOKENS-CHECK.txt` | Each other word in code marks (setting, heading, sheet code, id, word of a screen): where it was found. Written by `checks.py`. |
| `TEXT-CHECK.txt` | The text added to the template: no slot left, no dash, no exclamation point outside his words, ASCII; the template's headings kept. Written by `checks.py`. |
| `AGREE-CHECK.txt` | Table 5a against the brief; the delivered names, the settled differences, the approved ids and the unit ids against the config. Written by `checks.py`. |
| `PLAN-CHECK.txt` | Each heading named stands in the file named before it; each sheet code named beside a round folder has a picture there; the compose modules named are the folders of the repo. Written by `checks2.py`. |
| `checks.py`, `checks2.py` | The two check scripts. |
| `edits/build02.py` | Made `kit/02-SUBJECT.md` from its body: it lays table 5a of the brief in. Its input, `work/02-body.md`, was the body of the kit file and is not kept here. |
| `edits/fix02.py`, `fix02b.py`, `fix02c.py`, `fix04.py`, `fix15.py`, `fix15b.py`, `fix19.py`, `fix19b.py`, `fix24.py` | The edits made on the rulings, each as old words and new words. They ran once and cannot run again; they are kept to show what changed. |

The prints are of the last run, at 3:43 PM MT, Dec 2, 2026, on the files as mended on ruling KIT-24.

## To run a check again

From a folder that holds the two kit files as `out/kit/01-BRIEF.md` and `out/kit/02-SUBJECT.md`:

```
python3 checks.py
python3 checks2.py
```

Each exits 0 when nothing fails and writes its prints into the folder it is run from.

## Paths of that machine the scripts read

- `/tmp/dk_integrate`: a clone of the project repo, read only by `git show` and `git cat-file -e` at commit `5cf695e2`. The plan copy `/tmp/plan_5cf695e2/` is `PLAN.md`, `README.md` and `game-plan/` of the repo at commit `5cf695e2`; my scripts read the same files by git.
- `/tmp/dk_tree.txt`: the list of every tracked path at `5cf695e2`.
- `/home/user/workspace/studio-workflow/kit-template/`: the kit template.
- `/home/user/workspace/dk_decisions/round7/lead/kit/KIT-BRIEF.md`: the brief of Project Planner for the kit.
- `/home/user/workspace/dk_decisions/round7/kit_rules_writer/out/config/showcase.json`: the config as its writer had it (in the repo: `config/showcase.json`).
- `/home/user/workspace/dk_decisions/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`: Brandon's messages of the afternoon of Dec 2, 2026, kept by Project Planner (in the repo: `research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`). `PARTNER-KIT-CHECK-2.answer.txt` in the same folder: Partner's second check, read only to see that the file exists.
- `/home/user/workspace/dk_decisions/round7/sound_plan_writer/lay/`: the sound plan as laid after `5cf695e2`, read only to see that `game-plan/SOUND.md` and `game-plan/sound/music.tsv` exist.
- `/home/user/workspace/dk_decisions/round7/lead/music/MUSIC-PLAN.partner-v2.md`: the Music Plan as it went to Brandon (in the repo: `game-plan/sound/MUSIC-PLAN.md`), read only for its sha256.
- `/home/user/workspace/dk_decisions/round7/approved_set_compiler/APPROVED.tsv`: the list of approved pictures (in the repo: `references/approved/`).
