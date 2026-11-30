# Task for the two screen list builders (Nov 30, 2026, about 1:25 AM MT)

Read `/home/user/workspace/dk_decisions/round7/lead/g2/COMMON.md` first. Your half is named in the message that sent you here: MENUS (everything outside a run) or RUN (everything inside a run, from the moment the knight rides out to the results).

## Why
About fifteen writers will each be given a few screens to lay out on four shapes. This list is how the lead hands out the work and knows nothing is missed. A screen or a state missing from the list is one the build chat would have to guess, and Brandon asked for the opposite (Nov 28, 2026: "we get finalize views of whatever everything is actually going to look like").

## Read, line by line
- MENUS: `game-plan/SCREENS-menus.md`, `game-plan/GAME-PLAN-settings.md`, the `menu.` and shared sections of `game-plan/GAME-PLAN-text.md`, `game-plan/GAME-PLAN-exact-rules.md` sections H to J (saves, Back, prompts), the menu rulings in `game-plan/LEAD-RULINGS.md` (LR122 to LR139 and any later ones that name a menu screen), and the Round 6 entries of sheets UI55 and UI67 to UI82 in `references/ROUND6-ENTRIES.json` (fields `new`, `name`, `device`, `change`, `keep`, `test`).
- RUN: `game-plan/SCREENS-run.md`, the `run.` and `card.` sections of `game-plan/GAME-PLAN-text.md`, `game-plan/GAME-PLAN-exact-rules.md` sections A to G, the run rulings in `game-plan/LEAD-RULINGS.md` (LR140 to LR150 and any later ones that name a run screen), and the Round 6 entries of sheets UI56 to UI66 and UI83 to UI86.
- Both: `/home/user/workspace/dk_decisions/round7/lead/KIT-RULINGS.md` and row `LR-U15` of `/home/user/workspace/dk_decisions/round7/rulings_drafter_screens/rows.md` (which screens have no layout yet).

## Write, in `/home/user/workspace/dk_compose/list/`
`screens_menus.json` or `screens_run.json`: a list of screens. For each screen:
- `id` (short, lower case, for a file name: `store`, `world_map`, `level_up`), `title`, `half`, `what` (one line: what the player does here), `plan` (the files and line ranges that describe it), `shapes` (the four, unless the plan says a shape does not have it, with the line), `modal` (true if it is drawn over a dimmed parent, and which parent), `scrolls` (which lists can scroll).
- `moments`: every state of the screen a player can see, each with `id`, `what` (one line), `plan` (file and line), `entries` (the Round 6 entry names that drew it, with their shapes, or empty), `never_drawn` (true if no round has a picture of it), `keys` (text keys it shows, where the plan names them), `numbers` (the save or fixture the plan uses for it, so pictures agree with each other).
  Count as a moment: each tab of a tabbed screen; empty, locked, bought, selected, cannot-afford and maxed states; each prompt; first-time hints; each controller-focus proof; each setting group; text size 125% and 150% on the screens the plan names for it; the states of each control that the plan describes (a toggle off, a slider part full).
- `open`: questions the plan leaves open for this screen (what it shows, where, on which shape), each with file and line.
Also `SCREENS-<half>.md`: the same as a readable table, one row per moment, and at the top the counts: screens, moments, moments never drawn, open questions.

Known never-drawn things to make sure are in the list (find the plan lines for each; if the plan has none, say so): the Settings groups Sound, Danger Marks, Controls and Gameplay; Remap keys; controller and key caps; text size 125% and 150%; Credits; a toggle off; a slider part full; the Supplies cards; Hold used up; the Banish confirm; the best-lord bar; the Guarded hatch on a boss bar.

Check by script before you report: every UI entry of your sheets in `ROUND6-ENTRIES.json` is named in at least one moment; every `plan` line number exists; every key in `keys` is in `GAME-PLAN-text.md`.

## Report
Message `/root` in under 200 words: the counts, the five things you think are most likely still missing, the open questions that most need a ruling. Real time from `TZ=America/Boise date`.
