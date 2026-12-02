# Record of kit_rules_writer

Helper of Project Planner, Dec 2, 2026. It wrote seven files of the build kit of Dusk Knight:
`AGENTS.md`, `kit/00-README.md`, `kit/10-KICKOFF.md`, `kit/PROGRESS.md`, `kit/CLOCK.json`,
`kit/addenda/README.md` and `config/showcase.json`. Those files are in the repo once, at those
paths, and are not copied here.

## The files

| File | What it is |
| --- | --- |
| `NOTES.md` | The count of template slots, the slots that hold a plain not-stated line, every choice the writer made itself and why, where the template did not fit, and every fault mended, by ruling and by the checker's fault id |
| `QUOTES.tsv` | Every quote of Brandon's in the seven files: the file, the quote, and its line in `PLAN.md` at commit 5cf695e2 or the mail file that holds it. Written by `check.py` |
| `QUOTES-CHECK.txt` | The print of the last run of `check.py` |
| `check.py` | The checks run before every mail |
| `build_config.py` | Writes `config/showcase.json` |
| `build_kickoff.py` | Writes `kit/10-KICKOFF.md` |
| `KEYS_READY` | An empty marker. `build_config.py` takes the list of approved pictures only when it stands beside the script |

`AGENTS.md`, `kit/00-README.md`, `kit/PROGRESS.md`, `kit/CLOCK.json` and `kit/addenda/README.md`
were written by hand from the template; no script makes them.

## The commands

Each script was run in the writer's folder, with the seven files under `out/` beside the script
(`out/AGENTS.md`, `out/kit/`, `out/config/`). To run one again in the repo, lay the scripts in an
empty folder and copy the seven files into `out/` beside them, or change the paths at the top of
each script.

- `python3 build_config.py` writes `out/config/showcase.json`. It stops if a settled quote is not
  on the line of `PLAN.md` that it names, or if the sha256 of `keys.json` is not the one the
  compiler mailed.
- `python3 build_kickoff.py` writes `out/kit/10-KICKOFF.md`. It cuts the opening prompt out of
  section 9 of the brief and changes two of its lines, Render host and Notes, as ruling KIT-15
  says (points I and P).
- `python3 check.py` prints its result and writes `QUOTES.tsv` and `QUOTES-CHECK.txt`. It checks:
  no unfilled slot; both JSON files valid; every quote of Brandon's an exact substring of `PLAN.md`
  or of his words in the two mail files; no character outside ASCII, no em or en dash and no
  exclamation point in the lines that differ from the template; the opening prompt equal to
  section 9 of the brief but for the two lines named above; every config key named with a dot
  in the files present in the config. The last line is `RESULT: PASS` or the faults.

## Paths of the machine that the scripts read

- `/tmp/dk_integrate`: a clone of the repo. The scripts read `PLAN.md` at commit 5cf695e2 from it
  with `git show 5cf695e2:PLAN.md`, and nothing else.
- `/home/user/workspace/studio-workflow/kit-template`: the kit template (`check.py`).
- `/home/user/workspace/dk_decisions/round7/lead/kit/KIT-BRIEF.md`: the lead's brief
  (`check.py`, `build_kickoff.py`).
- `/home/user/workspace/dk_decisions/round7/lead/mail/p196/`: `HIS-DEC2-AFTERNOON.txt` and
  `PARTNER-KIT-CHECK.answer.txt`, his words of the afternoon of Dec 2, 2026 (`check.py`). In the
  repo they are `research/round7/lead/mail/p196/` with the same names.
- `../approved_set_compiler/keys.json`, beside the writer's folder: the list of the approved
  pictures (`build_config.py`), made by the helper approved_set_compiler. In the repo the same
  list is the `keys` of `config/showcase.json`.

Two tokens stood in the files when they left this writer: `KIT_COMMIT` (in `kit/PROGRESS.md` and
`kit.commit`) and `PLAN_COMMIT` (in `plan.commit`). Project Planner replaced them at the lay, so
a run of `build_config.py` writes the tokens again, not the commits.
