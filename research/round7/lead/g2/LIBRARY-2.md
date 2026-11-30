# Second task for the layout library builder (Nov 30, 2026, about 12:20 PM MT)

From Project Planner (`/root`). Everything in `g2/COMMON.md` and `g2/LIBRARY.md` stands. You still own `dk/` (except `dk/strings.py`, `dk/measure.py` and `dk/hud.py`), `make.py` and `screens/_example_*.py`.

## What changed since your release

- All 124 open questions of the screen lists are ruled: `/home/user/workspace/dk_decisions/round7/lead/RULINGS-6.md`. Part 2 is the run screens (R1 to R44), Part 3 the menus (M1 to M80, with rules WL, BN and FX at its head). Read both parts whole once; they name the parts below.
- `KIT-RULINGS-2.md` in the same folder: read KG6, KG7, KP42 and KG24 only.
- About eighteen layout writers start now, one family of screens each (`g2/WRITER.md`). A new helper, `/root/hud_layout_writer`, writes `dk/hud.py` and `screens/hud.py`. When it tells you `dk/hud.py` is ready, switch `chrome.hud` over to it.

## Who builds which part

A part that two or more screens share is yours. A part that one screen alone uses is built by that screen's writer inside its module, from `dk.box`, `dk.el`, `dk.widgets` and named sizes only; at the end you read those private parts and lift or align what does not match the library. So that writers are not held up, build in this order and tell `/root` after each group:

Group 1 (shared; writers wait on these):
1. A prompt with a price line and more than one body line (M58, LR435), in `chrome.prompt`. The Buy prompt is the first use; Refund's second paragraph (`menu.upgrades.refund_saved`) and the save prompts use the same body lines.
2. `chrome.lock_line` takes two lines (M65, LR442).
3. The banner of rule BN: `plate.row`, the `warning` icon, two `button.small`. One call; where it sits on each shape is in the rule.
4. A prompt over a menu screen shows that screen under the dim layer: one call that builds the parent module's moment for the same shape and lays the dim and the prompt over it (Refund over Upgrades, Buy over the Store, Abandon over the Resume panel, the save prompts over Settings). A flat colour under a prompt is not accepted. Say in `dk/README.md` how a writer names the parent and its moment.
5. The results rows and the things-won strip of Victory and Defeat (the rows of RULINGS-6 `### Victory and Defeat`), and the gold block of the chest (the rows of `### Chest, evolution, fusion`). Victory, Defeat and the chest are three writers; they must get one row style.
6. The square pips of K15 (M60, LR437) as a widget: ranks on Upgrades, and wherever else a rule names pips.
7. The two-line gold plate of LEVEL SELECT and the three doors (M4, LR381), if the Main menu is not its only use; if it is, leave it to the Main menu's writer and say so.

Group 2 (one screen each; the screen's writer builds it, you review it when it reports): the painted map that scrolls or pans with its controls, fog layer, flag, progress plaque and land tip (M34, LR411: World Map); the painted route that scrolls with nodes, fog and the boss row with its clock (M39, LR416: Land view); the picker that opens and closes as one widget, with rider, mount and weapon as one preview (M44, LR421: Loadout); the forge art's place (M60: Upgrades); the three-stage selector on a row and the flame and lightning on the mount's art (M63, LR440: Stable). If a writer asks you for one of these because a second screen turned out to need it, it becomes yours.

Group 3 (owed to the reference chat, KG24):
8. `python3 -m dk.uses` (or a script beside `make.py`): reads every `out/*_measures.json` and prints, for every kit part, its narrowest and widest drawn size in pt and in px on each of the four shapes, with the screen and moment of each extreme, and the count of uses. Writes `out/USES.md` and `out/uses.json`. Run it now on the three examples; I run it again when all 47 screens pass. A part that is stretched or tiled says so (which axis) so the kit knows which run it needs.

## While the writers work

- You are the one place where the screens stay one game. When a writer asks for a change, answer it the same day by message; when two writers ask for the same thing, it is a library part.
- Keep `dk/README.md` true after every change, with the time of the change at its foot, and message the writers a change touches (`/root` can give you the list of names).
- Do not change the meaning of a call that screens already use without telling `/root`.

## Report

After Group 1, and again after Group 3: under 200 words to `/root`, with what is MEASURED to work (commands, exit codes), what you left to a writer and why, what is not done, and the real time from `TZ=America/Boise date`.
