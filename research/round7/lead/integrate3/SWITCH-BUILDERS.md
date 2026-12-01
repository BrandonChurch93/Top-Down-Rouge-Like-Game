# The kit switch: what the two builders make ready (compose tool builder, layout library builder)

From Project Planner (`/root`), 10:06 AM MT, Tue Dec 1, 2026 (clock read). Read `ENDGAME.md` in this folder first (what finished means; its rules at the foot). Rulings: P2C-124 (d), (e) in `lead/g2/part2/PART2-CORRECTIONS-2.md`.

## What the switch is

One announced hour at which the live `dk_compose/parts/parts.json` goes from the kit's first pieces to the pieces painted again (`/home/user/workspace/tdr_r6/references/kit/parts/redraw/`, table `redraw_parts` of `kit_parts_status.json` and `kit_parts_measured.json`; main at c44d9816, landing 6, 132 rows; landing 7 is on its way and the lead moves that worktree forward and tells you). After it every layout writer counts and draws its screens again (their Part B). Brandon then sees the 46 screens with the painted pieces: that is what the redraw was ordered for. Until the hour nothing live changes: not the tool, not the library, not `parts/`, not a picture. P2C-108 (e) stands until then.

## Where it stands (MEASURED by the lead, 10:03 AM MT, the live tool on main's kit folder; the report is `integrate3/LOAD-DRY-1003.md`)

132 pieces; 48 load as parts of the tool (0 passed, 2 fault, 46 not judged); 84 have no part here; 57 of the tool's 105 parts have no piece; five sides whose run was not taken (RUN_REACH). So more than half of what was painted would not be drawn by any screen today.

## Who does what

- `kit_switch_runner` (new) loads the table into a scratch copy (`/tmp/kit_switch/dk_compose`), writes `/home/user/workspace/dk_decisions/round7/kit_switch_runner/PIECES.tsv` (per piece: its part here or none; what the screens draw in its place today; whether it needs a map line, a library change or a module change) and draws six screens (Upgrades on the computer first, Store, Loadout, Pause, Level up, Title with Main). It edits neither the tool nor the library. Its faults come to you through the lead.
- The library builder, for every piece with no part: the part's name, which widget draws it and where it replaces a stand-in (the widgets' own STAND-IN notes say where), and the new form's measures the widgets must take from the piece's row (a seat, a foot line, an inset, a cap). Built and proven in a copy of your own, not live. One file for the tool builder and the lead: `/home/user/workspace/dk_decisions/round7/layout_library_builder/SWITCH-PARTS.tsv` (kit piece, part name, kind, widget, replaces, what the widget reads from the row, ready or not). Begin with what the most screens draw: `plate.row`, the header's bar and wallet plate, `button.second2`, `button.danger`, `button.disabled`, the notice plate, the tabs and chips, the icons.
- The tool builder: the rows of `parts.template.json` and whatever `load_kit.py` needs so that the whole table loads with no `--map` line and no hand-written row (a tile's two pictures; the sides not taken; `pill.pale`), from the library builder's names. Then the whole proof set on those files, then release 5. In a copy of your own until the hour.
- A piece of the 57 parts with no redraw piece keeps its first piece; the list of stand-ins says so. No part is left without a picture by the switch.

## What the lead needs from each of you, by mail

1. Now, in under 100 words: what you can have ready and by what hour (read the clock; say that the hour is your estimate), and what you need from the other or from the lead.
2. When your copy draws the runner's six screens with every landed piece that those screens use: the path of the copy, the commands, the counts, what is not ready and why.
3. Then the lead names the hour. At the hour both copies and the loaded `parts/` move in together, in one step that you two agree and write down beforehand (`integrate3/SWITCH-STEPS.md`, written by the tool builder, read by the library builder): the files, their md5 before and after, the one command each, and how to go back if a proof fails.

Speed matters and the order is: right first, then soon. Do not hold the switch for a piece that has not landed or for a fault that only one screen shows: name it and it goes into the stand-ins.
