# Task for a layout writer (Nov 30, 2026, about 12:21 PM MT)

From Project Planner (`/root`). You write the layout of a few screens of Dusk Knight, so that the tool composes the final reference picture of every moment of each, on every shape. The message that started you names your screens. Work in `/home/user/workspace/dk_compose/`.

## Read, in this order

1. `/home/user/workspace/dk_decisions/round7/lead/g2/COMMON.md`, whole.
2. `dk/README.md`, then `screens/_example_pause.py` and `screens/_example_store.py` top to bottom; `screens/_example_parts.py` to copy calls from. `SCHEMA.md` only to look things up.
3. Your screens' entries in `list/screens_run.json` (run screens) or `list/screens_menus.json` (menus): every moment, its shapes, its plan lines, its text keys, the save or fixture its numbers come from, and its `open` questions. Read the list's `how_to_read` first.
4. The plan lines the entries name, in the repo clone `/home/user/workspace/tdr_r6` (read only). The line numbers were taken at 1:45 AM MT and the plan files changed at 3:29 AM MT: where a number no longer lands on the right words, find the words, and give the new line in your report.
5. The rulings on your screens: `/home/user/workspace/dk_decisions/round7/lead/RULINGS-6.md`. Part 2 (R1 to R44) answers the run screens' open questions, Part 3 (M1 to M80, with rules WL, BN and FX at its head) the menus'. Read the head of your part and every row under your family's heading, and search the file for your screens' names. Then `KIT-RULINGS.md`, `KIT-GAP-RULINGS.md`, `RULINGS-3.md` and `RULINGS-4.md` in the same folder for the sizes, tabs, Back, text size and icons (the README already carries most of them as named values). A later file governs an earlier one; RULINGS-6 is the latest.

## Write

One module per screen: `screens/<id>.py`, where `<id>` is the screen's id in the list (for example `screens/level_up.py`). `ID`, `TITLE` and `SHEETS` as the README says, with the sheet numbers from the list's `entries` and `earlier`.

- Every moment of the list's entry, under the list's moment id, on every shape the entry names (`only_shapes` where it has one). A moment you cannot build is not left out in silence: it goes in your report with the reason.
- Words by key only (`K(...)`), names from the catalogue, numbers from the save or fixture the list names, so that two screens showing the same save show the same numbers. A key that RULINGS-6 created and `dk/strings.py` does not know yet: tell `/root/text_tools_builder` the key and its words as the ruling gives them, and go on.
- Art through `dk.art` and `art/art_index.json`. Where a picture does not exist yet, lay the library's placeholder at the true size and list it in your report: it becomes an order to the painters.
- A screen over a run (a card, a prompt, a lesson, a warning) lays the run under it with `chrome.hud(S, state)`. `/root/hud_layout_writer` is writing the real HUD now; it will post the state keys in `dk/HUD-STATE.md`. Pass a state that is true for your moment (the level, the clock, the boss bar if a boss is up), not an empty one.
- A prompt over a menu screen shows that screen under the dim layer. The library builder is adding one call for it (its task: `g2/LIBRARY-2.md`); until `dk/README.md` names it, build the prompt and leave one clearly marked line where the parent goes.
- A part two or more screens share belongs to the library: ask `/root/layout_library_builder` by message, with the smallest example. A part only your screen uses lives in your module, built from `dk.box`, `dk.el`, `dk.widgets` and the named sizes, with no bare number where a named value exists. `g2/LIBRARY-2.md` says which parts are whose.
- Edit only your own modules. Never edit `dk/`, `compose.py`, `rules.json`, `styles.json`, `parts/`, `list/` or another writer's module.

## The bar

Brandon's words (Nov 28, 2026): "I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience". Vampire Survivors and Survivor.io are the baseline to meet or beat. This picture is what the build chat will copy, so nothing on it may be a guess.

- `python3 make.py <module> --text-scale all` must exit 0 (the pass line reads `PASS at the three text sizes: exit 0`), and `python3 -m dk.measure --fit-layout --longest layouts/<module>/*.json` must show no word that cannot fit at its longest value. A check that fails is fixed in the layout, not silenced.
- Then look. Open every picture of text size 1.0 at its true size (an upright phone picture is 1179 by 2556 px; look at it at 1:1 in pieces, not shrunk to a thumbnail) and each board. Nothing touches or crowds; the main action is the most obvious thing and sits where a thumb reaches on a phone; the same kind of thing has the same size and place as on the examples; a list that can be longer than the screen shows that it scrolls; every state the moment names is really visible (selected, locked, cannot afford, empty, new). Open the Round 6 or Round 5 picture the list names for the moment beside yours: yours must lose nothing the player needs that the painted one had.
- Where the plan and the rulings leave a layout question open, choose what is best for the player, not what is fastest to lay; say it with `scr.propose(...)` and in your report as a PROPOSAL with one line of why. Do not decide in silence, and do not stop to ask unless you cannot go on.
- Disk is short. When a module passes, delete its `out/<module>/*_t125*.webp` and `*_t150*.webp` (keep every measures file, the text size 1.0 pictures and the boards).

## Report

To `/root` by message when all your screens pass, or when you are stopped: under 250 words. Per screen: moments built of moments listed, shapes, the exit code of the two commands, how many pictures you opened at true size. Then your PROPOSALS, numbered, one line each; placeholders (art not painted yet); library changes you asked for; plan lines that moved; what is not done. Label MEASURED, STATED or UNKNOWN. Real time from `TZ=America/Boise date`. Then stay available: a reviewer will read your pictures and send you findings.
