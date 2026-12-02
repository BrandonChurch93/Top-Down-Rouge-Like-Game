# The sound plan: the writer's record

The final sound list is `game-plan/SOUND.md`, with the lists and scripts it is made from in `game-plan/sound/`.
This folder is the record of the sound plan writer: how that list was built on Dec 2, 2026 from the sheets of
the nine readers, the rulings of Project Planner and the faults the two checkers found. It holds no copy of a list.

- `NOTES.md`: what stands, what was merged or dropped and why, the writer's own choices, what is not checked.
- `MERGE-LOG.tsv`: every reader row that was joined, split or reworded, with the reason.
- `SOUND.frame.md`: the text of `SOUND.md` before `render.py` writes the figures and the tables into it.
- `build.py`, `render.py`, `notes.py`, `lib_readers.py`, `resnap.py`, `view.py`, `card_check.py`, `attack_rows.py`,
  `frame_parts.py`, `lay.py`: the build. `src/` holds the writer's choices that `build.py` reads.
- `patch_*.py`: each change after a ruling or a checker's fault, named by the clock (Mountain Time). Each was run once.

To make the figures again nothing here is needed: run `python3 budget.py`, `python3 counts.py` and
`python3 cut.py NUMBER` in `game-plan/sound/`. To build the list again from the readers' sheets, put the files of
this folder and of `game-plan/sound/` into one folder beside the readers' folders and `lead/sound/BRIEF.md`, set
`PLAN_MD` to the path of the plan's `PLAN.md`, and run
`LOCK_IDS=1 python3 build.py && python3 budget.py && python3 counts.py && python3 render.py && python3 notes.py`.
No script makes an ElevenLabs call. No credit was spent.
