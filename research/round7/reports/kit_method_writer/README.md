# Record of kit_method_writer

Helper of Project Planner, Dec 2, 2026. It filled two files of the kit from the template:
`kit/03-METHOD.md` and `kit/05-ARCHITECTURE.md`. The two files are in the repo once, under `kit/`; no copy is here.

## The files

- `NOTES.md`: every slot that his words or the brief did not fill, every choice the writer made itself and why, every place where the template did not fit a game, and the rulings of the lead that were taken in.
- `QUOTES.tsv`: every quote of Brandon's in the two files, with the file and the line of `PLAN.md` at commit 5cf695e2 that holds it. His words of the afternoon of Dec 2, 2026 are not in `PLAN.md`; their rows name the message of `research/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt`.
- `check.py`: the script that made the three prints below. It is the script as it was run, unchanged.
- `PATHS-CHECK.txt`: every path, ruling number, setting name, unit id and config key between code marks in the two files, each with OK (exists at 5cf695e2), MADE (a path the build or the kit makes), ABSENT (named by a ruling, laid after 5cf695e2), RULED (a key that ruling KIT-15 names and that is not yet in the files of kit_rules_writer when the script runs; none in the last run) or FAULT.
- `QUOTES-CHECK.txt`: every text between double quotation marks in the two files, tested as an exact substring of its line of `PLAN.md`, or of its message of the file of his words of that afternoon.
- `CHARS-CHECK.txt`: the added lines tested for characters outside ASCII, dashes and exclamation points, and the search for an open slot.

The three prints are those of the last run, made on Dec 2, 2026 after rulings KIT-15, KIT-16, KIT-19 and KIT-24. Their line numbers are those of the two kit files as they stood then.

## The command

`python3 check.py`

It works in the folder it lies in, writes the three prints there over the old ones, and ends with 0 only when no line says FAULT.
It reads the two kit files as `out/kit/03-METHOD.md` and `out/kit/05-ARCHITECTURE.md` beside itself, and `QUOTES.tsv` beside itself.
The writer's `out/` is not in this record. To run it again from this folder in the repo:

    mkdir -p out/kit
    cp ../../../../kit/03-METHOD.md ../../../../kit/05-ARCHITECTURE.md out/kit/
    python3 check.py

It needs `git`, `rg` and Python 3.

## Paths of the planning machine that the script reads

They are set in the first lines of `check.py`; change them there on another machine.

- `/tmp/dk_integrate`: a clone of the repo, read only through `git show 5cf695e2:<path>`. Read from it: `PLAN.md`, `game-plan/LEAD-RULINGS.md`, and the plan files that the script searches for a setting name or an id.
- `/tmp/dk_tree.txt`: the list of every tracked path at 5cf695e2. It is the same as the print of `git ls-tree -r --name-only 5cf695e2`.
- `/home/user/workspace/studio-workflow/kit-template/kit/`: the template's `03-METHOD.md` and `05-ARCHITECTURE.md`, to tell an added line from a line of the template.
- `/home/user/workspace/dk_decisions/round7/kit_rules_writer/out/config/showcase.json`: the config as its writer left it, for the config keys and the commands. In the repo it is `config/showcase.json`. Beside it, `out/kit/CLOCK.json` of the same writer, for the keys of the clock; in the repo it is `kit/CLOCK.json`.
- `/home/user/workspace/studio-workflow/HOUSE-RULES.md` and `PERPLEXITY-FACTS.md` there: the shared rules, to test a sentence that the kit files give word for word. In the repo they are under `kit/shared/`.
- `/home/user/workspace/dk_decisions/round7/lead/mail/p196/HIS-DEC2-AFTERNOON.txt` and `KIT-15.sent.txt` there: his words of the afternoon of Dec 2, 2026, and the ruling whose words the kit files give. In the repo they are under `research/round7/lead/mail/p196/`. `PARTNER-KIT-CHECK-2.answer.txt` in the same folder is tested only for being there.

The script does not read the plan copy `/tmp/plan_5cf695e2/`, which is `PLAN.md`, `README.md` and `game-plan/` of the repo at commit 5cf695e2; it reads the same text from the clone. The two copies of `PLAN.md` were compared and are the same.
