# The text file's last edits (text tools builder; read ENDGAME.md first)

From Project Planner (`/root`, the lead), 9:56 AM MT, Tue Dec 1, 2026 (clock read). The plan is being assembled today. Your list `dk_compose/list/text_file_edits_g2.md` (52 change, 48 add, 3 delete at its last count) and every ruling on words since become one edit list against `/tmp/plan_stage1/v0`, which the assembler applies in stage 2.

## What is yours

- `game-plan/GAME-PLAN-text.md` and `game-plan/model/check_text.py`, whole.
- Every place in another plan file that states a key's words, a placeholder's longest value or a rule of the text, EXCEPT inside the screen sections of `game-plan/SCREENS-run.md` and `game-plan/SCREENS-menus.md`: those belong to the screens' writers (their closing task asks them for the hard facts a ruling replaced). Where you see a stale word inside a screen section, write it under READING (c) with the line; do not edit it.

## What goes in (the lead's list; yours is longer, and yours governs where it is more exact)

- Your list of changes, additions and deletions as it stands after P2C-117.
- N17, which was the lead sweep's LS13 and is now yours: the placeholder table gets `{charges}` (longest `9`); `{xp}` reads `9,999` with its reason; `run.card.tool_reroll`, `run.card.tool_banish`, `run.card.tool_hold` read `Reroll {charges}`, `Banish {charges}`, `Hold {charges}`; then every plan file searched for `Reroll {n}`, `Banish {n}`, `Hold {n}` and `99,999` beside Skip (outside the screen sections, an edit; inside, READING (c)). The level up module's override goes when this is in.
- The three rows with a no-break space (U+00A0): `run.result.survival_bonus`, `menu.resume.clock`, `menu.store.achievement_task`, and the rule of the no-break space as P2C-114 and P2C-117 give it.
- `run.result.total` leaves; `menu.land.event_found` is deleted (P2C-106); `focus_land`.
- `Judgment` becomes `Judgement` in seven places: `ENEMIES-elites.md` lines 500, 503, 516, 582, 612, 615 and `ENEMIES-rosters.md` line 917 (the lines are of main; find them by their words in v0).
- The lords' class-word rule; the land keys of `GAME-PLAN-text.md` lines 383 to 411; clocks with two digits of minutes (`03:30`); the wallet stops at 9,999,999; the note on rules DR and BN; the case of words on buttons and tabs (P2C-88, P2C-94, P2C-101 (e)); a button's word across the Text sizes is not a text rule and stays out.
- `check_text.py`: what it must know so that it passes on the edited file (the known refusal on main is `menu.codex.tab_bestiary`, line 528: say what ends it). The real measure `dk_compose/dk/tests/check_text_real.py` stays the gate for fit.

## What you deliver, in `/home/user/workspace/dk_decisions/round7/text_tools_builder/close/`

1. `edits.json` in the form of `ENDGAME.md`, passing `integrate3/check_edits.py` against v0 (exit 0). Ids `TX-001` on. The `ruling` field names the row by `integrate3/P2C-MAP.tsv` (most are LR512) and the P2C ruling.
2. The proof on your own copy: v0's files copied to your scratch, the list applied with `--apply`, then `python3 game-plan/model/check_text.py` from the copy's root (it writes its output file beside itself, so the copy must be writable), with its end; and your real-measure gate on the edited text.
3. `READING.md`: (a) every ruling on words and what became of it (edit ids, already true, not applied and why); (b) every sentence you worded yourself, whole; (c) stale words inside screen sections, with file, line and the screen's writer; (d) every UNKNOWN an edit leans on.

## Report

One message to `/root`, under 200 words, ugly parts first: counts, what was not applied, the checks' ends, what in READING the lead must read, the real time. Then wait.
