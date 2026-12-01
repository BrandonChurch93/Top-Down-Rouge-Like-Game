# The kit switch, dry run: the composed screens drawn with the pieces painted again

From Project Planner (`/root`), 10:03 AM MT, Tue Dec 1, 2026 (clock read). For `kit_switch_runner` (new). Read `ENDGAME.md` in this folder first: its rules at the foot bind you; its closing files are not yours. Report to `/root` by message only.

## Why

The 46 composed screens (`/home/user/workspace/dk_compose/`) are drawn today with the kit's first pieces, which the paintings showed to be plainer than the painted screens. The reference chat has painted the kit again from the lead's order: 132 pieces stand on main (`references/kit/parts/redraw/`, data in `kit_parts_measured.json` and `kit_parts_status.json`, table `redraw_parts`, revision 8), and more land today. Brandon is to see the screens with the painted pieces. Before every screen is switched in one announced hour, the lead needs to know what the switch does to six screens, what breaks, and how long it takes. You find that out on a scratch copy. Nothing of yours changes the live tool, the live parts or a live picture.

## Set up (light; the disk has about 1.3 GB free)

```
mkdir -p /tmp/kit_switch
rsync -a --exclude out --exclude __pycache__ /home/user/workspace/dk_compose/ /tmp/kit_switch/dk_compose/
cd /tmp/kit_switch/dk_compose
```

- The kit folder, READ ONLY: `/home/user/workspace/tdr_r6/references/kit/parts` (the lead's worktree at main, c44d9816 at this hour; the lead moves it forward when a landing comes and tells you). No clone, no worktree of your own.
- The live pictures to compare with, READ ONLY: `/home/user/workspace/dk_compose/out/<screen>/<moment>_<shape>.webp`.
- Every render goes through the wrapper, from your scratch copy: `bash /home/user/workspace/dk_decisions/round7/lead/g2/slot.sh python3 make.py <module> --shape <shape>` (add `--moment` to draw one). Counts without pictures need no slot: `nice python3 make.py <module> --no-render --text-scale all`. `DK_PARTS`, `DK_RULES` and `DK_REPO` are not set: the scratch copy's own `parts/` and `rules.json` are read.
- Read the tool's `README.md` from line 192 on for what the loader does and what its report says; `python3 load_kit.py --help`.

## Step 1: load

```
nice python3 load_kit.py /home/user/workspace/tdr_r6/references/kit/parts --table redraw_parts --to parts --dry-run --report /tmp/kit_switch/LOAD-DRY.md
```

MEASURED by the lead at 10:03 AM MT with the live tool: 132 pieces; 48 loaded as parts of this tool (0 passed, 2 fault, 46 not judged); 84 pieces with no part here; 57 of the tool's 105 parts with no piece; five sides whose run was not taken. Then the same without `--dry-run` into the scratch `parts/`, report `LOAD.md`.

Write the table the lead needs, `PIECES.tsv`, one line per redraw piece: kit piece, picture, status, the part name here it loaded under (or none), and for a piece with no part: the part name the composed screens draw in its place today (search `dk/widgets.py`, `screens/*.py`, `parts.template.json` and the layouts' STAND-IN notes for the piece's name and for the stand-in the order names: `lead/kit-redraw/KIT-REDRAW-ORDER.md`, `LEAD-ADDITIONS.md`, `THIRD-LIST.md` say, per entry, what stands in), and which of three it needs: a `--map` line only (the widget already draws a part of that kind), a change in the library (a new part the widgets must learn to draw: say which widget), or a change in a screen module. And one line per part of the tool that has no redraw piece: is it ordered and not landed, or never ordered (the order's "Not ordered, and why").

In your scratch copy you may pass `--map`, `--caps`, `--slice` and edit the scratch `parts.json` to get a piece drawn; write down every such step exactly, because your record becomes the recipe. Do not edit `compose.py`, `load_kit.py` or `dk/` even in scratch: a fault of the loader or the library is reported with its line and its proof, and the two builders fix it.

## Step 2: six proof screens at 100% on the four shapes

In this order: `upgrades` (the computer first: with the painted `plate.row` the module's own count is to say whether ten plates hold in view; P2C-121 in `lead/g2/part2/PART2-CORRECTIONS-2.md`, and the Upgrades writer's figures: with today's piece nine hold, a plate asks 61.5 px of 55), `store`, `loadout`, `pause`, `level_up`, `title` with `main_menu`.

Per screen:
1. Counts first, no pictures, at the three Text sizes: exit code, the MISS lines whole, and for every figure that moved against the live layouts (a box, a word's size, a row count, a scroll that appears or leaves) the old and the new, MEASURED by a walk of the two layout folders (`/home/user/workspace/dk_compose/layouts/<screen>/` against yours).
2. Pictures at 100%, four shapes. Time each call (`date +%s` before and after) and write the seconds: the lead plans the real switch from them.
3. One before-and-after sheet per shape for the moment that shows the most kit (the first moment if you cannot tell): the live picture left, yours right, the same pixels, a 2 px gap, saved as JPG quality 85 no wider than 2,400 px into `/tmp/kit_switch/sheets/<screen>_<shape>.jpg`. Open every sheet from the saved file and write what you SEE in three lines at most: what is better against the painting, what is worse or broken (a seam, a stretched rivet, a word on a rim, a hole), what did not change though a piece was loaded. The paintings are named in each screen's `out/<screen>/look/DIFF.md`.
4. The stretched table: `python3 compose.py out/<screen> --stretched` on your scratch pictures, and the same line for the live ones: which pieces are still drawn larger than their pixels.

Delete your scratch pictures of a screen once its sheets are saved and read, but keep the layouts and the measures files. Keep `/tmp/kit_switch` under 300 MB.

## Step 3: the record, `dk_decisions/round7/kit_switch_runner/DRY-RUN.md`

1. The load: counts, `PIECES.tsv`'s totals by what each piece needs, every refusal with its line.
2. Per screen: the counts, what moved, the seconds, what you saw, the sheet's path.
3. The faults, each with the smallest proof you can give (the command, the line): of the loader (for `compose_tool_builder`), of the library (for `layout_library_builder`), of a screen module (for its writer), of a piece (for the reference chat: the piece, the size it is drawn at, what shows).
4. The recipe for the real switch, as numbered steps with your measured times: what is loaded with which options, in which order the screens are counted and drawn, how many slots, how long the whole takes by your arithmetic (say that it is arithmetic), what must be fixed before the hour is announced, and what can wait.
5. What you did not get to.

## Mail

- One message as soon as Step 1's table exists (under 150 words: the totals, the worst three surprises, the path), without waiting for the screens.
- One message after `upgrades` on the computer (does the count say ten; the sheet's path).
- One message at the end (under 200 words, ugly parts first, the clock read).
No other mail unless you are blocked: then say what blocks you and go on with the next screen.
