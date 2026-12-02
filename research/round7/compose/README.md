# compose: build a game screen by code, and check it

Owner: the compose tool builder. Written Nov 30, 2026, 2:13 AM MT. The contract for a layout file is `SCHEMA.md`.

The tool draws a screen from three things: cut kit parts (plates, frames, floors, pieces), two real typefaces, and
painted art named by path. It then measures what it drew, on the pixels, and checks it against the lead's
rulings (`rules.json`, `styles.json`). No picture generator is used. The same layout gives the same picture.

## Install

```
pip install playwright pillow numpy scipy fonttools uharfbuzz
playwright install chromium
```

MEASURED (`pip list`, the machine it was built on): Python 3.14.8, playwright 1.65.2, pillow 13.0.0, numpy 2.5.5,
scipy 1.18.1, fonttools 4.69.1, uharfbuzz 0.57.0. `uharfbuzz` is used by `dk/measure.py` only.
The browser is looked for in this order: `--chrome PATH`, the environment variable `COMPOSE_CHROME`, the newest
`~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome`, then the one Playwright installed.

## The two kit pilot proofs, from cut parts (RULINGS-3 G22)

Run from the repo root, with this folder at `research/round7/compose` and the cut parts in
`references/kit/parts`, each picture named by its kit id: `panel.frame.png`, `floor.iron.png`,
`button.iron.png` (`.png`, `.webp` or `.jpg`; a frame's centre and a plate's outside must be clear, not key colour).

```
T=research/round7/compose
# 0. once, and again whenever a part is cut: write references/kit/parts/parts.json from the pictures found there
python3 $T/parts_json.py references/kit/parts --kit references/kit/kit_parts.json

# 1. way 4: panel.frame at its largest use on the iPad (720 by 640 pt) and the computer (1100 by 900 px)
python3 $T/compose.py $T/kit_pilot/panel_ipad.json $T/kit_pilot/panel_computer.json --parts references/kit/parts --repo . --out research/round7/compose_out

# 2. way 2: button.iron with its centre from floor.iron, beside the same plate with its own painted run,
#    at the widest use on the sideways phone (272 pt) and the computer (616, 505 and 168 px)
python3 $T/compose.py $T/kit_pilot/iron_sideways_phone.json $T/kit_pilot/iron_computer.json --parts references/kit/parts --repo . --out research/round7/compose_out
```

Out: `research/round7/compose_out/<name>.webp` at the shape's exact pixels (look at it at full size), with
`<name>_measures.md` and `.json`. In the measures, the NOTE `run mirrored and repeated` says how long each painted
run is and what the use needed; the NOTE `centre made the second way (G22)` says where the rim lines were found
and what was cropped from the floor. Exit 0: drawn, no check missed. Exit 2 with `part "..." is not in parts.json`:
that picture is not in the folder yet.

- If `floor.iron` is not cut yet, proof 1 can be made with the frame alone: `kit_pilot/panel_hollow_ipad.json`
  and `panel_hollow_computer.json`. Proof 2 needs `floor.iron`.
- `parts_json.py` prints what it found. A plate's end caps are MEASURED on the picture; read the line and, if
  the caps are wrong, give them: `--caps button.iron=50,50` (px of the picture). A frame's corner comes from the
  kit list (`corner_px`, scaled to the picture; not measured); give `--slice panel.frame=108` to set it.
  A file with another name: `--map panel.frame=K01_frame.png`.
- The layouts are written by `python3 $T/kit_pilot/make_layouts.py` (sizes from the kit list and `rules.json`);
  all four shapes are there. The computer widths 616 and 505 px are a PROPOSAL (the kit list says "168 or more").
- Way 2 is switched on for a part by `"face_from": "floor.iron"` in its `parts.json` entry; `button.iron.way2`
  is a copy of `button.iron` with that key, written by `parts_json.py` when both pictures are there.
  `"rim": [top, bottom]` (px of the picture) sets the rim lines by hand if the tool finds them wrong.

## Run

```
python3 compose.py LAYOUT.json [more.json ...] [options]
```

| option | meaning |
|---|---|
| `--parts DIR` | the folder of parts and its `parts.json` (default `parts/` beside the tool) |
| `--repo ROOT` | the repo root: a picture path may be given from it, and the words come from its `game-plan/`. Default: `DK_REPO`, else the nearest folder above the tool that holds `game-plan/` |
| `--out DIR` | default `out/` beside the tool |
| `--format webp\|jpg\|png` | default `webp`, quality 92 |
| `--text-scale 1.25\|1.5` | every text whose style or element says it scales (RULINGS-3 T1) is drawn larger; same checks; files get `_t125`, `_t150` |
| `--touch` | also `<name>_touch.<format>`: the touch rectangles and the design box drawn |
| `--keep-metal` | keep `<name>_metal.png`, the render the drawn sizes are read from |
| `--keep-html` | keep the page that was drawn |
| `--quiet` | print MISS lines only, not NOTE lines |
| `--styles`, `--rules`, `--chrome` | other files; another browser |

One browser is started for a run, however many layouts. Exit code: 0 pass; 1 a check missed; 2 a layout could
not be read (unknown key, part, role, style or state; a picture not found). What is checked: `SCHEMA.md`
sections 7 and 10. Words come by key through `dk/strings.py`; a text with neither a key nor `"free": true` is noted.

## Long runs (RULINGS-3 G22)

A layout names the part; `parts.json` says how its long run is made, and `parts_json.py` writes that from
`kit_parts.json` (each piece's `way`). Way 1 (`"way": 1`): the run and its mirror image, joined at the middle.
Way 2 (`"face_from"`): the face cropped from the painted field. Way 3 (`"way": 3`, `"grain_from"`): the run laid
from the row colours of the painted plain run, with the field's grain. Way 4: frames, mirrored and repeated.
Way 5 (`"kind": "ramp"`): the three bar fills, made by code, no picture. Each use is named in a NOTE.

## Check your words before you compose

Run `python3 -m dk.measure --fit-layout layouts/<your>.json` (more than one file may be given). It measures every text element of the layout in the layout's own box, in the real typeface, at Text size 100%, 125% and 150%, with no browser, in about a second. It follows RULINGS-3 T1: reading text grows with Text size, a capitals label on a button, tab or header and the HUD's numerals do not; the word on a badge grows, and its plate with it (RULINGS-5 L2, L2a: a badge set not to grow prints a LOOK line) (`"scales"` on the element, then `"fixed_size"`, then the style's `"scales"` in `styles.json`); a text that grows may take one line more than its `"lines"` at 125% and 150% if its box is tall enough; type is never made smaller to pass. The room is the box, less the pad (8 pt each side on the plate of a button, chip or field; at least `tab_label_inset_pt` of `rules.json` each side on a tab, 16 pt, times 1.40 on the computer, RULINGS-5 L15 (1)), less the icon and the gap beside it. It prints one line for each miss (the element, the Text size, the box, the style and size, and the measure: the widest line against the room, or the lines and their height against the box) and exits 1 on any miss, 0 on none. The G2 pass line for a layout (RULINGS-5 TT1): `python3 -m dk.measure --fit-layout --longest layouts/<your>.json` exits 0, which checks 100%, 125% and 150%. Tabs (RULINGS-5 L15 (3), as amended 3:12 AM MT, Nov 30, 2026): a tab label is 15, 14 or 13 pt (21, 19.6 or 18.2 px on the computer) and every label of one row of tabs has the same size, else a MISS; a row under 15 pt prints a LOOK line that names the step the rule gives for that row's box. `dk.measure.tab_row(labels, box=361, gap=8, lines=1)` lays a row by the rule (equal widths at 15 pt; label plus the same padding at 15 pt, none under 88 pt; the same at 14 pt, then 13 pt; a grid of fewer columns at 15 pt) and returns the step, the size and each tab's width. To pass at 150% a box must hold its text at 150%: make the box as tall as its lines at 150% (lines x size x 1.5 x 1.2), let a row or card grow, stack what sat side by side, and make a room that holds one word as wide as that word at 150%. `--text-scale 1.5` checks one size only. A layout file with `"text_scale"` at its top is checked at that size only. `--longest` also counts as a miss a key that fits with the words the layout draws but not with the longest values of its blanks; without it such a key is printed as `LOOK` and the exit code does not change (RULINGS-5 TT1). A word on a `badge` part that is set not to grow is printed as `LOOK` too: badge text grows, and its plate with it (RULINGS-5 L2). Heights for cards: `list/card_bodies.md`. Proof that the lint and `compose.py` name the same misses: `python3 -B -m dk.tests.test_fit_layout`.

## The other tools

- `board.py <screen> --ref PICTURE`: the four shapes of one screen side by side at one scale (1 px for each
  pt), beside the named reference. `SCHEMA.md` section 10.
- `parts_json.py FOLDER`: writes `parts.json` for a folder of cut parts from `parts.template.json` (how each
  kit id is fitted) and the pictures' real sizes. No entry is written without its picture.
- `load_kit.py FOLDER` (KIT-RULINGS-2 KP42): takes the kit's pieces into `parts/`, each with its status
  (`passed`, `fault` with its words, `not judged`), and prints every part of this tool with no piece and every
  piece with no part. `--dry-run` writes nothing; `--to DIR` loads into another parts folder; `--point` copies
  nothing. Its first lines say what it reads; `SCHEMA.md` section 10. `--table NAME`: the block of the status file that
  holds the pieces (default `parts`). A row that carries `slices_b1` is taken as given (P2C-67 (a), Dec 1).
- `make.py <module>` and `dk/`: the layout library (its own `dk/README.md`; owner the layout library builder).
  `make.py` needs `screens/<module>.py`; no screen module is in this folder.
- `icons.json`: the icon names and the plain marks the tool draws for an icon that has no cut picture yet
  (it says so in a NOTE each time).

## What is proved, and what is not

MEASURED by the tool builder, on stand-in parts (the Round 7 pilot's cuts, kept outside this folder):

- Five screens (Pause in four shapes, Level-up upright) PASS, exit 0; about 4 s a layout at full size, browser start included (MEASURED: 5 layouts in 21.6 s; a small proof layout 1 to 2 s).
- 60 proof runs, each a layout right or wrong on purpose for one check, all end as they must (exit 0, 1 or 2).
- A prompt over a screen: controls and words wholly under a later dim layer are not held against the prompt's; two prompt buttons 4 pt apart still MISS.
- Nothing is stretched: the gold and the iron plate at 120, 240 and 361 pt wide have the same cap pixels
  (difference 0 of 255) and a middle whose two ends are the same pixels as the wider one's two ends, not a squeeze.
- RULINGS-5 L14 to L17 (`python3 proof/check_gold_lines.py`, `python3 proof/check_r5.py`): each line of a gold
  name takes the whole gradient and the old way misses; the selected tab is drawn without rivets and says
  STAND-IN; no edge where its caps meet its run; a LOOK line for a picture above its own pixels; an icon beside
  words on two lines is one centred group. A tab's label 16 pt from its plate's ends; a tab row at 14 or 13 pt.
- The commands of the section above were run on a folder of stand-in pictures named like cut parts: exit 0.

- KIT-RULINGS-2, Nov 30 (3:49 PM MT):
  - KG6 (`python3 proof/check_kg6.py`, exit 0, on the installed tool, between 3:49 and 4:11 PM MT): a frame's floor inset and
    inner shadow are read from `parts.json` in pt. The tool before the change against the tool now, on 49 pictures
    (the three examples frozen at Text size 1 on four shapes, 36; the five hand layouts; eight proof layouts):
    138,645,552 px, 0 differ. Must-fail control: the two numbers of `panel.frame` changed in a scratch copy move
    276,070 to 607,859 px a shape. The slice fitted again (76 px to 50 px, band 35 pt to 24 pt) with the two numbers
    untouched: 0 px of the floor and shadow differ on three shapes.
  - KP42 (`python3 proof/check_kit_load.py`, exit 0, 19 lines): every part has a status; `load_kit.py` on a scratch
    folder of three made-up pieces (one passed, one with a fault, one with no part): pieces copied in and fitted,
    status and fault set, every part with no piece and the piece with no part named, the standing `parts/` untouched;
    the measures list each part used with its status and the board's foot prints the line; a status word that is not
    known stops the tool (exit 2).
  - KP42 on the kit's own folder (`python3 load_kit.py <repo>/references/kit/parts --dry-run`, exit 0, 3:51 PM MT,
    revision 2 of its status file): 86 pieces, all 86 map to a part of this tool: 41 passed, 31 fault, 14 not judged.
    14 parts of this tool have no piece (3 fills made by code, 8 icons, `path.dash.ahead`, `stick.knob`,
    `stick.ring`). One picture is named by no piece (`floor.iron.floor.2274x1422.png`, the kit's variant). The
    standing `parts/` was NOT loaded: that changes every picture and waits for the lead's word.
  - KG7 (`python3 proof/check_emblem.py`, exit 0, 6 lines): off, 0 px differ and the note `emblem not laid`; on,
    4309 px change, all inside the seal, darker crimson, a light edge on the lower right only.
  - All of it in one run: `python3 proof/run_proofs.py`: 82 lines, 0 not as it must be, exit 0, with the same
    files in a scratch folder before they went in (3:42 to 3:49 PM MT). On the installed tool (3:49 to 4:02 PM MT): 81 of the 82 as they must; the one, the five layouts at Text size 1.5, stood still
    after its browser died and was ended by hand (exit -15): not a miss. Run again with the next tool (5:31 to
    5:40 PM MT, from a scratch folder, on the stand-in parts): 86 lines, 0 not as it must be, exit 0.

Not proved:

- Layouts are composed from the kit's real pieces since 5:40 PM MT (the last block of this file). The caps and
  corners of a kit piece are the kit's own, not this tool's measuring. `parts_json.py`'s cap measuring was right to within 3 px on
  two stand-in plates (29 and 30 for 32; 42 and 44 for 40); on the kit's painted plates it differs from the kit's
  own measure (KIT-RULINGS-2, below).
- Way 2 on a painted plate: the rim finder and the tone match were looked at on one stand-in, and on the kit's
  iron button at 616, 505 and 168 px wide (the pilot layout on the real pieces, 5:41 PM MT): no difference from
  its own run seen by eye by the tool builder; not measured.
- Ways 1, 3 and 5 of G22 are built and MEASURED on stand-ins only (`python3 proof/check_ways.py`, exit 0, in
  the builder's folder): on a painted track the row medians of way 3 and the look of the grain are UNKNOWN.
  The gold fill's colours are a PROPOSAL (sheet `UI17-1` shows no gold fill); red and cyan were read from it.
  The scroll bar's upright picture is turned by `parts_json.py`; not tried on a real one.
- Tab widths (F2) are checked: `tab widths in one row` and `tab row fills its box`. The second is tested only
  where the tabs sit in a plain group of their own (as `dk` writes them); a tab grid of two rows is not tested for it.
- The selected tab without rivets is made by code from the stand-in plate (`rules.json` `stand_ins`): how the
  dark line of the frame is found is UNKNOWN on a painted plate; the tool stops with a plain error if it finds none.
  The gold button's cap faces are 43 of 255 darker than its run on the stand-in: that is the part's, not the laying.
- `button.danger` and `button.warn` are tinted by code from `button.iron` and held to their colour by the check
  `face colour of a piece` (I3: dE 2 of `#CC2C16`). MEASURED on the pilot's cut iron button: dE 0.08. How the
  face is found (the solid region round the centre, ending at the gold line) is UNKNOWN on the new painted plate.
- KIT-RULINGS-2 and G2R-2: the loader takes the kit's caps, corners and kinds from `kit_parts_measured.json` (the
  second cut where the kit names one, else the stock cut). This tool's own fit differs from those by more than 5 px,
  or in kind, for 48 of the 86 pieces: the table is in `proof/KIT-LOADED.md`. Where the loader does not take the
  kit's number as written, the table says so and why: `divider` (a plate of two bars round a diamond in the kit;
  laid whole here), `card.frame.default` (one corner number of 232 px left out as an outlier), six frames whose
  slice is where the kit's run begins (the last block of this file), `scroll.track` and `scroll.thumb` (no kit number).
  The scale a frame's art is drawn at is the kit list's px per pt: a PROPOSAL, not ruled.
- The emblem's icon is not there (`icon.emblem`), so the press was proved on a made-up shape. The seal finder is
  proved on the kit's blank crest (`python3 proof/check_seal.py`, exit 0, 6 lines; MEASURED on the 1628 by 429 px
  piece: the seal is 394 px across, its centre at 811, 211; the finder before it stood on the leaves, at x 662).
  Every emblem value in `styles.json` is a start value (G2R-2 point 7), and `wax_ratio` 2.6 is a PROPOSAL.
- `slot` is a fixed piece with its own painted floor (G2R-2 point 4): no floor is drawn behind it and it has no
  floor number. Disabled or used up plus selected was not ruled and draws as before.
- An icon beside centred words that wrap to two lines is set at the box's left edge, not beside the words.
- Text size: the five screens were laid out for 100%; at 125% and 150% they MISS (text inside its box).

## Files

`compose.py`, `board.py`, `parts_json.py`, `load_kit.py`, `parts.template.json`, `icons.json`, `rules.json` (every number of
the rulings), `styles.json` (typefaces, text styles, states by code), `SCHEMA.md`, `kit_pilot/` (the two proofs'
layouts and the script that writes them), `fonts/` (Vollkorn and Noto Sans, each with its SIL Open Font License
text), `make.py` and `dk/` (the layout library).

## Since the layout writers started (Nov 30, 12:38 PM MT)

- 3:49 PM MT: KIT-RULINGS-2 KG6, KP42 and KG7 went in (`SCHEMA.md` section 10, last block). No layout key changed
  and no picture changed (MEASURED, `proof/check_kg6.py`). The measures file has three new things (`parts`,
  `parts_not_passed`, the note `parts not passed` in place of `placeholder parts used`); the board has a foot line.
- 3:49 PM MT, a fault of the tool shown by the writers' run (found by the Saves writer, told by the layout library
  builder at 1:56 PM MT): a `cap.small` in a box 86 by 28 pt with a word on it is drawn about 42 pt wide (a piece is
  scaled whole), the word hung out on both sides, and every check passed. Fixed by the smallest thing: the new check
  `words inside the piece they are on` (a MISS; `SCHEMA.md` section 10, last block; proof `proof/wrong_piece_words.json`).
  Nothing draws differently. `cap.small` as a plate with caps and a run is the kit's to decide (PROPOSAL of the
  library builder); until then `dk` draws a cap that carries a word on `key.wide`.
- 3:49 PM MT, a second fault shown by the writers' run (found by the Pause writer, told by the layout library builder
  at 2:35 PM MT, and by the Title writer at 3:38 PM MT: a tooltip over the UPGRADES button): a HUD number that lies wholly under a panel drawn after it was read as "MISS contrast of text,
  1.0 to 1". The tool already lists a covered text as covered; it failed where a text of the panel lay across
  the hidden one. Fixed by the smallest thing, in how a hidden text is told (`SCHEMA.md` section 10, last block;
  proofs `proof/right_covered_text_upright_phone.json` and `proof/wrong_crossed_text_seen.json`). Nothing draws
  differently. A writer who set `'damage_numbers': 'off'` for this can set it back.
- `parts/make_placeholders.py` writes every placeholder picture and `parts/parts.json` again. Do not run it after
  `load_kit.py` has taken pieces in (they would be lost), and not while writers are drawing.
- The files in `layouts/_example_*/` are written again by every `make.py` run, at the Text size it ran last
  (MEASURED: written at 12:47 PM and 12:56 PM MT with Text size 1.5). A proof that needs them still reads the copy
  in `proof/kg6_layouts/` (Text size 1, frozen Nov 30).
- 5:40 PM MT, G2R-2 (`RULINGS-G2.md`): the tool moved in and the kit's pieces were loaded into `parts/parts.json`
  (`nice python3 load_kit.py /home/user/workspace/tdr_r6/references/kit/parts --report proof/KIT-LOADED.md`, exit 0):
  86 pieces (41 passed, 31 fault, 14 not judged), each named where it lies in the repo clone, none copied (COMMON
  line 30); 10 stand-ins are left (7 icons, `path.dash.ahead`, `stick.knob`, `stick.ring`). What a writer needs is in
  `proof/REAL-PIECES.md`. The frozen stand-ins are in `proof/standin_parts`; every older proof runs on them
  (`DK_PARTS`, or `--parts proof/standin_parts`). Do not run `parts/make_placeholders.py`.
- What changed in the tool with it (`SCHEMA.md`, the block "Added 5:40 PM MT"; no layout key changed):
  - The six fixed pieces (`button.iconbox`, `frame.ready`, `slot`, `toggle.track.off`, `toggle.track.on`,
    `well.art`) are laid whole. A box more than 2% off the piece's shape is the MISS `fixed piece at its own shape`
    (2% is a PROPOSAL). Proof: `python3 proof/check_fixed_shape.py`, exit 0, 8 lines.
  - Locked plus selected: the glow and the focus ring at full strength outside the grey filter, the content greyed
    (`python3 proof/check_locked_glow.py`, 24 lines, 0 not as it must be). A frame's glow also falls inward over
    its floor, as on a selected part that is not locked.
  - A browser that stands still ends the run: 120 s (three times the slowest of 3511 measured renders, 15.0 s,
    is under 120 s), one retry, then a non-zero exit that names the screen (`proof/check_browser_limit.py`).
  - All proofs in one run, 5:31 to 5:40 PM MT: `python3 proof/run_proofs.py`, 86 lines, 0 not as it must be, exit 0;
    `check_ways.py` exit 0; `check_no_stretch.py` exit 0.
- 5:48 PM MT, a fault seen on the first panel made of real pieces: `panel.frame` had a small mark at every join of
  its mirrored run. MEASURED on the piece (1439 by 917 px): the kit's corner numbers are 85 to 88 px, three of its
  four corner plates reach about 123 px, and the kit's own runs begin at 99 to 124 px. A slice at the corner number
  left the end of the plate in the run. The loader now takes, per side, where the kit's run begins when that is
  further in than the corner number and no more than half again as far (PROPOSAL; `load_kit.py` `RUN_REACH`). Six
  frames changed: `panel.frame` (slices 124/100/124/96 px), `card.frame.default`, `card.frame.gold`,
  `card.frame.cosmetic.1`, `.4`, `.6`. Looked at before and after by the tool builder, composed at twice the
  piece's size: the marks are gone on `panel.frame`, `card.frame.default` and `card.frame.cosmetic.6`; no new mark
  on the other three. The drawn scale did not change. The kit lists `panel.frame` as a fault ("The joins failed the
  phone-size test."): whether this is that fault is UNKNOWN.
- What the stand-ins hid (seen on the real pieces, by eye unless a number is given): caps hold rivets and tips, so
  icons and words must clear them (`button.iron` caps 0.49 of its height, was 0.3; `button.gold` 0.63 and 0.75,
  unequal); frame bands and corner blocks differ on every frame; six pieces cannot change shape (`well.art` is
  1.044 to 1, not square; a toggle is 2 to 1); the corner plates of `panel.frame` are not of one size; the header
  bar is taller; `divider` is 6.6 to 1 and laid whole; `card.frame.cosmetic.1` and `.4` show a thin dark line
  where a run is mirrored (their grain is lit from one side).
- Two things seen while proving, neither a fault of a layout: a focus ring's corner is drawn a little differently
  where its edge lies on a multiple of 256 px (41 px differed; the browser's tile seam), and a painted floor is laid
  by where the part stands on the screen, so one part in two columns differs by up to 15 levels. And one not
  explained: `check_kg6.py` once said `build_ipad: 5644 px differ` (4:49 to 4:58 PM MT run); not in three later
  full runs, and the same layout composed four times gave one picture. Cause UNKNOWN.

- G2R-4 (ruled 6:00 PM MT): the slice rule above stands; `RUN_REACH` 1.5 in `load_kit.py` is a start value tied to
  this kit. `proof/KIT-LOADED.md` now lists, for each of the 16 frames, which number each side is sliced at (corner
  or run) and the five sides where the kit's run begins past the corner number and was not taken, with both numbers
  (MEASURED by `load_kit.py` at 6:45 PM MT into a scratch folder; its parts.json is the same as `parts/parts.json`
  in all 114 entries but the `made` lines, so `parts/parts.json` was not written again). The four pictures the
  lead ruled on are in `proof/run_reach/` (before and after, `panel.frame` and `card.frame.cosmetic.1`, 1:1). The
  thin dark line on `card.frame.cosmetic.1` and `.4` is a fault of the kit, passed on by the lead.
- Three faults of the tool shown by the writers' runs on the real pieces. The fixes are IN: `compose.py` moved in
  at 7:23:17 PM MT (md5 ef4cd42a11f101f801a1e582dd7a261c), after one run in a slot of the machine, by the lead's
  word. MEASURED in that run, in this order: `check_kit_load.py` exit 0; `check_fixed_shape.py` exit 0;
  `check_knob_px.py` exit 0 (7 lines; 18 reads on each of the four shapes, knobs 28 to 28 pt, computer 39, none
  short; the must-fail control, the tool of 5:40 PM MT, read 19 short: upright phone 4, sideways phone 9, iPad 6,
  computer 0); `check_kg6.py`, all 49 pictures, exit 0, 0 pictures differ; `run_proofs.py` exit 0 (86 lines, 0 not
  as it must be). After the move, composed on the live tool: two Buy confirm layouts of the Store writer and three
  Settings layouts that had the MISS: all five PASS (sliders read knob 28 by 28). A picture made before 7:23 PM MT
  that carries one of these three MISSes is the tool's fault, not the layout's: make it again.
  1. `drawn size` on a control that the picture shows whole, read short at an edge 256 px from the next (Store
     writer, 6:07 PM MT: tabs 30.67 pt wide in a box of 115). My reading, not proved (the fault was not made again
     on purpose): the browser had not painted one tile when the render the sizes are read from was taken. Fix: two
     animation frames before that render; a part read short of its box makes the render be taken again until two
     reads agree (at most four more; stderr says `read again: <screen>`); pictures are decoded before their tile is
     painted (`--disable-checker-imaging`).
  2. `drawn size`: a slider or toggle knob read 27 where 28 is asked (Settings writer, 6:25 PM MT). Cause MEASURED
     on `out/settings/group_sound_upright_phone`: the browser draws a picture from a whole point to a whole point
     (each edge rounded). The real knob is 197 by 199 px, so 27.72 pt wide in its 28 pt box; in a box that begins
     between 0.36 and 0.64 of a point both edges round inward and it is drawn 240 to 267: 27 pt. The square
     stand-in knob could not show it. Fix: the knob of a slider and of a toggle is laid on a whole point of the page
     (it moves by half a point at most; the gold fill still ends at the value). A knob that was drawn 28 stays
     where it was. MEASURED without a browser at 6:43 PM MT: of the 49 pages of `check_kg6.py`, 44 are the same to
     the letter and 5 differ only in where a knob is laid (the four Settings examples and
     `proof/right_controls_upright_phone.json`).
  3. `drawn size`: a toggle 32 pt high read 31.5 (Saves writer's `cannot_save_banner_upright_phone`, 100%). Cause
     MEASURED from its measures: the toggle is laid at 795.5 pt and drawn from 796; its list ends at 818 and hid
     half a point more than its box says. Fix: what a clip hides is counted on the whole points the piece is drawn
     at. A piece that no clip cuts is read as before; no picture changes.
  `proof/check_knob_px.py` proves 2 and 3 on the repo's kit folder, on every shape, with a must-fail control
  (`--old-tool`). It fails on the tool of 5:40 PM MT: that is the fault, shown.
- A fourth fault of the same kind, found at 7:30 PM MT in the Land view writer's measures, fixed, IN since
  9:16 PM MT with the rivet and bar work below: a seal in a box that begins on a half point across
  is drawn and read 51 pt across where 52 is laid (63 for 64, 89 for 90). The real pieces `node.open`,
  `node.current` (350 by 352 px) and `node.cleared` (352 by 353) are a hair narrower than high; the square
  `node.locked` is not hit. MEASURED on `out/land_view`: 51 files carry `drawn size, pt: seal N: 51.00 x 52.00`;
  every seal on a whole point reads 52. Fix: a control's own piece is laid on a whole point of the page, as the
  knobs are, but only where the browser then draws it a point larger (a piece drawn as large as it can be
  stays where it was). `proof/check_knob_px.py` now reads four seals on half points too; they read short on the
  tool of 7:23 PM MT (the must-fail control) and whole on this one.
- Not fixed, STATED so that a writer knows: any piece that does not fill its box (a fixed piece in a box up to 2%
  off its shape, an icon) can be drawn a point narrower by the browser when its box begins on a part of a point.
  Only the knobs are moved for it.
- How the count for the lead was made (G2R-2): from the writers' own measures files in `out/`, made after the
  5:48 PM MT load, against a snapshot of the same files taken at 4:24 PM MT. Nothing is drawn for it. The layout
  files on disk cannot be used: `make.py` leaves each at the Text size it wrote last.

### 9:16 PM MT: rivets, the bar's well (RULINGS-G2 G2R-5 points 3 and 6, G2R-8)

In since 9:16:17 PM MT: `compose.py` md5 fba836e2bb9f35e5af0781e2a29ab0bf, `load_kit.py` md5
a65fd7f3b4686675d6834f0678691f78. The kit was loaded again at 9:16:24 PM MT (114 entries; MEASURED: differs from the
5:48 PM load only in `made`, `clear_from`, `well` and `seat`). The rows are in `SCHEMA.md`.

MEASURED in a browser, through the slot wrapper (ticket 142), 8:57 to 9:16 PM MT, on the repo's kit folder:

| command | exit | what it shows |
|---|---|---|
| `python3 proof/check_rivets.py --tool <new> --old-tool <the tool of 7:23 PM>` | 0, 21 lines | `clear_from` of the four buttons as the lead MEASURED (gold [84, 83], iron [76, 75], small [22, 22]); 30 plates have the field; on two shapes a button whose icon and word touch a rivet is a MISS by the tool and by the pixels, one that clears it a PASS; a chip gets the note, no MISS; stand-in parts read as before; the tool before gives no row (must-fail) |
| `python3 proof/check_bar_well.py --tool <new>` | 0, 37 lines | four tracks on two shapes: at amount 1 the fill covers 100.0% of the well and nothing outside it; at 0.5 it ends within 1.5 px of the middle; `well` of `parts.json` is within 1.5 px of the well in the picture; the old way (a box inside the ends) leaves 25 to 61 px dark at each end and gets the note (must-fail) |
| `python3 proof/check_knob_px.py --tool <new> --old-tool <the tool of 7:23 PM>` | 0, 7 lines | knobs, toggles and seals on parts of a point are drawn at the size laid |
| `python3 proof/run_proofs.py` | 0, 86 lines | all proofs before this change still hold |
| `python3 proof/check_kg6.py` | 0 | all 49 stored pictures unchanged |

Results: `out/proof/RIVETS.md`, `out/proof/BAR-WELL.md`, `out/proof/KNOB-PX.md`, `proof/KIT-LOADED.md` (new parts:
where a plate's end art stops; the well of each track; the seat).

MEASURED without a browser (8:26 and 8:35 PM MT): 150 layouts of the writers, held as copies, built with the tool of
7:23 PM and with the tool that has this change and the seat, on the parts before and on the new parts: 150 pages
the same to the letter (the page, not the checks: the new check is read in the browser).

What is new for a writer:
- A button (role `primary`, `secondary`, `small`) on a kit plate whose icon and word together touch or lie over a
  rivet is now a MISS: `button content clear of its rivets`. The 8 pt of air is the library's lint, not this check.
- A bar's fill may be asked with `"well": true` (the library's `w.bar` does it). A full bar laid the old way gets
  the note `full bar not filled to the ends of its well`.
- Every folder made before 9:16 PM MT carries the old parts date; `board.py` draws every board again.

PROPOSALs of the tool builder in this change (one line of why each):
- The rivet MISS is for button roles only; a chip or a tab gets the note. Why: the ruling names buttons.
- A column counts as end art where it differs from the plain run by more than 45 of 765 in rows 40% to 60%.
  Why: it gives the lead's four numbers to the px.
- The well is the dark floor no lighter than its middle by more than 30 of 255. Why: on the seven tracks it stops
  at the rim's inner line (viewed, and MEASURED against the picture within 1.5 px).

Not done, STATED:
- The slider's own groove fill is laid as before (G2R-8 names bars).
- The new proofs are in the list of `proof/run_proofs.py` since 9:05 PM MT. That list ran with four of them (all but
  `check_seat.py`) at 10:07 to 10:20 PM MT: exit 0, 90 lines.
- The seat of a level up tool's cap (G2R-10): in the tool since 10:34 PM MT (the block of that time below).

### 10:21 PM MT: pieces drawn larger than their pixels (the lead's job D); a false MISS on words with no height

In since 10:21:51 PM MT: `compose.py` md5 432aa939f64dc71f93fb991730e39a64. No picture changes and no layout key
changes. The rows are in `SCHEMA.md` (added 10:22 PM MT).

Job D (the lead, 9:21 PM MT): a note, never a MISS, for each kit piece drawn at more device px than its picture has.
- Device px = pt times `px_per_pt` of the shape (STATED `rules.json`: phones 3, iPad 2, computer 1).
- A plate is read by its height, a frame by its band, a floor by its tile, any other piece whole in its box.
- The note `piece drawn larger than its pixels` names the piece, the drawn size and the factor; the rows are in the
  measures under `stretched` and in the `.md`; a run prints one table at its end.
- `python3 compose.py <folders> --stretched` draws nothing (no slot): it reads the measures files in the folders
  and prints the table over all of them.
- A piece made by code and a placeholder get no note. The icons of the live kit are placeholders, so none has one.
  The pictures in `art/` are not kit pieces and get none.
- A child run that was started again prints only its own part of the run's table; `--stretched` gives the whole.

A fault of the tool, found by the Codex writer's run at 9:50 PM MT, fixed in this tool at 10:21 PM MT: the MISS
`words inside the design box` tested words the browser lays 0 pt high (the placeholder word `ART:` of an art
picture squeezed out at Text size 150% on the sideways phone). Only the width was looked at. Now a word with no
width or no height is not tested: nothing of it is drawn. MEASURED on the writer's layout, held as a copy: the
tool before exit 1 with 3 MISS lines (1 of this kind), the tool now exit 0 with 0 MISS lines, the two pictures
the same file byte for byte.

MEASURED in a browser, through the slot wrapper (ticket 161), 10:06 to 10:21 PM MT, on the repo's kit folder:

| command | exit | what it shows |
|---|---|---|
| `python3 proof/check_stretch.py --tool <new> --old-tool <the tool of 9:16 PM>` | 0, 20 lines | on the upright phone `button.gold` 86 pt high has factor 1.28, `button.iron` 1.44, `node.open` 200 pt 1.71, `floor.iron` 1.50, `card.frame.cosmetic.1` at twice its band 1.49; on the iPad only `node.open` 1.14; on the computer none. Each factor is within 0.01 of the one worked out from the picture's size. The tool before gives no such note, the same misses, the same other notes and the same picture pixel for pixel |
| `python3 proof/check_rivets.py`, `check_knob_px.py` (with their must-fail runs) | 0, 0 | as at 9:16 PM |
| `DK_PROOFS_SKIP=check_seat.py python3 proof/run_proofs.py` | 0, 90 lines | every proof but the seat's holds |
| `python3 proof/check_kg6.py` | 0 | all 49 stored pictures unchanged |

Result: `out/proof/STRETCH.md`.

PROPOSAL of the tool builder: the note is told when the factor, rounded to two places, is over 1.00. Why: a hair
of rounding is not a stretch, and the floors on the phones (1.50) must be told.

### 10:34 PM MT: the seat of a level up tool's cap (RULINGS-G2 G2R-10 points 3 (ii), 5 and 7; the lead's job C)

Written 10:42 PM MT, Nov 30, 2026. `"seat": true` on a plate draws it without its trailing rivet, so a key cap or a
controller cap may stand where the rivet was. Only `button.iron` has `seat` in `parts.json` ([37, 75, 71, 113] px,
MEASURED by `load_kit.py`); any other part stops the tool, exit 2. The rivet's box is filled by code from the plain
run beside it: a derived piece, STAND-IN, and every seated plate gets the note `trailing rivet not drawn (STAND-IN)`.
The rivet check ends the run at the rivet's outer edge on the seated side. No other drawing changed.

MEASURED by me in one slot (ticket 163, 10:22 to 10:34 PM MT), compose.py md5 7b8adc04bb153f638d7184495ca8c09a:

| command | exit | what it shows |
|---|---|---|
| `python3 proof/check_seat.py` | 0, 22 lines | upright phone and iPad: the seated plate is plain to 20 px (phone) and 13 px (iPad) from its right end, the rivet's outer edge is 32.2 and 21.5 px in; left of the seat the two plates are the same picture (0 of 255); states pressed, disabled, selected, focused: the step where the rivet stood is 0.03 to 0.10 of the leading rivet's; a tool with the seat: word and cap PASS; the same tool without it: the cap's letter is a MISS (the must-fail control); `"seat"` on button.gold and on the stand-in parts: exit 2 |
| `python3 proof/check_rivets.py` | 0 | the rivet check as before, with its must-fail on the tool of 7:23 PM |
| `python3 proof/run_proofs.py` | 0, 91 lines | every proof, all five new ones in the list |
| `python3 proof/check_kg6.py` | 0 | all 49 stored pictures unchanged: no other screen changed |

Proof: `out/proof/SEAT.md`, and `out/proof/seat_tool_upright_phone.webp` (cut 1:1 from the upright phone's picture:
above a tool with the seat, below the same tool without it).

Open, PROPOSAL: the seat is on `button.iron` only (G2R-10 point 5). The lead MEASURED the rivet 37 to 73 px from the
end; `load_kit.py` reads its inner edge at 75. The painted end without a rivet is asked of the reference chat.

### 11:14 PM MT: G2R-13 Part 1, the first group (the lead's word of 10:25 PM, corrections of 10:36 PM, G2R-13a of 10:41 PM)

In the tool since 11:13:59 PM MT, Nov 30, 2026 (`parts/parts.json` since 11:14:03 PM).

What changed:

- `styles.json`: every style is on the display face, Vollkorn. The eleven `small*` and `ink_*` styles that were Noto Sans
  are Bold 700; `label` is 700. New: `text` (Medium 500, light: running text of more than one line on dark),
  `ink_running` (600, ink; PROPOSAL). The ink is rgb(28, 20, 12). `"fallback_face": true` (PROPOSAL): Noto Sans stands
  behind Vollkorn in the page for a sign Vollkorn lacks.
- `styles.json`, the dim layers, all blur 0: `dim_layer` black 60% (`"dim": true`, a prompt over a menu),
  `dim_layer_play` 75% (`"dim": "play"`, over live play), `dim_layer_panel` 45% (`"dim": "panel"`, a prompt over a run
  panel; the word is a PROPOSAL). Another word after `"dim"` stops the tool, exit 2.
- `rules.json`: the heights of table 13 with G2R-13a, tested as this size or more; `"kinds"` per shape (`hero`,
  `hero_title`, `second2`, `dock`, `tool`), asked by `"kind"` on a button; the tab label per shape (`tab_label`: size
  18, 18, 26, 38; least 15, 15, 18, 26), side room 8 pt (computer 11 px); `tab_label_sizes_pt` is gone.
- `rules.json`, the computer (G2R-13a point 6): `text_min` 26 (was 18; PROPOSAL), `label_min` 26 (was 21).
- `compose.py`: `"kind"`; the words after `"dim"`; one size for a tab row and for a tab set; a grid of tabs read by its
  columns; the check `small text is Noto Sans` is gone; `--rules` falls back on `$DK_RULES`.
- `load_kit.py`: `panel.frame` `slice_pt` 29 (was 25). In `parts/parts.json` nothing else changed but the `made` stamps
  (MEASURED: 87 differences, 86 of them `made`).
- The proofs: all but `check_g13.py` run on `proof/rules_proof.json` (the new rules with the sizes as they were), because
  their layouts are laid by hand for those sizes. `check_g13.py` proves the live table.
- A fault of my own example, found by the gate: `layouts/levelup_upright_phone.json` had lines at 11 pt. In Vollkorn the
  capitals at 11 pt are 7.44 pt high, under the floor of 7.5. They are 12 now (`proof/make_layouts.py`).

MEASURED by the tool builder through the slot wrapper:

| what | command | result |
|---|---|---|
| the first group, 26 lines | `python3 proof/check_g13.py` (ticket 170, 11:01 PM; again inside run_proofs, 11:13 PM) | exit 0; `out/proof/G13.md` |
| the new code draws the old pictures | new `compose.py` on the old styles and rules against the 49 stored pictures (ticket 169, 10:46 PM) | exit 0, 49 unchanged |
| the store on the new styles | `python3 proof/check_kg6.py --remake` (ticket 170) | exit 0, 50 pictures |
| all proofs | `python3 proof/run_proofs.py` (ticket 170, done 11:13:59 PM) | exit 0; 90 lines, 0 not as it must be |
| the kit loaded again | `python3 load_kit.py <kit folder>` | exit 0; `proof/KIT-LOADED.md` |

The first run of the gate (ticket 169, 10:42 to 10:58 PM) ended with run_proofs exit 1, 2 of 90 lines: the Level up
example above. Nothing was moved in then.

From `out/proof/G13.md`: 28 of 28 styles on the display face; ink rgb(28, 20, 12) on 47093 of 47912 dark px; white
under the three dim layers 102, 64, 140 of 255; 0 px blurred at a hard edge (the control with blur 3: 26 px); on four
shapes 12 controls at the table's heights 0 MISS, 2 under: 12 of 12 MISS; tabs at the top size and at the least: no
miss, under the least: MISS; the Store's six tabs at 15 in two rows of three: no miss; on the computer a line, a
button and two tabs at 26 px no miss, at 25 MISS.

md5 after the move: `compose.py` ef088049e215cede6d1d1a2707f89a7b, `styles.json` 7127993ff2ae2350aae57e4e048dd284,
`rules.json` 754334acca34c02d1c7d53902f1f6125, `load_kit.py` bab4b91174002a25bee1b323fc9d2e54.

Open, PROPOSAL (told to the lead): `"dim": "panel"` as the word; `ink_running` at 600; `fallback_face`; the computer's
`text_min` 26 for every text; a tab set is the tabs of one parent group; no test from above on a tab label's size;
`pause`, `row`, `field`, the toggle, the slider, the stepper and the seal keep their sizes; the iPad's gear (64) is
not tested apart from the icon box (56); `panel.frame` keeps `floor_inset_pt` 10.5 and `inner_shadow_pt` 31.5.

### 11:17 PM MT: G2R-13 Part 1, the second group (points 11 and 41)

In `rules.json` since 11:16:42 PM MT, Nov 30, 2026 (the code came with the first group and did nothing without the keys).

- `"text_grow_max"`: upright phone and sideways phone [4, 8], iPad [5, 10], computer [7, 14] (7.5 and 15 since 11:29 PM, see
  the next block): what a text may gain at
  Text size 125% and 150%. PROPOSED by the text tools builder at 10:23 PM; the numbers are STATED in G2R-13 point 11.
- `"pair_last_word": true`: no last word alone on the last line of a centred paragraph.
  Added 8:57 AM MT, Dec 1 (STATED by the text tools builder, 8:57 AM; `dk/measure.py` `_glue`, live since 8:51 AM; no
  change in this tool): two words joined by a no-break space count as two words for the last line: where the
  paragraph's last word already holds a no-break space (`3 quarters`, the count `• 3 of 80`), nothing is brought
  down to it (P2C-114 (a), P2C-117 (a)).
- The proofs other than `check_g13b.py` run on `proof/rules_proof.json`, which has neither key (PROPOSAL: their
  layouts were laid for the old growth).

MEASURED by the tool builder through the slot wrapper (ticket 174): `python3 proof/check_g13b.py --before` exit 0 (scratch
rules with and without the keys), then the keys, then `python3 proof/check_g13b.py` exit 0 (17 lines, 0 not as it must
be; `out/proof/G13B.md`) and `python3 proof/check_g13.py` exit 0 (26 lines). The first run of `--before` (ticket 172)
ended exit 1 on 4 lines: a fault of the proof, not of the tool (it read `width`, which is the room's width for a text
that wraps; it reads the ink now). The sizes were right in both runs.

From `out/proof/G13B.md`: upright phone 12, 16, 24, 40 pt at 125%: 15, 20, 28, 44; at 150%: 18, 24, 32, 48; the ink
of the capped words 1.166, 1.100, 1.333, 1.200 times its width at 100%; without the key 40 at 150% is 60. The sentence
of `run.pause.restart_desc` at 14 pt, centred, in 15 widths from 120 to 330 pt: in the 6 widths where the last word
would stand alone the last line is "clear bonuses." (87.0 pt; `dk/measure.py` 87.9); in the other 9 the picture is
the same with and without the switch; every line within 1.0 pt of `dk/measure.py`. Set left: the same, px for px.

md5: `rules.json` ea7ac22bb7bc7ff6ff0be92291201113.

### 11:37 PM MT: the corrections' third list, point 17 (the lead's word of 11:24 PM)

- 11:29 PM: `rules.json` `text_grow_max` computer [7.5, 15] (it was [7, 14]; point 17 (b)). MEASURED: `python3
  proof/check_g13b.py` exit 0, 17 lines: computer 40 px at 125% is 47.5, 64 is 71.5; at 150% 55 and 79.
- 11:34:49 PM: the seat on `button.gold` (point 17 (g)). `load_kit.py` `SEATED` names `button.iron` and `button.gold`;
  `parts/parts.json` gained `button.gold` `"seat"` [37, 83, 80, 129] and nothing else but the `made` stamps (MEASURED:
  87 differences, 86 of them `made`). MEASURED: `python3 proof/check_seat.py` exit 0, 42 lines, on iron and gold, upright
  phone and iPad; `out/proof/SEAT.md`, `out/proof/seat_tool_gold_upright_phone.webp`. The Level up writer MEASURED the
  gold rivet 9.52 to 21.37 pt in on a plate 52 pt high; the loader reads 37 to 83 px of 202, the same.
  Two reads of the proof were wrong on gold and are changed, not the tool: the plates stood 12 pt apart and the glow of
  the gold plate below lay on the last rows of the plate above (now 36 pt apart); and the gold face is lighter at its
  middle, so the read "plain within 45 of the middle" stops 1.8 pt before the rivet's outer edge on the upright phone.
  The line now also passes where no step stands there (MEASURED: 2 of 765 against the leading rivet's 149).
- 11:36:55 PM: a stepper higher than `stepper.h` keeps its arrow boxes (point 17 (c); asked by the layout library
  builder at 11:29 PM). `compose.py`: the end box's width, the arrow's size, the value's room and the arrows' touch
  rectangles are taken from min(the plate's height, `stepper.h`). MEASURED: `python3 proof/check_stepper.py --old-tool
  <compose.py as it was>` exit 0, 8 lines: upright phone 40 and 60 pt high, arrows 18 by 32 px on both (as it was: 27
  by 48 on the higher); computer 56 and 84 px, 9 by 15 on both (as it was: 13 by 23). Moved in before the whole proof
  set ran, because the library's stamp was minutes away; the set ran right after (the next lines).
- The whole proof set on the last `compose.py` (md5 85ff8dd164ab38ffb481b98b263c5815), through the slot, done 11:50:09 PM:
  `python3 proof/run_proofs.py` exit 0 (92 lines, 0 not as it must be; `check_g13b.py` and `check_stepper.py` are in
  its list), `python3 proof/check_kg6.py` exit 0 (the stored pictures against the tool of now).
- md5: `rules.json` 419a563dc3b2f70e0e1cdb585b91a1f0, `load_kit.py` 8e30641c9317c181aa91884cee18406d.

### 12:22 AM MT, Dec 1: the cut corner, `cut` (ruling 25 (d); the lead's order of 11:54 PM, Nov 30); a sign Vollkorn lacks is named

- 12:07:09 AM: `compose.py` moved in (md5 9842e2c31a4839d8709cea41d914fd2a; before: 85ff8dd164ab38ffb481b98b263c5815).
  Two additions, nothing else draws differently (MEASURED before the move, on the scratch copy: `python3
  proof/check_kg6.py --tool <the copy>` exit 0, 50 pictures, 0 differ).
- `cut` on an element: the four corners of a rect cut at 45 degrees, that many pt in from each corner. For `fill`, for
  `stroke` (inside the box; as thick across the cut as on the sides: the inner shape's cut is shorter by 0.586 of the
  line), for `inner_shadow`, for a `picture`. More than half the shorter side is drawn as half. `radius` with `cut`: a
  MISS, `corner: cut or radius, not both`; the cut is drawn. On an ellipse, ring or line, below 0, not a number, or on
  an element with nothing to cut: exit 2. PROPOSAL of the tool builder: on an element with `cut` and `focus`, the
  tool's focus ring is cut too (the same two lines at the same distances); without `cut` every ring is as it was.
- MEASURED: `python3 proof/check_cut.py --old-tool <compose.py as it was>`, 37 lines, 0 not as it must be, 12:21 AM, on
  upright phone (3 px to the pt) and computer, black on white. Fill at `cut` 1, 3, 8 on a box 60 by 40: ink 2398.00,
  2382.01, 2272.02 pt2 (asked 2398, 2382, 2272: the box less 2 x cut x cut); every corner row 0.00 px off a straight
  45 degree edge; no ink outside the box. A line of 1 and of 2 on each cut: 1.00 and 2.00 pt on the sides; across the
  cut 0.99 and 1.99 on `cut` 3, 0.99 and 2.00 on `cut` 8 (computer: 1.01, 1.95, 1.03, 1.97 px). On `cut` 1 no row
  crosses the cut alone; there the line's ink is counted against the outer shape less the inner (within 1 in 100).
  The focus ring of a tile with `cut` 3: gold 3.00 and dark 1.00 on the side, 3.06 and 0.94 across the cut, its outer
  edge 0.20 px off 45 degrees (the round ring of the same tile without `cut`: 9.20 px off). The measures file with
  and without `cut`: the same (the lint's box). The tool before stops on the key (exit 2). The page: `out/proof/cut_upright_phone.webp`.
- A sign that is not in its style's face is named in the measures' notes (G2R-13 point 6; the lead's word of 11:54 PM:
  "The measures file names every sign that fell back"; it did not until now). `sign drawn in the fallback face` (Noto
  Sans has it) and `LOOK: sign not in the face` (neither has it, or no fallback is set). Notes, not misses. Read from
  the font files' tables. MEASURED: `python3 proof/check_signs.py --old-tool <compose.py as it was>`, 9 lines, 0 not as
  it must be, 12:21 AM. Also MEASURED there: `game-plan/GAME-PLAN-text.md` holds 87 different signs and
  `GAME-PLAN-catalogue.md` 80; none is missing from Vollkorn, so no word of the plan falls back today.
- The whole proof set on this `compose.py`, one slot call, done 12:21:21 AM: `python3 proof/run_proofs.py` exit 0 (94
  lines, 0 not as it must be; `check_cut.py` and `check_signs.py` are in its list), `python3 proof/check_kg6.py` exit 0
  (50 pictures, 0 differ).
- A fault of my gate, not of the tool: the first run of the two controls read the old tool from a scratch folder with
  no `styles.json` beside it and stopped there (exit 2 for the wrong reason). Run again with the old tool beside the
  styles: both controls as they must be.
- Not done, told to the lead: a text under a `"dim": "panel"` layer is still measured for contrast through the layer
  (`true` and `"play"` are not); the tool's focus ring on a part stays round.

### 12:41 AM MT, Dec 1: what lies under `"dim": "panel"` is not live (a fault of the tool, found by the Level up writer)

- The Level up writer MEASURED at 12:45 AM by its clock: `banish_confirm` exit 1 on all 24 pictures; the hand under the
  Banish prompt was held to full contrast (3.74 and 3.4 against 4.5) and its cards as live (`touch rectangles overlap`).
  The cause: `compose.py`'s list of dim layers, read by `under_dim` and `not_live`, named `true` and `"play"` and left
  `"panel"` out when that word came in (11:14 PM, Nov 30). Not meant.
- 12:41:12 AM: `compose.py` moved in (md5 e17c67668ab31e2f13fef6553b85ae7e; before: 9842e2c31a4839d8709cea41d914fd2a).
  One line: every element with `"dim"` is a dim layer. Nothing draws differently.
- MEASURED: `python3 proof/check_g13.py --old-tool <compose.py as it was>` exit 0, 29 lines (3 new). Under each of the
  three layers, two buttons 5 pt apart, light words on a light ground and a later button lying over one of them: PASS,
  the two buttons not live. The same page with no layer: MISS on contrast, gap and overlap. The same page under
  `"panel"` on the tool as it was: MISS.
- The whole proof set on this `compose.py`, one slot call, done 12:56:45 AM: `python3 proof/run_proofs.py` exit 0 (94
  lines, 0 not as it must be), `python3 proof/check_kg6.py` exit 0 (50 pictures, 0 differ).

### 1:27 AM MT, Dec 1: G2R-13 Part 2 (the lead's order of 1:13 AM and word of 1:15 AM): a part's cut ring, `"clip": "y"` and `"x"`, a turned text's fit, the outlined numeral, `ink`, `badge_gold`, the Pause box

- 1:27:32 AM: moved in together: `compose.py` (md5 d6245e9fa08fa05369265657b9f8b439; before: e17c67668ab31e2f13fef6553b85ae7e),
  `styles.json`, `rules.json` (md5 7a0b7cc15f84cb85c5024470a123230a), `SCHEMA.md`. 1:49:41 AM: `styles.json` once
  more, one number (the outline's width, from the HUD writer's read; md5 7349f6d77ca181b409f5701d2f285a00).
- Order 1: `cut` on a `part` cuts that part's focus ring and nothing else. Before, it stopped the tool (exit 2).
- Order 2, `styles.json`: `ink` is `#070100` (was `#1c140c`); new style `badge_gold` (`#faf13e`, Bold, the drop of
  `small_gold`); new style `hud_clock_outline` (treatment `outline`: the cream face, a dark outline 0.12 em in all,
  `"halo": true`); new `dim_layer_victory` (black 50%; asked by the library builder for P2-14). The roles `lock` and
  `call` need no new style (STATED by the library builder, 1:19 AM: they ride on `small`, `small_dim`, `item_name`,
  `heading`).
- Order 3, P2-52: `"clip": "y"` cuts a region at its top and foot only, `"x"` at its sides only; `true` unchanged.
- Order 4, P2-56: a turned element is read by the upright box around its turned corners, as before. Mended: the fit of
  a turned text (width, room, overflow, lines) is read with the turn taken off, and `words inside the piece they are
  on` reads a turned piece (before, it skipped it).
- P2-15, `hud 3` (2): the letters of a style whose treatment has `"halo": true` are read against their own outline and
  what lies within `halo_min_em` (rules.json, 0.06) of the type size around them; the nearest tenth of that ground
  counts. PROPOSAL of the tool builder (the floor 0.06 is a working value; the painted outline is 0.05 to 0.057 em
  outside the letter, MEASURED by the HUD writer).
- P2-44, `hud 7` pick (c): `rules.json` `pause_box` iPad `[950, 37, 64, 64]`, computer `[1825, 61, 76, 76]`;
  `sizes.pause` 64 and 76. `proof/rules_proof.json` (the proofs' frozen sizes) is untouched.
- MEASURED, each in a slot call, under nice:
  - before the move, the scratch tool with the old colours and rules: `python3 proof/check_kg6.py --tool <scratch>`
    exit 0, 50 pictures, 0 differ. So nothing that was drawn before is drawn otherwise by the new code.
  - `python3 proof/check_p2.py --old-tool <compose.py as it was>` exit 0, 28 lines, 0 not as it must be
    (`out/proof/P2.md`; run three times: on the scratch copy, live at 1:31 AM, live after the width at 1:50 AM).
    The ring of `plate.row` with `cut` 3 meets its top 6.67 pt in (asked 7.10 within 0.5) and runs at 45 degrees, 0 px
    off; without `cut` 7 px off; the page out of focus is the same px for px. Clip: ink 8400, 10000, 6000 pt2 for
    `"y"`, `"x"`, `true` (the tool before: 6000 for `"y"`). Turned by 8 and by 20 degrees: the fit differs from flat
    by 0.000; the tool before by 7.43, and it missed the turned piece. The clock on grass `#6f9440`: 15.61 to 1 on its
    outline; plain cream 2.76 to 1 (MISS); a 0.03 em hairline 2.76 to 1 on the nearest tenth (MISS). `ink` drawn
    rgb(7, 1, 0); `badge_gold` rgb(250, 241, 62); `"dim": "victory"` on white rgb(127, 127, 127). Pause at the new
    box: no miss on the iPad and the computer; at the old box: `Pause at its box` and `drawn size` miss.
  - the whole set on the live files, done 1:48:44 AM: `python3 proof/run_proofs.py` exit 0 (95 lines, 0 not as it
    must be; `check_p2.py` is in the list). After the width: `python3 proof/check_g13.py` exit 0 (28 lines; the ink
    line reads rgb(7, 1, 0)).
  - `proof/check_kg6.py --remake` twice (1:30 and 1:54 AM): the stored pictures were made again, because the colours
    changed and the proof does not compare pictures whose `styles.json` changed. So after the move it shows nothing
    about the colours; the line above (before the move) is the one that counts.
- Not done: a true-distance read of gap and overlap for a turned control (the lead's word: not asked for; a turned
  control goes to the lead first). The outline's colour stays `#0c0906` (the HUD writer: within its read).

### 2:25 AM MT, Dec 1: the focus ring lies under an element's children (P2C-32; asked by the layout library builder, 1:59 AM; the lead's word of 2:02 AM)

- 2:24:56 AM: `compose.py` moved in (md5 c19bb7e820c55d50190df702b6583cc2; before: d6245e9fa08fa05369265657b9f8b439).
- What changed: the ring of an element in focus that has `children` is drawn after the element's own picture and its
  label and before its children, in every kind of element (plain, `cut`, `part`, with a state or without). Before, it
  was drawn over the children and struck through a badge or key cap that laps the edge (seen by the lead on the
  computer's Level up sheets). `paused stripes` and the padlock of `locked` stay over the children. No key. An element
  with no children, or not in focus: the HTML is byte for byte what it was.
- MEASURED by the tool builder, through the slot wrapper with `nice`, on the file that was moved in (as a scratch copy):
  - `python3 proof/check_p2.py --old-tool <compose.py before Part 2> --old-ring <compose.py before the ring>` exit 0,
    31 lines, 0 not as it must be (it waited 1819 s for a slot and ended at 2:43 AM). Section 8: a black child 60 by
    20 that rides the top edge of an element in focus keeps all its black, 1200.0 pt2, on plain, cut, pressed,
    disabled, part, part disabled and part locked selected; on the tool before it kept 960.0 pt2; 2160 px differ
    between the two tools, 0 of them outside the child. Without children: 0 px differ on both pages, and the checks of
    all 9 pages are the same on both tools.
  - `python3 proof/check_kg6.py` exit 0, 50 pictures, 0 differ (2:10:52 AM).
- Not run on this file: `proof/run_proofs.py` (the whole set). The queue for a slot was about 30 minutes long.
- `proof/check_p2.py` takes `--old-ring <file>` beside `--old-tool <file>`: each control is the tool from before the
  change it proves, and stands in the live folder for the run.

### 3:36 AM MT, Dec 1: `"break"` on a text, `hud_count_outline`, the two bars' fills (P2-57, P2C-31, P2C-23 (b), P2C-39 (e), P2C-41 (g); accepted by the lead at 3:19 AM, P2C-47 point 5)

- 3:35:41 AM, moved in together:
  - `compose.py` md5 f1b671e141471f0e6fe957bedc252108 (before: c19bb7e820c55d50190df702b6583cc2);
  - `styles.json` md5 e334c32ff7a0edfe1c99a19d5a1a87b2 (before: 7349f6d77ca181b409f5701d2f285a00): two entries added,
    treatment `outline_gold` and style `hud_count_outline`; nothing else changed (MEASURED by a key by key compare);
  - `parts.template.json` md5 a8ded1834f25d352a86cf6020ba132e7 (before: f6cc0564a4142c16166dd27612b1fd19) and
    `parts/parts.json` md5 e5388b72d096d6b9f6d9969917fab970 (before: e8e8230d237486c673552bce2c4fb5b2): only
    `bar.fill.red` and `bar.fill.cyan` changed (MEASURED by the same compare).
- `"break": "sentence"` and `"break": "hl"` on a text that wraps. Where the lines end is counted by
  `dk/measure.py` `broken` (the text tools builder's function, the one the lint calls); the tool writes its answer.
  `SCHEMA.md` has the rows. PROPOSALS of the tool builder: the key does nothing on words that do not wrap; it is not
  made, with the note `break not made`, on an element with an `icon` beside its words.
- `hud_count_outline`: Vollkorn Bold, treatment `outline_gold`: the outline of `hud_clock_outline` (0.12 em in all,
  `#0c0906`, read against its own outline) with a flat gold face `#f6c95a` (PROPOSAL: flat, no highlight).
- The fills: a fill made by code with `"flat": true` is drawn in flat bands. `bar.fill.red` `#E00C08` over `#B00806`;
  `bar.fill.cyan` `#06A5EF` with a gloss band `#AAFFFF`, 0.28 of the height, its middle 0.37 from the top (the lead's
  colours; the band's place MEASURED by the tool builder on `UI56-1 take 2`; a flat band is a PROPOSAL). A fill
  without `"flat"` is drawn as it was: the stand-in parts of the proofs keep the old ramps.
- MEASURED by the tool builder, in one call through the slot wrapper with `nice` (it waited 2230 s; ran 3:21 to
  3:34 AM), on the files that were moved in (as scratch copies):
  - `python3 proof/check_break.py --old-tool <compose.py before>` exit 0, 10 lines, 0 not as it must be
    (`out/proof/BREAK.md`). `hl`: the Found line with `Censer` at 125% in a box 265 pt wide, Bold 20, is 3 lines,
    ink 244.0, 90.3 and 64.7 pt wide (`broken` gives 244.3 / 91.2 / 65.2); without the key 2 lines, 244.0 and
    160.3. `sentence`: `run.hud.land_rule_la6` in 347 pt is 203.7 and 263.7 (without: 339.7 and 127.0);
    `run.hud.land_rule_la2` is 193.7 and 231.3 (without: 342.0 and 82.3). `"middle"` stops, exit 2. One line: 0 px
    differ. The tool before stops on the key (exit 2); three pages without the key: 0 px differ, the same checks.
  - `python3 proof/check_fills.py --old-tool <compose.py before>` exit 0, 5 lines (`out/proof/FILLS.md`). Red,
    100 by 9 pt: 13 rows of rgb(224, 12, 8), 13 rows of rgb(176, 8, 6), 1 row of a mix. Cyan, 100 by 7 pt: 14 rows
    of rgb(6, 165, 239), 5 rows of rgb(170, 255, 255) (rows 5 to 9), a mix on rows 4 and 10. In the well of
    `bar.health.track`: 18 and 19 rows. On the stand-in parts, against the tool before: 0 px differ.
  - `python3 proof/check_kg6.py` exit 0: 50 pictures, 0 differ (ended 3:31 AM).
  - `python3 proof/check_p2.py --old-tool <before Part 2> --old-ring <before the ring>` with the new styles: exit 0,
    34 lines, 0 not as it must be (ended 3:34 AM). Section 4b: `+2` at 12 pt in `hud_count_outline` reads 12.69 to
    1 against its outline on wax `#a81513` and on grass `#6f9440` (nearest tenth of the ground 12.68 and 12.62;
    asked 4.5), no miss; the control, `small_gold` bare on the grass, reads 2.24 to 1 and misses.
- Not run on these files: `proof/run_proofs.py` (the whole set); `check_break.py` and `check_fills.py` are now in its
  list. `proof/check_kg6.py --remake` is not made yet after the change of `styles.json` (queued), so until then that
  proof compares no picture.

### 4:52 AM MT, Dec 1: `"as_label"`, `box.block`, the dash ahead, `"icon_filter": "dim"`, `"break": "dot"`, the separator dot at a line's end (P2C-47, P2C-50 (f), P2C-55, P2C-61 (g))

Moved in together at 4:51:50 AM MT (clock read). md5 before and after: `compose.py` f1b671e141471f0e6fe957bedc252108
to 7e76d399541ea1c8db03d9b5015f559f; `styles.json` e334c32ff7a0edfe1c99a19d5a1a87b2 to
16826f9d107f3d6f6b547a1ec587d5ad; `parts.template.json` a8ded1834f25d352a86cf6020ba132e7 to
427a30ecc3602d71b2861129dc538e90; `parts/parts.json` e5388b72d096d6b9f6d9969917fab970 to
68484f19090ae0110a6c1ed14df0f235; `rules.json` 7a0b7cc15f84cb85c5024470a123230a to
5776b40ceb6bc86926ee5d4d73070a81. `SCHEMA.md` has the rows (stamped 4:52 AM MT). This block was written at 4:52 AM MT.

- `"as_label": true` on a child (P2C-47 point 1; the fault the Upgrades writer MEASURED at 2:47 AM MT): under a parent
  state that gives the dead label (`disabled`, `locked`, `used up`) the child's words are drawn as the parent's own
  label is, clear of the grey, in the dead label's colour. Its icon, its own picture and its children keep the grey
  (accepted, P2C-55 (a)). A marked child with a `state`, `focus` or `effect` of its own, or in a `clip` region, is
  left as before with the note `as_label not made`. A value that is not true or false stops the tool (exit 2).
- `"icon_filter": "<name>"` and `styles.json` `icon_filters`; one name, `dim`: `grayscale(.9) brightness(.75)`
  (accepted, P2C-55 (b)).
- `path.dash`, state `ahead`: the travelled dash through `styles.json` `states` `ahead`, now
  `grayscale(1) brightness(.94)` (the lead's numbers, P2C-47 point 2). `path.dash` with no state now draws the
  travelled dash. OPEN, told to the lead: MEASURED on the kit's piece the travelled dash is rgb(244, 177, 7) and the
  dash ahead comes out rgb(168, 168, 168); the painted dash ahead is (220, 219, 221) (MEASURED by the comparer).
  PROPOSAL: `brightness(1.23)` while the kit's piece is this gold. Not changed by me.
- `box.block`: the stat plate's picture as a nine-slice, corners 5 pt, a STAND-IN (accepted, P2C-55 (c)). A part
  with `"stand_in": "<sentence>"` in `parts.json` says `STAND-IN` in the measures each time it is drawn. Its `file`
  line in `parts/parts.json` is set by hand; what a later run of `load_kit.py` does with it is UNKNOWN (not tried).
- `"break": "dot"` (P2C-50 (f); the name agreed with the text tools builder): the line ends at the separator dot and
  the dot is not drawn. The lines are `dk/measure.py` `broken`'s.
- The separator dot at a line's end, for every string (P2C-61 (g); the contract agreed with the text tools builder,
  4:16 AM MT): new switch `rules.json` `"separator_dot_rule": true`. A text that may wrap, whose room the tool knows
  and that holds U+2022 or U+00B7 goes to `dk/measure.py` `broken` with no `"break"` named too; where the wrap falls
  at the dot, the dot is not drawn, and the element gets the note `separator dot not drawn`. A text with neither
  sign takes the path it took before. PROPOSALS of the tool builder: the switch (so the proofs' frozen rules draw as
  before) and the note. STATED by the text tools builder: a centred text with a separator dot that holds one line
  loses the last pair's glue.
- MEASURED by the tool builder, on the files that were moved in (as scratch copies), each run through the slot
  wrapper with `nice`:
  - `python3 proof/check_p2c47.py --old-tool <compose.py before>` exit 0, 12 lines, 0 not as it must be
    (`out/proof/P2C47.md`, ended 4:50 AM). On the kit's `button.gold`, dead, on the iPad: without the mark `BUY`
    reads 2.75 to 1 and the price 2.72 (asked 3.0, two misses); with the mark 3.36 and 3.42, no miss; the boxes the
    same; outside the two words the largest difference is 2 of 255; the unmarked page against the tool before: 0 px
    differ. `box.block` at 217 by 151 pt and at 100 by 60 pt: the four corners the same px, the face rgb(35, 32, 31).
    Dash ahead: 100.0% of the px within 3 of 255 of the travelled dash through the filter (largest 6); no state: 0
    px differ from travelled. Dim coin: rgb(183, 133, 51) to rgb(107, 103, 97); 99.8% within 3 of 255 of the filter.
  - `python3 proof/check_break.py --old-tool <compose.py before> --rules <the new rules.json>` exit 0, 16 lines
    (`out/proof/BREAK.md`, ended 4:51 AM). `dot`: `menu.map.lock_place` with Borderland Keep in 150 pt, Bold 16: 2
    lines, ink 127.0 and 60.3 pt. Without the key, the rule: the same 2 lines, one note; the tool before draws the
    dot (136.0 and 60.3). `menu.codex.found_where` in 180 pt without the key: 2 lines, 160.3 and 109.7, the dot
    inside the second line, no note; with `dot`: 3 lines, 69.7, 127.0, 60.3. In 300 pt: 0 px differ.
  - `python3 proof/check_kg6.py` exit 0: 50 pictures, 0 differ (ended 4:47 AM), against a store made again by the
    tool before at about 4:36 AM (`--remake`, exit 0, 50 pictures).
  - `python3 proof/check_fills.py --old-tool <compose.py before>` exit 0, 5 lines (ended 4:49 AM).
  - No browser: the HTML of the layouts of `layouts/`, this tool against the tool before, the same styles and
    parts. With the switch off (1,211 layouts, about 4:33 AM): 1,211 the same. With the rule on, the files as moved
    in (1,212 layouts, about 5:00 AM): 1,160 the same, 52 differ in 60 places, and every one of the 60 places holds
    a separator dot on one side or the other (read by a script: `difflib` over the HTML cut at its tags; the dot
    gone at a line end, or the glue gone on a dot text of one line). Those 52 want a render again.
- Faults of mine in this gate, mended:
  - `proof/check_kg6.py --remake` at 4:07 AM drew 21 of 50 pictures and wrote the store over. Why it stopped is
    UNKNOWN (the tool's output was not kept; the run at about 4:36 AM drew all 50). Since 4:16 AM a remake that does
    not draw every picture leaves the store as it was and shows the tool's last lines.
  - `proof/check_p2c47.py` stopped at its second line in the first run (it read a check row that is written only on
    a miss) and compared three dashes on one page (the same picture differs in a few hundred px at another place on
    the page). Both mended; each part of the proof now runs on its own.
  - `proof/check_break.py` section 4 asked every old tool to stop on the key; an old tool made since 3:36 AM knows it.
- Not run on these files: `proof/run_proofs.py` (the whole set; queued next, with `check_kg6.py --remake` first,
  because `styles.json` changed). `check_p2c47.py` is now in its list.

### 6:51 AM MT, Dec 1: slices given by the kit, the two-layer tile part, the dash ahead at 1.23, `"own_words"` (RULINGS-G2 P2C-67 (a) to (d), P2C-71)

Moved in together at 6:17 AM MT (clock read). md5 before and after: `compose.py` 7e76d399541ea1c8db03d9b5015f559f
to 41b06b65fcb8cd6ed367b803d99c6294; `load_kit.py` 8e30641c9317c181aa91884cee18406d to
0866a16ab7f8a50348d056a1c470cbec; `styles.json` 16826f9d107f3d6f6b547a1ec587d5ad to
33afabf3d7b0e11c5729fed379a41db8; `parts.template.json` 427a30ecc3602d71b2861129dc538e90 to
486b4923909a5459b7fdc357731eb3c0; `parts/parts.json` 68484f19090ae0110a6c1ed14df0f235 to
280c533027db33d1e332bfa2188d1ff9. `rules.json` is as it was (`separator_dot_rule` stays true, P2C-67 (d)).
`SCHEMA.md` has the rows (the dash's row changed, two rows added at its end, stamped 6:17 AM MT). This block was
written at 6:51 AM MT.

- (a) `load_kit.py`: a kit row that carries `slices_b1` is taken as given. A frame takes its four sides, a plate its
  left and right caps (its top and bottom are named NOT USED in the report), a fixed piece is laid whole.
  `RUN_REACH` is asked only of rows without `slices_b1`. New option `--table NAME`: the block of the status file
  that holds the pieces (default `parts`; the redraw rows stand in `redraw_parts`). The report has a new section,
  "Rows whose slices are given".
  - PROPOSAL of the tool builder: for such a row `slice_pt` keeps the part's own value unless the row carries
    `px_per_pt`. Why: the kit list's px per pt belongs to the revision 2 piece, which has another size.
  - MEASURED by the tool builder, no render, 5:00 to 5:03 AM MT, into a scratch folder
    (`nice python3 load_kit.py /home/user/workspace/tdr_r6/references/kit/parts --table redraw_parts --to <scratch>`):
    13 pieces, 12 loaded, exit 1 only because `pill.pale` has no part here. Frames as given: `plate.row`
    507/64/99/61 px (left/top/right/bottom), `card.frame.default` 43/30/39/33, cosmetic 1, 2 and 6. Plates: the two
    tabs, the two chips, `pill.dark`. `panel.crest` and `seal`: fixed pieces. With the default table: `parts.json`
    the same as the loader before wrote it, but for the `made` time stamp; the 5 sides `RUN_REACH` did not take
    are still not taken.
  - Not done: the redraw rows are not loaded into `parts/` (not asked; a load changes pictures under the writers).
  - A row set by hand in `parts/parts.json` (`box.block`, `tile.art`) is kept by a later load: STATED `load_kit.py`
    lines 396 to 412 (it starts from the folder's `parts.json` and writes over only the parts it loaded). Not tried.
- (b) The two-layer tile part, `tile.art`, states `normal`, `chosen`, `locked` (`"kind": "tile"` in `parts.json`):
  the rim (`file`) as a nine-slice with a clear middle, the face (`face`) scaled whole to the rim's inside and
  reaching 2 px under the rim (`TILE_UNDER`). New element key, additive: `"layer": "face"` or `"layer": "rim"` draws
  that layer alone; left out, both. The pictures in `parts/` are a made-up test pair drawn by code
  (`python3 proof/make_tile_test.py`, six WebP, 1,784 bytes in all); every draw says `STAND-IN` in the measures. The
  painted layers come with a redraw landing. The well of its own shape stays one fixed piece (`dk/tiles.py`, not
  touched).
  - PROPOSALS of the tool builder: the name `tile.art` and its three states; "scaled whole" read as the whole face
    stretched to the inside on both axes, nothing cut off (a face of another shape than the inside is squeezed);
    `TILE_UNDER` 2 px; the key `"layer"`; a rim that cannot be read (not clear at its middle, or the clear middle
    runs out to the edge) gives the note `rim of the tile not read` and the face laid as a plain rectangle inside
    the four slices, not a stop.
  - UNKNOWN: the names the painted layers land under; how `load_kit.py` takes two pictures for one part (not
    built); the scale the painted rims are made for (`slice_pt` 7.5 is the test pair's).
- (c) `styles.json` `states` `ahead`: `grayscale(1) brightness(1.23)` (was `.94`). Withdrawn at 12:10 PM MT, Dec 1: 0.94 again, see the last block.
- (d) `rules.json` `separator_dot_rule` stays true: nothing changed.
- `"own_words": true` on an element (P2C-71; asked by the text tools builder, 5:12 AM MT): let through. The tool
  draws nothing for it and checks nothing by it. A value that is not true or false stops the tool (exit 2).
- MEASURED by the tool builder, each run through the slot wrapper with `nice`:
  - Before the move-in, on the files that were moved in (as scratch copies):
    - `python3 proof/check_tile.py` exit 0, 7 lines, 0 not as it must be (ended 6:04 AM). A wide, a tall and a
      low tile on the iPad (300 by 90, 110 by 220, 200 by 60 pt): the corner marks the same px at all four corners
      of all three. The face's ramp runs end to end as a face laid whole gives it (wide: red 41 to 198 against 41 to
      199), at most 2.0 off a straight line. States: rim rgb(88, 80, 81), (255, 207, 79), (52, 48, 48) as the
      pictures; no state against `normal`: 0 px differ. The face and the rim as two elements against the tile:
      2,930 px differ, the largest 1 of 255. `"layer": "top"` and `layer` on `card.frame.dark`: exit 2 each. A rim
      with its top rail cut through: exit 0 and the note. `own_words`: 0 px differ with and without, the same
      checks; `"yes"`: exit 2.
    - `python3 proof/check_p2c47.py` exit 0, 11 lines (ended 5:49 AM). The kit's travelled dash is
      rgb(244, 177, 7); ahead it is rgb(220, 220, 220); 100.0% of the px within 3 of 255 of the travelled dash
      through the filter. The painted dash ahead is (220, 219, 221) (MEASURED by the comparer).
    - `python3 proof/check_kg6.py` exit 0: 50 pictures, 0 differ (ended 6:17 AM), against a store made again at
      about 5:00 AM by the tool before with the styles before.
    - No browser: the HTML of 1,222 layouts of `layouts/`, this tool against the tool before, the same styles and
      parts (ended 6:03 AM): 1,222 the same.
    - On the files before the move-in: `python3 proof/run_proofs.py` exit 0, 98 lines, 0 not as it must be (ended
      5:42 AM).
  - After the move-in, on the live files (one slot call, 6:36 to 6:51 AM):
    - `python3 proof/check_kg6.py --remake` exit 0, 50 pictures (ended 6:46 AM): the store is of the live tool and
      the live styles.
    - `python3 proof/check_p2c47.py` exit 0, 11 lines, 0 not as it must be (ended 6:47 AM): travelled
      rgb(244, 177, 7), ahead rgb(220, 220, 220), 100.0% within 3 of 255 (the largest difference 7).
    - `python3 proof/check_tile.py` exit 0, 7 lines, 0 not as it must be (ended 6:49 AM), on the six pictures in
      `parts/`.
    - `python3 proof/check_kit_load.py` exit 0, 19 lines, 0 not as it must be (ended 6:51 AM).
- Faults of mine in this gate, mended before the move-in:
  - The first run of `proof/check_tile.py` (ended 5:48 AM) said NO three times. Two were the proof's: line 2 set a bound
    too tight for the low tile, line 4 compared too near the cut corner. One was a wrong test: I asked the tool to
    stop on a rim not clear at its middle, made by filling the picture's middle; a nine-slice never draws the
    picture's middle, so nothing can show there. The tool no longer stops on a rim it cannot read (the PROPOSAL
    above), and the proof cuts the top rail instead.
- Not run on the moved-in files: `proof/run_proofs.py` (the whole set; 49 minutes at this load).
  `check_tile.py` is now in its list.

### 9:50 AM MT, Dec 1: `pill.pale`, a rim that cannot be read is seen, the whole proof set (RULINGS-G2 P2C-108, the lead's ruling of 8:04 AM MT)

Moved in together at 8:20 AM MT (clock read). md5 before and after: `compose.py` 41b06b65fcb8cd6ed367b803d99c6294
to 5f3c9dc35aae0cedeb9c8db11d206bfe; `load_kit.py` 0866a16ab7f8a50348d056a1c470cbec to
d0ae4a89f36b819028473ab622878adf; `parts.template.json` 486b4923909a5459b7fdc357731eb3c0 to
a49fd67f5ae6779ee70379404505588e. `styles.json`, `rules.json` and `parts/parts.json` are as they were. `SCHEMA.md`
has one new row (line 562, stamped 8:20 AM MT). This block was written at 9:50 AM MT.

- P2C-108 (a) to (c): the PROPOSALS of the 6:51 AM block are ruled as built (`slice_pt` kept for a `slices_b1`
  row; `tile.art` and its states; `"layer"`; the face 2 px under the rim; the face stretched whole with nothing cut
  off; an unreadable rim as a note, not a stop). STATED P2C-108 (b): a tile's face is a ground with no figure and no
  letter on it.
- (c), the addition: a rim that cannot be read is seen.
  - `compose.py`: a run that met one prints one line at its end, with or without `--quiet`:
    `NOTE  rim of the tile not read in this run (...)`, with each tile part, in how many layouts, and the first of
    them. `make.py` shows every line of the tool that holds `NOTE` (STATED `make.py` line 113), so a writer's run
    shows it. The note in the layout's measures is as before. No key of the measures changed.
  - `load_kit.py`: the report has a new section, `Two-layer tiles: is the rim read`. Every tile of the parts folder
    is laid once at its picture's own size (by `compose.py` `Kit.tile()`); a rim that is not read is named there and
    in the report's first lines. The loader's exit is not changed by it.
  - Small mend with it: the pictures a run makes for a tile are dropped after each layout, as a plate's and a
    frame's are (they stayed on the disk until the run's end).
- (d) `pill.pale` is a part in `parts.template.json`: a plate with caps and a run, as `pill.dark` is. PROPOSAL of
  the tool builder: `"label": "dark"` on it. Why: its face is rgb(186, 176, 160) (MEASURED on
  `redraw/pill.pale.pill.png` at its middle); light words would not read on it.
  - It has no row in the live `parts/parts.json` (P2C-108 (e): the redraw rows are not loaded under the writers).
    A layout that names it stops with `part "pill.pale" is not in parts.json` until the landed kit is loaded.
- MEASURED by the tool builder:
  - No render, on the live files, 8:20 AM: `nice python3 load_kit.py <repo>/references/kit/parts --table
    redraw_parts --dry-run` exit 0: 13 pieces, 13 loaded, 0 with no part; `pill.pale` caps 15 and 15 px as given,
    run 176 px. The default table, `--dry-run`: exit 0, 86 pieces, 86 loaded (41 passed, 31 fault, 14 not judged).
    Both reports: 3 two-layer tiles, 0 with a rim that cannot be read.
  - Before the move-in, through the slot wrapper, on the scratch copies: `python3 proof/check_tile.py` exit 0, 8
    lines, 0 not as it must be (ended 8:10 AM). Line 8 is new: with a rim whose top rail is cut through, the run's
    end line names `tile.art.normal` in 1 layout; the loader's report on that folder says "1 with a rim that
    cannot be read: tile.art.normal" and `NOT READ` in its table; on the folder with the whole rim, 0 and `read`.
  - No browser: the HTML of 1,229 layouts of `layouts/`, this tool against the tool before, the same styles and
    parts (ended 8:20 AM): 1,229 the same.
- The whole proof set on the moved-in files (P2C-108 (f)), through the slot wrapper:
  - First run, 8:21 to 8:54 AM: `python3 proof/run_proofs.py` exit 1, 99 lines, 3 not as it must be: `14 right
    layouts` (exit 1), `right_states_upright_phone.json` (MISS) and `scale_wrong_at_150.json` (exit 1, 1, 1 where
    0, 0, 1 is wanted). The cause is not the tool. RULINGS-G2 P2C-88 (c) (6:08 AM) set 21 keys in capitals, and the
    proof's example layouts were laid for the words before: the locked `button.gold` asks 124.2 pt for `COLLECT`
    in 121 of room, the locked `button.danger` 103 for `RESTART` in 88, and `EXPORT SAVE CODE` 148.44 in 134.
  - The mend, in the proof only: `proof/make_proofs.py` takes `menu.land.start` (`START`) for the gold column and
    `run.pause.leave` (`LEAVE`) for the danger column, the boxes as they were, and the long label's box in
    `scale_wrong` is 172 wide (was 150). MEASURED: the generator before the edit made all 54 proof layouts byte for
    byte; after it only `proof/right_states_upright_phone.json` and `proof/scale_wrong_at_150.json` differ.
  - `python3 proof/check_kg6.py --remake` exit 0, 50 pictures (the store made again, since two proof layouts
    changed).
  - Second run, 9:05 to 9:36 AM: `python3 proof/run_proofs.py` exit 0, 99 lines, 0 not as it must be.
  - `dk/measure.py` changed at 8:51 AM, during the first run (the text tools builder, P2C-114 and P2C-117). The
    second run is on that file.
- For the text tools builder, 8:57 AM: one line on `pair_last_word` and a no-break space added to this file (the
  line that starts "`pair_last_word`" in the G2R-13 block) and to `SCHEMA.md` line 528. No code change in the tool.
- A fault of mine: a mail to the library builder before the move-in carried "8:10 AM", a time I had not read from
  the clock. Owned up to him at 8:21 AM.
- Not done: `pill.pale` has no row in the live `parts/parts.json` (above). The loader does not load a tile's two
  pictures; a tile's rows are written by hand (as in the 6:51 AM block). The run's `NOTE` line counts tiles since
  the browser of that run started.


### 9:50 AM MT, Dec 1: `"kind": "one_line"`, the one-line row's floor on the computer (RULINGS-G2 P2C-121 (k), the lead's ruling of 9:18 AM MT)

Moved in at 9:38 AM MT (clock read). md5 before and after: `compose.py` 5f3c9dc35aae0cedeb9c8db11d206bfe to
78ab959bb52073358a0273596ff7cb2a; `rules.json` 5776b40ceb6bc86926ee5d4d73070a81 to
97affe919e36b5848f9e38e1407ccad0. `styles.json`, the parts files and `proof/rules_proof.json` are as they were.
`SCHEMA.md` has one new row at its end (line 563) and one sentence more on line 518. The library builder and the
lead were told before the change (9:26 AM).

- What it is. A row (role `row`) may name `"kind": "one_line"`. `rules.json` holds `"one_line": {"h": 52}` in
  `kinds` of each shape.
  - Computer: where the words under the row stand on one line, the row is tested at 52 px, this size or more, in
    place of 73. Where they stand on more than one line it is tested at the row's own 73 and the check names the
    text. No note "control not at the standard size" between 52 and 73 (P2C-121 (e): the ten share the room).
  - The other three shapes: the kind tests what the role tests (52 pt or more), nothing else.
  - "One line" is read from the render, not taken on the layout's word: each text under the row is drawn on one
    line, and all of them share one band. PROPOSAL of the tool builder: the band they share is at least half the
    lowest text's line box. Why: a name at 32 px beside a price in another face share nearly all of it; two lines
    one over the other share none.
  - So the kind may stay on the row at every Text size; where a name takes a second line the tool asks 73 again.
  - A lined row with no plate of its own (P2C-121 (g)) takes the same kind; it is read from its layout box.
- Not changed: a row with no kind (73 on the computer); the row a toggle sits in (`toggle.row_h` 73); `"kind"` on
  a button; every other shape's numbers. The tool ties no size to a style: a name and a price at 32 px are two
  texts with `"size": 32`, in `label` and `number`. Whether the library's own lint asks a size of a role is the
  library builder's to say.
- Small mend with it: a kind whose name starts with `_` (a note of `rules.json`) now stops the tool with "unknown
  kind", exit 2. Before, it was let through to the size test.
- Stops, exit 2, with a sentence: `one_line` on another role; a button's kind on a row.
- The measures: a control's row carries `"kind": "one_line"` and, on the computer, `"one_line": true` or `false`.
  No other key changed.
- MEASURED by the tool builder:
  - Before the move-in, on scratch copies, through the slot wrapper: `python3 proof/check_row_line.py` exit 0,
    11 lines, 0 not as it must be (ended 9:38 AM). Its first run said NO once, a fault of the proof: it asked a
    MISS at 51 px on the computer, and the tool's tolerance there is 1 px (`tolerance_px`). The proof now tests
    2 under, as `check_g13.py` does.
  - No browser: the HTML of 1,227 layouts of `layouts/`, this tool with the new rules against the tool before with
    the rules before, the same styles and parts (ended 9:34 AM): 1,227 the same.
  - After the move-in, on the live files, one slot call (ended 9:50 AM): `python3 proof/check_row_line.py` exit 0,
    11 lines; `python3 proof/check_g13.py` exit 0, 28 lines; `python3 proof/check_kg6.py` exit 0, 50 pictures,
    0 differ. On the computer: a row of one line at 52 and at 60 passes, at 50 is a MISS that asks 52; two lines
    at 66 is a MISS that asks 73, at 73 passes; a name that takes a second line at Text size 150% puts its row of
    52 back to a MISS that asks 73; a row with no kind at 52 is a MISS that asks 73, as before.
- `proof/check_row_line.py` is in the list of `proof/run_proofs.py` (100 lines with it). Not run: the whole set
  after this move-in. The whole set ran on the files of 8:20 AM (above).


### 10:05 AM MT, Dec 1: `"fade"`, a row that scrolls sideways fades out where more of it lies (RULINGS-G2 P2C-120, the lead's ruling of 9:16 AM MT)

Moved in at 10:00 AM MT (clock read). md5 before and after: `compose.py` 78ab959bb52073358a0273596ff7cb2a to
6b582d8fa1e18f1a19153a0e5088f2e2. No other file of the tool changed. `SCHEMA.md` has one new row at its end (line
564). The library builder mailed what the tool must draw at 9:43 AM and took this form at 9:52 AM; he and the lead
were told before the change (9:51 AM).

- What it is. `"fade": [left, right]` on a window with `"clip": "x"` or `"clip": true`: two widths in pt (px on
  the computer). 0 = no fade at that side.
  - A mask on the window's children: the row is clear at the window's edge and whole at that width inward. No
    colour is laid over the ground (STATED P2C-120 (a): "It is not a band of colour laid over the row").
  - With `"clip": "x"`, what hangs out over and under the window stays whole, as before.
  - No measure changes. Every read of the page is made with the fade off; only the picture carries it. So a word
    in a fade is read as if whole, as a word cut by a list is not judged for its cut. It takes no press.
- Two checks, only on a window that names the key:
  - `fade where more of the row lies` (P2C-120 (a)): a fade at a side where more than 0.5 pt of the row lies past
    it, none at a side whose end is reached.
  - `lit control clear of the fade` (P2C-120 (b)): a control under the window with the state `selected` or a
    focus stands whole between the two fades.
- Stops, exit 2: on `"clip": "y"` or no clip; not two numbers of 0 or more; the two wider than the window.
- PROPOSALS of the tool builder in it: the ramp is straight; the 0.5 pt; the measures are read with the fade off.
- The widths are the library's (`S.fade_w`: 24, 24 on the phones STATED by the lead; 28 and 38 the library
  builder's PROPOSAL). The tool holds no width. No layout of `layouts/` names the key yet; the library builder
  sets it (`w.FADE_KEY`).
- MEASURED by the tool builder:
  - Before the move-in, on a scratch copy, through the slot wrapper: `python3 proof/check_fade.py` exit 0, 8
    lines, 0 not as it must be (ended 9:59 AM). Two earlier runs said NO for faults of the proof: its white bar
    lay under the chips where nothing could be read, and it read `misses` of the measures as a list (it is a
    count).
  - After the move-in, on the live file, one slot call (ended 10:05 AM): `python3 proof/check_fade.py` exit 0, 8
    lines; `python3 proof/check_kg6.py` exit 0, 50 pictures, 0 differ.
  - What the proof reads, on a ground of upright stripes of two colours, upright phone, fade 24 and 24: how much
    of the row is there at 0, 6, 12, 18 and 23.7 pt in from each edge: 0.01, 0.26, 0.50, 0.75, 0.99. At the two
    edge columns the picture is within 1 of 255 of the ground with no row. Between the two fades and outside the
    window: 0 px differ from the picture with no fade. A bar that hangs out over the window: 1.00 in the middle,
    0.50 at 12 pt, 0.01 at the edge. `[0, 0]`: 0 px differ from no key. The page's 12 checks, 6 controls, 6 texts
    and 3 touch rectangles are the same with and without the key. `"clip": true`: the same curve. The computer
    with 38 and 38 px: 0.01, 0.51 at 19 px, 0.99 at 37 px.
  - No browser: the HTML of 1,227 layouts of `layouts/`, this tool against the tool before (ended 10:00 AM):
    1,227 the same.
- `proof/check_fade.py` is in the list of `proof/run_proofs.py` (101 lines with it). Not run: the whole set after
  the 9:38 AM and 10:00 AM move-ins.
- Not built, waits on the kit: `"stand"` on the plinth's row (P2C-122 (g); agreed with the library builder at
  9:52 AM: part id `plinth`, `"stand"` = share of the piece's height from its top, written by `load_kit.py` where
  the kit's row gives a foot line). MEASURED at 9:48 AM: the kit's two tables hold no "plinth". What the kit
  calls the piece and its foot line is UNKNOWN.

### 11:50 AM MT, Dec 1: the kit switch: `load_kit.py` takes the whole redraw table (RULINGS-G2 P2C-124 (d), P2C-128 (d) and (e); `lead/integrate3/SWITCH-BUILDERS.md`)

- What changed: `load_kit.py`, `parts_json.py`, `parts.template.json`, `compose.py` (nine places, below),
  `SCHEMA.md` (twelve rows: eleven on keys of `parts.json` and on `to_come.json`, one on a new check of the role
  `tab`; one sentence more on the stand-in of the selected tab), `proof/check_switch_load.py`, `proof/check_slider_track.py` and `proof/check_p2c135.py` (new),
  `proof/check_kit_load.py`,
  `proof/run_proofs.py`, and `rules.json` (one stand-in taken out, below). `styles.json` is not touched.
- `compose.py`, the first five places: a frame with `"middle": "own"` draws its own painted middle (P2C-130 point 3);
  the kind `dashed` (P2C-131 (c)); a name of `to_come.json` stops with the words "no piece yet" (P2C-131 point
  3); the role `slider` draws `slider.track` where the parts hold it as a plate, else `bar.groove.track` as
  before (a PROPOSAL of the tool builder); the fade of a seated mark stays inside the plate's end. With the
  first parts each of the five draws as before.
- `compose.py`, four more places: the role `stepper` mirrors its right arrow where `icon.step_right` is the same
  picture as `icon.step_left` (the redraw holds one arrow); `"painted_as": "disabled"` on a part (asked by the layout library builder):
  the state's filter is not laid on a picture that is the dead state already, the children and the label are as
  before; `"tint_mask": "hue"` (P2C-135 (c)): the face of a painted plate is found by hue and shifted to the
  tint; the role `tab` has the check `tab word clear of its rivets`, a MISS (P2C-135 (a)). The last can turn a
  layout that passed into a MISS where a tab's word lies on a stud of the new tabs: that is the ruling.
- The load, with no `--map` line and no hand-written row:
  `python3 load_kit.py <repo>/references/kit/parts --table redraw_parts --to parts --report <file>`.
- A piece's part name, in this order: `--map`; the row of the template that names it (`"kit": "<kit id>/<piece>"`;
  a tile: `{"rim": ..., "face": ...}`), held for that piece wherever the piece is in the table being loaded; the
  rules of before (`<id>.<piece>`, `<id>`, `<id>.<last word>`); the same with a take's word `t<n>` left out; then
  the piece's own dotted name, with a row made from the kit's own row (no side named: a piece; left and right: a
  plate; four sides: a frame). `--no-new-rows`: the way before the switch (a piece with no row has no part, exit
  1). `--add-rows`: the made rows are written into the template, after the rows that stood.
- The names are the library builder's (`layout_library_builder/SWITCH-PARTS.tsv`, 10:15 AM MT) wherever a screen
  writes another id than the kit's. Two of his are not taken, a PROPOSAL of the tool builder: `well.art/chosen`
  and `/locked` are `well.art.chosen` and `well.art.locked`, not `tile.art.chosen` and `.locked`, which are the
  two-layer tile's rows.
- `plinth` is `plinth/turning_t1`, as the kit's row says ("take 1 ... stays the piece"); the star is
  `plinth.turning.t2`. Both carry `"stand"`. `icon.crown` is `icon.crown/crown_t1`.
- `button.danger` is the painted plate in the redraw load (P2C-130 (g), P2C-135 (c)), and so is its second take
  `button.danger.c.t1`: the face inside the rim is set by code to `#CC2C16`. MEASURED by the tool builder on the
  two takes (11:13 AM MT): the face is 78% and 80% of the piece; its mean is dE 16.1 and 24.5 from `#CC2C16` as
  painted, 0.00 and 0.02 as drawn; of the gold pixels (hue 22 to 65 degrees: rim and rivets, 17,651 and 79,207)
  none changes by more than 8 levels. A fault of the first cut, found by eye on the rivet at 4 times its size: a
  hue 25 degrees wide took the dark side of take 1's rivets into the face; 10 degrees does not (a PROPOSAL; the
  face's own hue lies within 1.1 degrees, and its share of the piece is flat from 4 to 15). The template key `"when_kit"` holds what a row
  takes while its `"kit"` piece is in the table being loaded (never for the first table `parts`). For a folder
  without the piece the copy's row stands, as before.
- The selected tab keeps its rivets (P2C-135 (a)): `rules.json` `stand_ins` no longer names `tab.selected`
  (`"how": "no_rivets"`, RULINGS-5 L15 (2)); the note says why. On the redraw's tab the stand-in smeared the
  rivets (seen by the layout library builder, 11:21 AM MT). `proof/rules_proof.json` keeps it.
- `button.warn` stays the copy of `button.iron` with the tint `#5D2B28` (P2C-135 (b)). The orange picture
  `button.warn/normal` loads as `button.warn.painted` and is drawn by nothing.
- `panel.crest` is `panel.crest/crest` and holds no `"emblem"` in the redraw load. `plate.row` carries
  `"band_pt": 1.44` for the library.
- A `--map` line that does not land is a stop, exit 2, with the line and the cause on stderr, and nothing is
  written (the runner's refusals 2 and 3, `kit_switch_runner/DRY-RUN.md`). A map onto a name that the template
  holds for another piece lands, and that other piece takes its own dotted name (MEASURED by hand:
  `--map plate.row/row=plate.row`, exit 0, `plate.row/normal_t3` loads as `plate.row.t3`).
- `plate.row` is `plate.row/normal_t3` (P2C-130 (a)): a frame, slices 111, 101, 111, 101 px, `"slice_pt": 11`
  (a PROPOSAL: the lead's "about 1.4 px at a 52 px row" for the rail), its own middle drawn. The first
  `plate.row/row` loads as `plate.row.row` and is drawn by nothing.
- `clear_from` of a redraw plate is MEASURED on the picture: the rows 40% to 60% of the height, and, new, the
  rivets over and under those rows (P2C-130 point 4). `button.iron` 61 and 61 px (was 20 and 22),
  `button.gold` 84 and 84 (was 30 and 30), `plate.wallet` 48 and 48 (was 19 and 19).
- `icon.skull.large` is a part of its own; `icon.boss_skull` stays the first kit's piece (P2C-130 (e)).
  `pennant.victory`, `header.bar`, `banner.red` and the ten `icon.stat.*` load under those names (the four of
  P2C-130 (f); P2C-138: `icon.stat.health`, `.area`, `.mount_speed`, `.pickup`, `.xp`, `.gold`).
- `button.tool.spent` is drawn by the tool (kind `dashed`, P2C-131 (c)); no piece.
- `toggle.track.off` is a STAND-IN made by the load from `toggle.track.on` (P2C-131 (a) 8), marked a placeholder.
- 21 names report "no piece yet" (P2C-131 point 3): `plate.boss_name`, `slot.hud`, `ribbon.card`,
  `flourish.rule`, six `icon.element.*`, nine `icon.achievement.*`, `icon.lesson.mouse`, `icon.lesson.mouse_hold`.
- A tile's two pictures: two pieces whose names differ by the words `rim` and `face` are one part. The rim's
  slices are its row's, else MEASURED on the picture. The part's bin is the worse of the two. None has landed.
- A new frame with no row of this tool is drawn at 3 px per pt (`slice_pt` = top slice / 3), a PROPOSAL: the
  scale it is painted for is UNKNOWN. The library builder names the `slice_pt` he wants.
- The measures (`kit_parts_measured.json`) are read from the block of the table being loaded. Fault found on the
  lead's dry run of 10:03 AM: redraw pieces whose row was not read were fitted by the first pieces' measures.
- `parts_json.py`: a kit list with no `parts` block is no longer a stop (KeyError before).
- Not done: the way a long run is made (`"way"`, `"grain_from"`) is still the first pieces', by part name;
  `repeat_tile_px` of `bar.xp.track` is not read. `frame.page`'s two pictures load as two plain pieces: the tool
  has no make of one frame from two pictures.
- MEASURED by the tool builder on the copy that moves in (`compose.py` e1e9ee4d, `rules.json` 4d031612, the same
  md5 at the start and the end of the run): `proof/run_proofs.py` through the slot wrapper, 11:25 to 11:41 AM:
  104 lines, 0 not as it must be, exit 0. Three of the 104 are proofs with lines of their own, in that run:
  `proof/check_switch_load.py` 31 lines, `proof/check_kit_load.py` 19, `proof/check_p2c135.py` 7, each 0 not as
  it must be. The run before it (11:03 to 11:23 AM, on a copy still being edited): 104 lines,
  2 not as it must be, exit 1. Both were faults found by the proofs: `check_kit_load.py` counted by the old
  numbers (`button.tool.spent` is a new entry of every load; the 21 names to come are not parts with no piece),
  and the stepper drew the left arrow twice (the test for a `copy_of` row never held; the right arrow is now
  mirrored by the tool).

### 12:10 PM MT, Dec 1: the dash ahead at 0.94 again (the lead's decision after my mail of 12:09 PM MT, to be written as P2C-145 (a), a PROPOSAL of Project Planner)

- The fault, found by the proof set on the live folder after the kit switch (11:51 AM to 12:07 PM: 104 lines, 1 not
  as it must be, exit 1): `proof/check_p2c47.py` line C1. The travelled dash that landed with the redraw is the
  cream one, rgb(251, 237, 181) (MEASURED by that line). Through `grayscale(1) brightness(1.23)`, the number of
  P2C-67 (c) fitted to the first, orange dash rgb(244, 177, 7), the dash ahead drew white 255. Painted: (220, 219, 221)
  (THIRD-LIST T8, MEASURED by the comparer).
- Changed: `styles.json` `states` `ahead` is `grayscale(1) brightness(0.94)`, the number of P2C-47 point 2, which was
  made for the cream. The 1.23 of P2C-67 (c) is withdrawn with the first, orange dash. With it the row of `SCHEMA.md`
  and the one line of the proof that names the number. Nothing else of the tool changed.
- MEASURED by the tool builder on the live folder, 12:11 PM and again 12:12 PM, `proof/check_p2c47.py` through the slot wrapper: 11
  lines, 0 not as it must be, exit 0; the dash ahead is rgb(222, 222, 222), within 3 of the painted.
- No other proof reads the state `ahead` (MEASURED by a search of `proof/*.py`), so the whole set was not run again:
  `out/proof/PROOFS.md` still shows the run of 12:07 PM with this one line as NO; `out/proof/P2C47.md` shows it now.
  The layouts of `layouts/land_view/` use the state; they draw the dash ahead grey from now, with no change of theirs.
- My gap: on the copy this proof read the copy's own `parts/` (the first pieces), so the copy's run could not show
  it. The rule from it is in `lead/integrate3/SWITCH-STEPS.md`.

### 1:51 PM MT, Dec 1: P2C-147 (b), (c), (h), (i): the short plate, the open plate, words that cross, the floating piece, Back's square, the light arrows, the faint icon; `pin` and `over_field` taken for form; `plaque.land` a frame; item 100

Asked by the lead (mails of 12:33 PM, 12:36 PM, 12:39 PM, 12:58 PM and 1:10 PM MT; `lead/integrate3/rulings_out/P2C-141.md`,
`P2C-147.md`, `P2C-151.md`). What a writer must do: nothing to its files for the tool to run; make the layouts again and draw
them (`make.py <module> --text-scale all` through the slot wrapper). New misses and notes may show; they are listed below.

- (b) A plate asked shorter than its two caps (`pill.dark.plain` is 381 by 72 px with caps of 44 and 165 px; at 20 pt high
  the caps ask 58.1 pt and the tags are 44 to 52 pt long). Before: each cap was laid at its own size from its end and the
  middle between stayed open. Now: the picture is scaled whole to the asked height, the left half of the asked length is
  the picture's own left end, the right half its own right end, and the two meet in the middle over a fade a quarter of
  the height wide. No end is squeezed, nothing is mirrored. Where the two halves differ at the join by more than 8 of 255
  on average the tool writes a STAND-IN note with the piece and the asked length (PROPOSAL of the tool builder: the 8;
  `PLATE_JOIN_SHOWS` in `compose.py`).
- New MISS `plate drawn whole`: any plate whose inside is left open (a column clear through its middle rows).
  MEASURED by the tool builder on the whole library made fresh at 100% (1,228 layouts, pages built with no browser,
  12:40 PM to 12:50 PM): before, 111 open plates in 71 layouts, all `pill.dark.plain` (Level up, Banish, Lessons,
  Chest, the example parts, the kit swatch); now 0, and 0 STAND-IN join notes.
- (h) Back's arrow on a darker square. Cause, MEASURED: not in the kit. `redraw/button.iconbox.box.png` is one even face
  (median 33, 32, 33) and `icon.back.png` has no ground. The square was this tool's own flat floor (`floor_fill` `#17130f`,
  5 pt in, with its inner shadow), written for the first piece, laid over a frame that is painted solid. Cure in
  `load_kit.py`: a frame whose own picture is solid inside its slices draws its own middle (`"middle": "own"`) also where
  the template gives a `floor_fill`; only a floor part keeps it out. In `parts/parts.json` two rows change:
  `button.iconbox` and `field.text` gain `"middle": "own"`. So `field.text` shows its painted face (about 40, 39, 33)
  where it showed `#0d0b09`. The computer's Back had the same square.
- (c) New MISS `words clear of other words`: two elements with words, neither inside the other, whose word boxes cross by
  more than 1 px of the picture both ways. PROPOSAL of the tool builder for the word box: sideways the letters' own ink,
  down from the top of the first line's capitals to the foot of the last line's; only what is seen counts; a text under a
  dim layer or wholly hidden by a later piece is not read.
- (c) NOTE `floating piece over the word of a control`: a floating piece drawn later than a control and lying over its
  word gives one note for that word with the control's name and the share of the word covered, the same for part or
  whole. The covered letters are left out of the contrast read; a word covered whole says `covered by "<piece>", drawn
  later` and is not a contrast miss. PROPOSAL of the tool builder: the floating parts are `rules.json` `floating_parts`
  (`tooltip`, `tooltip.pointer`, `plate.notice`, `plate.lesson`).
- (c) `python3 compose.py --fresh <layouts folder> <out folder>` draws nothing (no slot): exit 1 where a measures file is
  older than its layout, where its layout is gone, or where a layout given has no measures file at 100% among those given.
  PROPOSAL of the tool builder: older is by the files' own times.
- (i) `icon.reroll.light`: a row of `parts.template.json` (`"copy_of": "icon.reroll", "ink": "#f4ecd8"`, the colour of
  the style `label` in `styles.json`). The tool gives every pixel of the icon that colour and keeps its shape; each draw
  writes a STAND-IN note until the piece is painted. `"ink"` works on any `copy_of` row of an icon.
- (i) NOTE `faint icon`: a kit icon under 3 to 1 (`rules.json` `icon_contrast_min`) against the ground under it. PROPOSAL
  of the tool builder for the measure: the icon's opaque pixels (its own alpha fitted to its drawn box, 0.9 or more) are
  read in the final picture and in the same page drawn once more without its kit icons; the ratio is the WCAG one between
  the two median luminances. Not read: an icon under a dim layer, out of view, turned, or hidden by a later piece. It
  costs one more read of the page for a layout that draws a kit icon.
- `over_field` and `pin` (P2C-141 (e), P2C-151 (c)): taken for their form only; `SCHEMA.md` sections 1 and 2.1 and the
  row at its end, with a worked example of a corner piece, an edge middle and a span. A wrong value stops the tool. In a
  layout with `"over_field": true` a top-level element with no `pin` (not the backdrop, `"bleed": true`; not a dim
  layer) gives the NOTE `pin missing`; it becomes a stop once Part B has run. The window view that places by them is
  not in this release.
- `plaque.land` is a frame (asked by the World map writer at 1:09 PM MT, the lead's word of 1:10 PM, for P2C-96 (c)):
  slices 36 px on each side as the kit states them, `"middle": "own"`, `"slice_pt": 9`, `"band_pt": 4`, the shadow kept;
  an element's own `slice_pt` sets the band. The row has no `caps` and no `clear_from` any more.
- Item 100 (P2C-143 (s); asked by the library builder at 1:03 PM MT, agreed with the text tools builder at 1:11 PM):
  `rules.json` `"pair_last_word": "all"` pairs the last two words of every wrapped paragraph, centred or not; `true`
  is the centred paragraph only. The same test as `dk.measure.pairs_last`. MEASURED by the tool builder at 1:15 PM on a
  left-aligned paragraph of nine short words in boxes 104 and 112 pt wide: with `true` the last of three lines holds one
  word (39 px of ink), with `"all"` two (120 px); three lines both times.
- `icon.hold.light` and `icon.banish.light`, made the same way (asked by the Level up writer at 1:37 PM MT: the three
  tool icons are dark ink for gold and stand on a spent or a dim tool's dark plate). PROPOSAL of the tool builder until
  the lead rules: P2C-147 (i) names `icon.reroll.light` alone. Each draw says STAND-IN.
- `box.block` is no stand-in any more (P2C-143 (c) item 58: "`plate.stat` at block size ends the `box.block` stand-in;
  there is no stand-in after it"; asked by the library builder at 1:24 PM MT). Its row in `parts/parts.json` lost
  `"status": "placeholder"` and `"stand_in"`; its picture and its 5 pt corners stay; no STAND-IN note where it is drawn.
  Its status reads `not judged`. `proof/check_p2c47.py` line B2 now asks for no STAND-IN note.
- Proof: `proof/check_p2c147.py` (parts A to J), `out/proof/P2C147.md`, in `proof/run_proofs.py`.
- MEASURED by the tool builder on a copy of the tool with the parts file that is now live, through the slot wrapper.
  The whole proof set, 1:15 PM to 1:37 PM: 105 lines, 2 not as it must be, exit 1. The two: `check_g13b.py` asked
  `rules.json` for `"pair_last_word": true` (the proof's own line; it now asks `"all"`); `check_kg6.py --quick` could
  not compare a picture (its stored pictures were older than `styles.json`, changed at 12:10 PM by the file's time).
  Cured and run again, 1:39 PM to 1:51 PM, each exit 0: `check_kg6.py` whole, against pictures stored anew from the
  tool of before (`compose.py` md5 e1e9ee4d388dc5a38a6ea33fdddc6c91), on the proof's stand-in parts: 50 pictures, 0
  differ; `check_g13b.py` 17 lines; `check_p2c47.py` 11; `check_p2c147.py` 24; `check_switch_load.py` 31;
  `check_kit_load.py` 19. The whole set was not run a second time after the two cures.
- `parts/parts.json`: 216 ids before, 219 now (the three light icons); changed rows: `button.iconbox`, `field.text`,
  `plaque.land`, `box.block`. Written beside and moved in; its md5 changes.
- Not mine, seen in the library run: eight layouts stop in the tool before and now (`chest_summary_redraw_0_*`,
  `chest_summary_redraw_1_dim_*`: unknown state "iron").
- Not done here: the window view, the stop for a missing pin, the list of parts outside the design box, the mock
  maker's hit check in the release. They come with the next release.

### 2:18 PM MT, Dec 1: the window view (`--window`), the stop for a missing pin behind a switch, the hit check in the release (P2C-141 (c) to (f) and (l), P2C-151 (c) and (d))

Asked by the lead (mails of 12:36 PM, 12:39 PM and 12:58 PM MT; `lead/integrate3/rulings_out/P2C-141.md`, `P2C-151.md`).
What a writer must do: nothing. The normal draw and every check are as before; a layout needs no change to be drawn on a
window. The pins and `over_field` of Part B are what the view places by.

- The window view: `python3 compose.py <layouts> --window 360x800 --insets 30,0,0,0 [--hits] [--out DIR]`, through the
  slot wrapper. `--window WxH` is the real window in pt (px on the computer); `--insets` is the system's insets as top,
  bottom, left, right (none given: 0); `--window reference` is the layout's own reference window with its own insets.
  It writes `<name>_w<W>x<H>[_i<top>-<bottom>-<left>-<right>][_hits].webp` and `<name>_w..._window.json` (s, the real
  safe box, the block, where each top-level piece was laid and its real rectangle, the family (d) gives that window,
  notes, the hit rectangles). No check is run and no measures file is written: exit 0 when drawn, 2 when a layout or an
  option could not be read. One line per layout starts with `VIEW`.
- How it lays the layout (P2C-141 (c) and (e)). s by (c): the least of the four fractions on each axis, the upright
  phone's top inset counted 1 pt more, 2.00 at most on a touch family; the computer `min(W / 1920, H / 1080)`. The real
  safe box: on each side the larger of the system's inset and the family's own margin times s. The block: the design
  box times s, centred in the real safe box; every top-level element without a `pin` is part of it. The ground: every
  top-level element with `"bleed": true` or a `"dim"` whose box is the whole design window is scaled evenly to cover the
  real window, centred. A top-level element with a `pin` keeps its offset from that anchor of the design box, times s,
  from the same anchor of the real safe box; a span keeps its two side offsets times s and its box is made as long as
  that leaves, so its run lengthens and its caps keep their drawn size times s. Each piece is moved to a whole device
  pixel. The words are fitted at the design size first, as in the normal draw, and scaled with their piece.
- PROPOSALS of the tool builder in it, each for the lead to rule: (1) what the ground is (the whole design window, so
  the field stand-in and a dim layer fill the window and a small `bleed` piece does not); (2) a `bleed` piece that is
  not the whole window and has no `pin` goes with the block, and the file notes it; (3) a tiled ground is scaled to
  cover like a painting, it is not tiled further; (4) the field behind a HUD is the layout's stand-in scaled to cover,
  not the play field's equal area of `BALANCE-feel.md`; (5) the numbers live in `rules.json` `window_rule` (own margins
  and the 1 pt as P2C-141 (b) and (c) state them; the reference insets as the mock maker's script holds them, the
  iPad's 32 and 20 being its choice).
- The family (d) gives a window is written beside the picture (`family_by_d`, with s and the block's share for each
  touch family). The tool does not swap the layout: it draws the file it was given and notes where (d) names another
  family.
- `--hits` draws over the picture: each touch thing's drawn box (cyan), its hit rectangle by (f) (magenta at 48 pt or
  more on its short side, orange under 48, red under 44), the real safe box (yellow), the block (green). The things and
  the rectangles are the mock maker's own code (`proof/touch_p2c141.py`, `things` and `hits_f`, a copy of
  `reports/window_mock_maker/touch_p2c141.py`, md5 94fc6f760a51ab63962c43e5f403df2b); the tool only puts each thing
  where its top-level piece was laid and stops a side at the window's edge less the system's inset.
- The stop for a missing pin (P2C-141 (e): "stops where one is missing"; the lead's mail of 12:36 PM: a NOTE until
  Part B has run). `rules.json` `"pin_missing_stops": false` today: the NOTE `pin missing` as in release 1. Turned to
  `true` on the lead's word, a layout with `"over_field": true` and a top-level element with no `pin` (not `bleed`,
  not `dim`) stops the tool, exit 2, with the names. MEASURED by the tool builder: no live layout carried `over_field`
  or a `pin` at 2:04 PM MT.
- The hit check in the release (P2C-151 (d)): `make_release.sh` copies `proof/touch_p2c141.py` into the release, runs
  `python3 proof/touch_p2c141.py --check --compose <this folder>` (no browser), writes what it prints to
  `proof/HIT-CHECK.txt` in the release and ends with exit 1 where the check does not pass. The release folder is made
  either way.
- Limits, MEASURED or by the way it is made. A kit plate is drawn at the design size and scaled as a picture, so at s
  other than 1 it is resampled, not laid again. Children of a span keep their place from the span's left end; a child
  that should follow the right end does not. A glow or a blend of one piece does not reach into another piece (each
  top-level piece is a group of its own in the view). The browser draws a box edge that lies on a half pt at the next
  whole pt, in the normal draw and in the view alike (MEASURED on the proof's layout: a fill at x 206.5 pt starts at
  px 621 of 3 px per pt).
- A small find for the lead, cause UNKNOWN: by (c) and (e) the block on 750 by 832 pt (upright, s 1.0532) is 48.6% of
  the window where P2C-141 (d) prints 48.7%; on 852 by 883 pt (insets 56 and 32, iPad, s 0.8320) it is 73.0% of the
  window less its insets (72.96) where (d) prints 72.9%. s and the family agree with the ruling on both.
- Proof: `proof/check_window.py` (parts A to E), `out/proof/WINDOW.md`, in `proof/run_proofs.py`. MEASURED by the tool
  builder through the slot wrapper, 2:13 PM to 2:14 PM MT on a copy of the tool: 12 lines, 0 not as it must be, exit 0. The four reference windows with
  their own insets: s 1.0 and the block is the design box to the last digit (upright x 16 to 377, y 60 to 818, with the
  1 pt; y 59.5 without it); a block layout and a layout over the field drawn as ever and through `--window reference`:
  8 pairs of pictures, 0 px differ. 360 by 800 with a top inset of 30: upright phone, s 0.9160, the design box's marker
  at px x 44 to 1036, y 183 to 2266, where (c) and (e) put it. 852 by 883 with 56 and 32: iPad, s 0.8320, px x 17 to
  1687, y 315 to 1498. 750 by 832 with none: upright phone, s 1.0532 (iPad 0.732, not on offer), px x 555 to 1695, y 51
  to 2445. On each of the three the ground fills the window and a corner piece, an edge middle, a span with a right
  offset of 52, a low left piece and a centre piece lie where their anchors put them, to 1 px. `--hits` on 360 by 800:
  a thing of 30 pt at the block's corner is drawn 27.48 pt and its hit rectangle is 48 by 48 real pt inside the window
  less the inset.
- Confirmed on the live folder through the slot wrapper, 2:18 PM to 2:22 PM MT, each exit 0: `proof/check_window.py` 12
  lines, `proof/check_p2c147.py` 24 lines, `proof/check_kg6.py --quick` 4 lines (the normal draw: 0 px differ from the
  stored pictures). `sh make_release.sh` at 2:22 PM: the hit check exit 0, RESULT pass (upright phone 294 layouts,
  smallest hit side 48.0 pt at 0.916; sideways phone 286, 48.0; iPad family 288 at 0.75, 44.2, 15 under 48).
- Looked at by the tool builder, 2:15 PM MT, on live layouts with the live parts: Pause (`pause_build`, upright) on 360
  by 800 with `--hits`, the HUD (`hud_boss_deepest`) on 750 by 832 and on 852 by 883, the Store on 852 by 883 and on a
  computer window of 1280 by 800. The HUD has no pins yet, so it lies with the block in the middle of the field.
- The lists of P2C-147 (c) and P2C-141 (e), MEASURED 1:53 PM to 2:08 PM MT on the live layouts (1,243 files, 0 stopped):
  `out/proof/P2C-147_lists/LISTS.md` and four TSV files. Words crossing: 5 pairs in 4 layouts. A floating piece over a
  control's word: 10 in 10 layouts. A part outside the design box, the backdrop and the dim layers left out: 474 in 48
  layouts; the field stand-in's tiles apart, 1,761 in 252 layouts.
- Not done: the whole proof set was not run again (last whole run 1:15 PM to 1:37 PM, before the two cures of release 1);
  `out/proof/PROOFS.md` still shows the run of 12:07 PM.

### 4:44 PM MT, Dec 1: release 3: the page frame at the window's edge, the seal by its shape, the light tool icons, the list's class (P2C-161, P2C-162 (c), P2C-168 (e), P2C-170, P2C-172 (e); the lead's mails of 3:07 PM and 3:11 PM MT)

No command line changes. No layout that passed misses. `pin_missing_stops` stays `false` until the lead says (P2C-170 (g)).

- The page frame (P2C-161 (c), P2C-170 (b) (2)). New key `page_frame` (`SCHEMA.md` section 2.1), agreed with
  `/root/layout_library_builder` at 3:10 PM MT: `true` on the frame's top-level element (with `bleed`, no `pin`, the
  whole design window as its box), and on each direct child where that window stands (`top_left`, `top_right`,
  `bottom_left`, `bottom_right`, `top`, `bottom`, `left`, `right`). The library writes it by `w.page_frame()` once it
  finds the key in this file's `EL_KEYS`. The normal draw does not read it. In the window view the frame stands at the
  real window's edge: rail and corner times s, each corner at its own corner, each side's rail windows laid again from
  the corner by the first window's length, the last one cut.
- A smaller `bleed` piece in the window view (P2C-170 (b) (2)): with no `pin`, in a layout with `"over_field": true`, it
  is the field's and takes the ground's place and scale; in a layout of blocks it goes with its block and the file
  notes it. A piece with a `pin` is pinned, `bleed` or not.
- The other four proposals of release 2's block stand as the lead ruled them (P2C-170 (b)): (1) accepted; (3) accepted
  as a limit of the view alone; (4) accepted; (5) accepted, and the iPad's real insets are UNKNOWN until measured on a
  device.
- The find on the percentages in release 2's block is closed (P2C-170 (c)): it is the rounding of the window's size,
  not the families (749.71 by 832 gives 48.658%, 750 by 832 gives 48.639%; 72.925% and 72.958% likewise). "72.9% of the
  window" reads "of the window less its insets". No number of the rule changes.
- The seal (P2C-168 (e)): a seal whose piece is drawn whole in a box of at least the square its role asks, and is
  smaller one way by its own shape (`node.current`, 176 by 183 px, drawn 50 by 52 in a box of 52), is the NOTE `seal
  drawn by its shape`, not the MISS `drawn size`. A seal in a box under the square still misses.
- The light tool icons (P2C-170 (a), amending P2C-147 (i)): `icon.hold.light`, `icon.banish.light` and
  `icon.reroll.light` are the piece on the tool buttons; the tool writes no STAND-IN note for them. On the Upgrades'
  two rows `icon.reroll.light` is a STAND-IN until the rows wear the landed `icon.single.card_pair` and
  `icon.single.chest` (P2C-175 (c), the lead's mail of 3:38 PM MT: the ask for `icon.stat.reroll` and
  `icon.stat.redraw` is withdrawn; the Upgrades writer names the pieces in its module). PROPOSAL of the
  tool builder: the tool tells the two uses apart by the layout's `screen_id` (`rules.json` `ink_stand_in`, today
  `upgrades` and its two confirm panels `buy_confirm` and `refund_confirm`, which show the same rows). The three `made` texts in `parts.template.json` and `parts/parts.json` say so; nothing else in the two
  files changed.
- `bleed` (P2C-170 (d), (e), P2C-172 (e)): the mark is for ground, and for the window of a sideways row widened for its
  glow. The tool gains no marker key; the Land view's knight and base keep `bleed` (P2C-169).
- The Credits opened from Settings in a paused run (P2C-162 (c)): nothing to build. The view reads any top-level `pin`
  in any layout, and the library's HUD pieces carry theirs; the Credits' module names none.
- The five loose hand layouts (P2C-170 (f)): `pause_upright_phone.json`, `pause_sideways_phone.json`,
  `pause_ipad.json`, `pause_computer.json` and `levelup_upright_phone.json` moved from the top of `layouts/` to
  `proof/hand_layouts/`. They are proof material of this tool, written by `proof/make_layouts.py`; an `_example_`
  folder under `layouts/` is the library's and is written again by every `make.py` run. `proof/make_layouts.py`,
  `proof/run_proofs.py`, `proof/check_kg6.py` and the five keys of `proof/kg6_before.json` name the new folder (no hash
  changed); so do the examples in `compose.py`'s and `board.py`'s first lines and in `SCHEMA.md` section 9.
  `out/proof/PROOFS.md`: the three command cells that named `layouts/*.json` are mended, with a dated line at its top.
- Every release of this tool, in one table (asked by the lead at 3:43 PM MT for the row LR511). Two counts: one before
  the kit switch, one after it. A release is a state of the tool that got a number in a ruling or a mail; every line
  is STATED from the file named, and nothing was worked out afterwards. "not recorded" means no file I can read holds it.

| count | name | time, MT, Dec 1, 2026 | `compose.py` md5 | what it brought | where it is STATED |
|---|---|---|---|---|---|
| before the kit switch | release 1 | not recorded | not recorded | not recorded: no file names a release 1 of this count | |
| before the kit switch | release 2 | 3:35:41 AM | f1b671e141471f0e6fe957bedc252108 | `"break"` on a text, `hud_count_outline`, the two bars' fills | RULINGS-G2 P2C-55; this file, the block "3:36 AM MT, Dec 1" |
| before the kit switch | release 3 | 4:51 AM (moved in 4:51:50 AM) | 7e76d399541ea1c8db03d9b5015f559f | `"as_label"`, `box.block`, the dash ahead, `"icon_filter": "dim"`, `"break": "dot"` | RULINGS-G2 P2C-70 (g) and P2C-74 (f); the block "4:52 AM MT, Dec 1" |
| before the kit switch | release 4 | moved in 6:17 AM; mailed 6:51 AM | 41b06b65fcb8cd6ed367b803d99c6294 | slices given by the kit, the two-layer tile part, the dash ahead at 1.23, `"own_words"` | RULINGS-G2 P2C-108; the block "6:51 AM MT, Dec 1" |
| before the kit switch | release 5 | 11:50 AM, the head of the switch's block; the time `make_release.sh` ran: not recorded | e1e9ee4d388dc5a38a6ea33fdddc6c91 | the kit switch: `load_kit.py` takes the whole redraw table | `lead/integrate3/SWITCH-STEPS.md` step 7 (the name); the blocks "11:50 AM MT, Dec 1" and "1:51 PM MT, Dec 1" (the md5, as "the tool of before") |
| after the kit switch | release 1 | 1:51 PM | not recorded | P2C-147 (b), (c), (h), (i): the short plate, the open plate, words that cross, the floating piece, the light arrows, the faint icon; `pin` and `over_field` taken for form | the block "1:51 PM MT, Dec 1" |
| after the kit switch | release 2 | 2:18 PM | 65ad40b9c014647fb16023cd5e74392a | the window view (`--window`, `--insets`, `--hits`), `pin_missing_stops`, the hit check in the release | the block "2:18 PM MT, Dec 1"; `lead/integrate3/PART-B2-START.md` line 8 |
| after the kit switch | release 3 | 4:44 PM | b2bdcb72468d1bbb44df066b1b4af321 | the page frame at the window's edge (`page_frame`), the seal by its shape, the light tool icons, the hand layouts moved | this block |

  Beside the table. Three moves between release 4 and the kit switch carry no release number in any file I can read:
  8:20 AM (`compose.py` 5f3c9dc35aae0cedeb9c8db11d206bfe: `pill.pale`, P2C-108), 9:38 AM
  (78ab959bb52073358a0273596ff7cb2a: `"kind": "one_line"`), 10:00 AM (6b582d8fa1e18f1a19153a0e5088f2e2: `"fade"`). The
  moves before release 2 are in this file's blocks of Nov 30 and Dec 1 with their md5; none is named a release there.
  For release 1 after the switch no md5 was written at the time; the copy of `compose.py` the tool builder kept when
  release 2 moved in gives 250712e5b004dd60fadb16ad1d44bba5 (MEASURED by the tool builder at 3:46 PM MT, Dec 1, on that
  copy, not on the live file of 1:51 PM).

MEASURED by the tool builder on a scratch copy of the tool with this release's files (`compose.py` b2bdcb72468d1bbb44df066b1b4af321), through the
slot wrapper, 4:07 PM to 4:17 PM MT, Dec 1:

- `proof/check_p2c170.py` (new, in `proof/run_proofs.py`): 5 lines, 0 not as it must be, exit 0. `node.current` (176 by
  183 px) as a seal in a box of 52 by 52 pt is drawn 50 by 52 and passes with the NOTE; `node.open` (350 by 352 px)
  draws 52 by 52 with no note; `node.current` in a box of 50 by 52 pt is a MISS, exit 1. Three buttons with the three
  light icons on a layout with `"screen_id": "level_up"`: 0 STAND-IN notes; with `"screen_id": "upgrades"`: 1, on
  `icon.reroll.light`.
- `proof/check_window.py`: 16 lines (12 before), 0 not as it must be, exit 0. New: F, a piece of 40 by 40 pt marked
  `bleed`, no pin, on 750 by 832: over the field it is laid `ground` at the ground's scale 1.9084, on the picture px x
  1031 to 1259 (must be 1030.5 to 1259.5); in a layout of blocks it is laid `block` at 1.0532, and the file's note
  says so. G, the page frame on the iPad (852 by 883, insets top 56, bottom 32: s 0.8320, rail windows a side top 2,
  bottom 2, left 4, right 4; the frame's least depth 24, 24, 24, 23 px against the reference picture's 28 times s,
  23.3; 0 px inside the frame that are not the ground) and on the computer (2560 by 1080: s 1, windows 3, 3, 3, 3;
  depth 20 on every side, as on the reference picture); `--window reference` against the tool's draw: 0 px differ on
  both. H (P2C-162 (c)): a layout with no `over_field` that holds five pinned pieces and a panel of its own with no
  pin, rules with `pin_missing_stops` true, on 360 by 800: exit 0, the five laid by their pins, the panel with the
  block, 0 notes of `over_field`.
- `proof/check_kg6.py --quick`: 4 lines, 0 not as it must be, exit 0 (the hand layouts read at their new place: 12 pictures drawn
  against the pictures of the tool before, 0 differ).
- `proof/check_p2c147.py`: 24 lines, 1 not as it must be, exit 1. The one line is F, which asked for one STAND-IN note
  on `icon.reroll.light` in a layout that is no Upgrades screen: the demand of P2C-147 (i) that P2C-170 (a) took away.
  The proof's line now asks for none; the other 23 lines were as they must be.

Not done, said plainly:

- The lists of `out/proof/P2C-147_lists/` with the class column (P2C-161 (h)): the run over the live layouts began at
  4:17 PM MT and had not ended when this block was written. A block of its own follows when it has.
- The no-browser compare of every live layout's page, release 2's code against this release's, began at 3:39 PM MT
  and had not ended either. What stands in its place until then: no live layout holds `page_frame` (MEASURED 4:18 PM
  MT by a search of `layouts/`: 0 files), and the other changes write notes only or turn a MISS into a NOTE.
- `proof/check_p2c147.py` with its mended line F, and the three other proofs on the live folder: queued behind the
  list run; a block follows.
- The window view of Mount won on the iPad with the real pieces and a frame that carries `page_frame`: not looked at;
  the library builder writes the key after this release and looks.
- `out/pause_*.webp` and `out/levelup_upright_phone.*` at the top of `out/` are old pictures of the five hand layouts;
  they stay where they are.

### 5:00 PM MT, Dec 1: release 3 on the live folder, proven; the lists; the page compare

MEASURED by the compose tool builder on this folder (compose.py b2bdcb72468d1bbb44df066b1b4af321), one call through the slot's
priority lane, 4:51 PM to 5:00 PM MT:

| proof | lines | exit |
|---|---|---|
| `python3 -B proof/check_p2c147.py` | 24, 0 not as it must be | 0 |
| `python3 -B proof/check_p2c170.py` | 5, 0 not as it must be | 0 |
| `python3 -B proof/check_window.py` | 16, 0 not as it must be | 0 |
| `python3 -B proof/check_kg6.py --quick` | 4, 0 not as it must be; 0 px differ on the three build layouts | 0 |

- The lists (`out/proof/P2C-147_lists/LISTS.md`, written 4:47 PM MT): MEASURED 4:17 PM to 4:46 PM MT on the live layouts, 0 not
  read. Words crossing: 0 pairs. A floating piece over a control's word: 10 in 10 layouts (`resume_panel` 9, `settings` 1). A part
  outside the design box: 2,145 in 292 layouts: ground by its mark 2,124; light in the window of a sideways row 16
  (`codex_bestiary` 9, `world_map` 7); the page frame 5 (`mount_won` 4, `campaign_ending` 1); no fault. The field stand-in's
  tiles: 721 in 108 layouts. Lights within 7 pt, not listed: 2 (`world_map`).
- Release 2's code against release 3's, every live layout, the page and the notes, no browser (ended 4:51 PM MT): 1,239 layouts;
  1,194 the same; 44 with the same page and fewer notes (the STAND-IN notes of `icon.hold.light`, `icon.banish.light`,
  `icon.reroll.light` on `level_up`, `chest`, `banish_confirm`: P2C-170 (a)); 1 with another page, `layouts/pause/pause_build_ipad.json`,
  which its writer wrote again at 4:47 PM MT while the compare ran; the Pause's 17 layouts compared again: 17 the same.
- SEEN by the tool builder: Mount won on the iPad in a window of 852 by 883 with insets 56, 32: the page frame stands at the
  window's edge, its corners at the window's corners.
- A fault that stands, for release 4 (MEASURED by the Title writer, 4:31 PM MT): with `--window`, a `span_top` piece takes the
  window's width and its `well` child keeps a `box` of the design width, and the run ends with exit 2. The way round until then:
  leave `box` out of the `well` child.
- P2C-175 (2): `icon.reroll.light` stays in the loader. Layouts name it on `level_up` (16 layouts), `chest` (12), `banish_confirm` (8) and
  `buy_confirm` (2); none of `upgrades` or `refund_confirm` does (counted when this block was written).

### 5:30 PM MT, Dec 1: kit load 2, the 21 names of P2C-131 (a)

The lead's order: `lead/integrate3/KIT-LOAD-2.md` and its word of 4:46 PM MT (the load brings every name but the Dread bar's
new frame; `bar.boss.dread` keeps its row). No release: `compose.py` is untouched (b2bdcb72468d1bbb44df066b1b4af321), no
command line of a layout changes, `SCHEMA.md` is untouched.

What changed in this folder:

- `parts/parts.json`: 219 ids to 240. In: `icon.achievement.<id>` (9, 228 px square), `icon.element.<name>` (6, 186 px square),
  `icon.lesson.mouse` and `icon.lesson.mouse_hold` (78 by 114), `slot.hud` (a fixed piece, 220 px square), `plate.boss_name`
  (a plate, 1809 by 159, caps [75, 75], `clear_from` [74, 74]), `ribbon.card` (a plate, `"label": "dark"`, 555 by 108, caps
  [49, 51], `clear_from` [48, 50], status fault: the cutter's T4), `flourish.rule` (a whole piece, 1185 by 72). Changed:
  `panel.parchment.ornament` (`size` [72, 54] to [216, 162], the same picture file, landed larger) and `toggle.track.off` (the
  kit's painted piece in place of the stand-in the load made; the same canvas, 273 by 117). `bar.boss.dread`: the same row.
  The caps and `clear_from` are MEASURED by the loader on the pictures: the kit's rows of these pieces hold no `slices_b1`.
- `parts/to_come.json`: `{}`. No name is to come.
- `parts.template.json`: the 21 rows that held `to_come` now hold their kind and their `"kit"` piece.
- `load_kit.py`: `--hold <kit id>/<piece>` (the piece is left out of the load; the part of its name keeps the row it has), and
  `to_come.json` is written empty when no row is to come (before, the old file stayed).
- `proof/check_switch_load.py`: two lines take the new state (the off toggle is the kit's piece; no name is to come).
- `out/proof/LOAD-2.md`: the load's report.

PROPOSAL of the tool builder, accepted by the lead at 5:01 PM MT: `flourish.rule` is a whole piece until release 4 (the tool has
no kind with a fixed middle and stretching ends). A layout gives it a box of its own shape (16.46 to 1).

MEASURED by the compose tool builder before the move-in, in a scratch copy:

- The load: `load_kit.py <kit>/references/kit/parts --table redraw_parts --hold bar.boss/dread` into a scratch folder, 5:00 PM MT:
  exit 0; 169 pieces loaded (17 fault, 152 not judged), 1 held, 0 with no part, 0 with no picture.
- Against the live `parts.json` (md5 70e67a2454536569361c2390da85eca4): what the list above says, and no other row moved but for
  the load's time in `made`.
- `proof/check_switch_load.py`: 31 lines, exit 0. `proof/check_kit_load.py`: 19 lines, exit 0. Both ended 5:12 PM MT, no browser.
- Three pages through the slot's priority lane at 5:03 PM MT (computer, iPad, upright phone; a proof layout of the tool
  builder's that names all 21 parts, the ornament and an off toggle): all three drawn, no ERROR. The run's exit is 1 by MISS lines
  of the proof layout's own sizes (words under the floor, a toggle under its size), none a part's. SEEN by the tool builder on
  the computer's page: nine emblems, six marks, two mice, the HUD's slot, the name plate at three lengths with its studs whole,
  the ribbon at four lengths with its notches whole, the flourish whole, the off toggle, the ornament.
- NOTES the tool writes there, for the writers to know: `faint icon` on each of the nine emblems on a dark ground (1.37 to 2.30
  to 1 by the median of the emblem's pixels; the rule of P2C-147 (i) was made for one-ink icons, and an emblem is a painted
  medallion: PROPOSAL of the tool builder, for release 4, that the lead rules whether the note is asked of them); `run mirrored
  and repeated` on `ribbon.card` at 185 by 36 pt and longer.
- The live layouts that name the ornament or draw a toggle, the live parts against the scratch parts, the page and the notes,
  no browser: twenty of the 122 (`upgrades` 4, `buy_confirm` 2,
  `refund_confirm` 2, `settings` 8, `save_notices` 4), ended 5:10 PM MT: 16 the same; 4 differ (`settings`, `toggle_off` on the
  four shapes) in the off track's picture file alone, no note changed. The compare of all 122 had not ended at the move-in; its
  result stands in the next block.

What a writer sees: the off toggle is the painted piece from the move-in on. A layout that names one of the 21 parts is drawn
with it and no longer ends on "no piece yet"; what the library draws with them comes with its stamp and each module's own line. Not done: the Dread bar's frame with whole
round studs, the flourish's stretching lines and the `span_top` mend of the window view: release 4. The way back:
`load2_back.sh` in the tool builder's scratch folder, which puts back every file above as it stood.

### 5:34 PM MT, Dec 1: kit load 2 on the live folder, proven

MEASURED by the compose tool builder after the move-in of 5:30 PM MT (`parts/parts.json` b94f0f643c20c7ea415878ccffb73159, in
at 5:30:03 PM MT):

- The proof layout's three pages on the live parts, through the slot's priority lane, 5:30 PM MT: each picture the same as the
  scratch one, 0 px differ (1920 by 1080, 2048 by 1536, 1179 by 2556 px).
- `python3 -B proof/check_switch_load.py`: 31 lines, exit 0. `python3 -B proof/check_kit_load.py`: 19 lines, exit 0. Both on this
  folder, ended 5:34 PM MT, no browser; `out/proof/SWITCH-LOAD.md` and `out/proof/KIT-LOAD.md` are theirs.
- The page compare the block above left open ended 5:28 PM MT: the 122 live layouts that name the ornament or draw a toggle,
  the parts before against the parts of load 2, no browser: 90 the same; 32 differ (`settings` 16, `_example_parts` 16), each
  in the off track's picture file alone; no note changed. The ornament's larger picture changes no page.
- The kit clone moved from 22e6f41f to f87f4b53 between the load and the move-in; `git diff --stat` between the two shows no
  file changed under `references/kit`.
- A fault of the tool builder's on the way: it deleted the scratch folders of its own running page compare once and started
  the compare again; no result above comes from the broken run.

### 7:26 PM MT, Dec 1: release 4 and kit load 3: the Dread frame in whole units, the rule's line, the final slot, the span's well, the window's ground

The lead's order: `lead/integrate3/KIT-LOAD-3.md`, the tool builder's part, and the lead's mails of 5:01 PM to 5:53 PM MT. No
command line and no layout key changes. `SCHEMA.md` gains one row at its end (told to `/root/layout_library_builder` at 6:07 PM,
its word at 6:08 PM: no objection; told to `/root` at 6:18 PM, before the change).

| count | name | time, MT, Dec 1, 2026 | `compose.py` md5 | what it brought | where it is STATED |
|---|---|---|---|---|---|
| after the kit switch | release 4 | 7:26 PM | 49ac4d01ed32acf64c3f671e9a49bcfd | the Dread frame in whole units (`unit`), the rule's line (`middle`, `tips`), a clear well, a `well` fill in a `span_*` track under `--window`, no dark line between the ground's tiles | this block |

What changed in this folder:

- `parts/parts.json`: 240 ids to 241, loaded from the kit at commit 648b68ffcd19358588fdbe2100327dd262a33bb3 (landings 14, 15
  and 16; the scratch load took the files by `git show`, and the move-in checked the md5 of every kit picture in the clone
  against it). MEASURED against the file as it stood (b94f0f643c20c7ea415878ccffb73159): one row in, three rows changed (`bar.boss.dread`, `flourish.rule`, `card.frame.evolved`), the
  `fault` words of 12 rows (the kit's status text now names the mend of landing 16: `button.danger.c.t1`, `button.disabled`,
  `card.frame.cosmetic.3`, `.4` and `.5`, `card.frame.evolved.frame.t6`, `field.text`, `frame.page.rails.t1`, `header.bar`,
  `plate.row`, `plinth.turning.t2` and `.t3`), and nothing else. In: `slot.hud.final` (a fixed piece, 220 by 220 px, as `slot.hud` is). `bar.boss.dread`: from the old band
  (689 by 188 px, caps 102 and 102, well 22, 23, 22, 24) to the kit's frame `redraw/bar.boss.dread.png`: plate, 1875 by 152 px,
  caps 169 and 170, run 1536, `unit` 256, `stud` 115 to 140, `clear_from` 169 and 170, `well` 88, 42, 88, 42; no `way`, no
  `grain_from`. `flourish.rule`: the same picture and kind, new keys `middle` 420 to 764 and `tips` 6 and 6. The mended
  pictures (landing 15: `button.iron`, `button.small.gold`; landing 16: 42 pictures) keep their sizes and fits: their pixels alone changed. `card.frame.evolved`: `slice_pt` 11 to 52.7 and nothing else (see `load_kit.py` below). `parts/to_come.json`
  stays `{}`. The load's report: `out/proof/LOAD-3.md`.
- `parts.template.json`: three rows. `"bar.boss.dread": {"kind": "plate", "unit": 256, "kit": "bar.boss/dread"}` (no slice in the
  row: the caps are MEASURED from the picture by `parts_json.py` `measure_unit()`, which finds where the run starts and stops
  repeating by the unit; the 42 px on four sides of `KIT-LOAD-2.md` line 29 is not used, by the lead's mail of 5:53 PM MT);
  `"flourish.rule": {"kind": "piece", "middle": [420, 764], "tips": [6, 6], "kit": "flourish/rule"}`;
  `"slot.hud.final": {"kind": "piece", "fixed": true, "kit": "slot.hud/final"}`.
- `compose.py` (49ac4d01ed32acf64c3f671e9a49bcfd):
  1. `Kit.unit_run()`: a plate with `unit`. The lead's mail of 5:53 PM MT: "the two pointed end caps fixed whole (each about as
     wide as the frame is high), the rails repeating one whole stud, nothing stretched through a stud or a point". MEASURED on the
     picture: the run is six units of 256 px, the same to the pixel. A middle is laid as whole units, the asked length over the
     unit's, rounded; the studs stand evenly apart; where two pieces of rail meet they are faded into each other over at most
     16 px of the picture. MEASURED by the code on the Boss writer's four boxes (199 by 21.5 pt and 296 by 21.5 pt at 3 px a
     point, 400 by 32 pt at 2, 625 by 50.5 pt at 1): 4, 7, 6 and 6 studs a rail. At the painted size the plate differs from the
     picture in 1,252 pixels that are not opaque, by 5 of 255 at most, and in no opaque pixel. A box shorter than the two caps
     is laid as release 3 laid it (the note STAND-IN of P2C-147 (a)).
  2. `Kit.rule()` and `Kit.line_piece()`: a piece with `middle`. At its own shape (16.46 to 1) it is drawn whole, as before, so
     no layout that draws it so changes. In another box: the height sets the scale, the middle and the tips are laid whole,
     and each line is cut from the painted line, or mirrored and repeated where the box is longer (NOTE `run mirrored and
     repeated`). A box too short for the middle and tips at that height: laid whole, NOTE `rule laid whole`.
  3. `Kit.well()`: a track whose well is painted clear is read by its clear middle; the fill covers the rim's soft inner edge
     (PROPOSAL of the tool builder: twice the mask's alpha, so no ground shows between frame and fill). MEASURED on a frame of
     296 by 21.5 pt at 3 px a point, filled whole, over a ground of the key colour: 0 pixels of the ground inside the well's box.
  4. The fault named in the block of 5:00 PM (MEASURED by the Title writer, 4:31 PM MT): with `--window` a `well` child that
     keeps the design's whole `box` in a `span_*` track now takes the track's box. `proof/check_window.py` part I.
  5. The dark line at x 335 (RULINGS-G2 P2C-188 (c) (5)). Cause, MEASURED by the tool builder at 5:57 PM MT on a page of the
     field's tiles alone: two tiles of the field stand-in lie over each other by half a point (0.36 px in a window of 1366 by
     768); under a scale that is not a whole number the browser draws each tile's cut edge soft, and the black page shows
     through both. Tiles grown by one point: no line. The mend: in the window view a ground of more than one piece is drawn
     as one layer (`will-change:transform` on its box). MEASURED on the Pause writer's layout
     `layouts/restart_confirm/restart_kept_line_<shape>.json` in eight windows: only computer 1366 by 768 had the line (the
     column at x 335 read 21.8 of 255 darker than its neighbours; after the mend 0.0). Other writers' windows: UNKNOWN, no
     window picture of theirs is on this machine's `out/`. The World map's line was its own rounding, cured by its writer.
- `load_kit.py`: `well_in()` reads a clear well; `edge_lines()` and the report's section "Edge lines near the key colour"
  (P2C-186 (g)): it paints nothing. Its rule is a PROPOSAL of the tool builder: opaque pixels on the outermost row or column, tinted as the key colour
  is, 4 or more of them. MEASURED: on landing 15's pictures 26 lines on 19 of the 171 loaded pictures; on landing 16's, 11 lines
  on 9 (`out/proof/LOAD-3.md` lists them). On the 42 pictures landing 16 mended it still finds 17 lines on 16 pictures (mailed to
  the lead at 6:36 PM MT for the stand-ins list).
- `load_kit.py` `RULED_SLICE_PT`, `card.frame.evolved` 52.7 (PROPOSAL of Project Planner, mail of 7:11 PM MT, to go into P2C-193:
  "the band draws at 11 pt"). The fault, MEASURED by the lead at 6:53 PM and 7:09 PM MT: the row kept `slice_pt` 11 while its
  slice is a corner block of 273 px (`parts_json.py`: the kit list's corner number scaled to the picture, not measured), so the
  frame drew at 11 / 273 pt a px and its band as a hairline. The band is 57 px (MEASURED by the lead; by the tool builder on
  landing 16's picture: top and bottom rails 56 to 57 px, sides 55 to 56 px); 273 x 11 / 57 = 52.68. A ruled band is now also
  set where neither the kit's measures nor a given slice fitted the row, and the load's report says it (section "A frame's
  band as ruled"). MEASURED by the tool builder with `Kit.frame()` (no browser) on six boxes the layouts use, at 3, 2 and 1 px
  a point: before, the top rail drew 2.0 to 2.3 pt thick, 1 pt in from the box's edge; now 11.0 pt (10 to 11 at 1 px a
  point), 4 to 5 pt in; the corner block reaches 52.7 pt in; factor 1 in all. Who draws it: 20 layouts, `evolution` 12 and
  `fusion` 8 (no layout of `evolve_fuse_choice` or `level_up` on this machine names the part); the narrowest side of a box is
  142 pt, so none is under 2 x 52.7 = 105.4 pt and none takes the branch that scales the whole frame down. `floor_inset_pt`
  4.4 and `inner_shadow_pt` 9.9 stand. On the 20 layouts the page, the MISS lines and the stops are the same before and
  after (no browser; 7:16 PM MT); the frame's picture alone changes, and no check of this tool measures a card's content
  against the corner block: the writers were told to look at their paddings.
- `proof/kg6_layouts/_example_parts/choice_<shape>.json` (four frozen layouts): `run.card.partner_none` was struck from the
  text file (P2C-179 (f); the text tools builder's mail of 5:41 PM MT). The line "Knight's Lance line 2" is taken out, and the
  four rows of `proof/kg6_before.json` were measured again with release 3 (`_mended` in that file says how it was proven: the
  old layout with the words kept had the stored pixels; the mended picture differs only within one point of that line's box;
  release 4 draws the four to the same pixels).

Proofs, MEASURED by the tool builder on the scratch copy of the tool (the live files untouched), each render through the slot's
priority lane, Dec 1, 2026. On the final `compose.py` unless said:

| proof | what it gave | exit | when, MT |
|---|---|---|---|
| `python3 -B proof/check_window.py` | 17 lines, 0 not as it must be (part I: the span's `well` child) | 0 | ended 6:49 PM |
| `python3 -B proof/check_kg6.py` (whole) | 4 lines, 0 not as it must be; 46 pictures drawn, 0 differ from the stored pixels; 4 not compared (the four mended layouts, see the next row) | 0 | 6:49 PM to 7:12 PM |
| the four mended frozen layouts | the old layout with the words kept, drawn by release 3, has the stored pixels: 4 of 4; the mended picture differs from it only within one point of the taken line's box: 4 of 4; release 4 draws the four mended layouts to release 3's pixels: 4 of 4; the four rows written | 0 | ended by 7:23 PM |
| `python3 -B proof/check_kg6.py --quick` after the four rows were written | 4 lines, 0 not as it must be; 12 pictures, 0 differ (the quick set does not hold the four mended layouts: the row above proves those) | 0 | 7:23 PM |
| `python3 -B proof/check_p2c170.py` | 5 lines, 0 not as it must be | 0 | ended by 7:13 PM |
| `python3 -B proof/check_kit_load.py` | 19 lines, 0 not as it must be | 0 | ended 7:15 PM |
| `python3 -B proof/check_p2c147.py` | 24 lines, 0 not as it must be; on the file before two comments and one note's wording were changed, not on the final one | 0 | 6:27 PM to 6:33 PM |
| `python3 -B proof/check_switch_load.py` (no browser), on the kit of landing 16 | 31 lines, 0 not as it must be | 0 | 6:38 PM |
| the page, no browser: release 3 on the old parts against release 4 on the new, for the 28 layouts that name `bar.boss.dread` or `flourish.rule` and every twelfth of the other 1,334 (111) | the 111: page, notes and MISS lines the same. Of the 28, 20 differ: `boss_bar` 8 and `hud` 4 (the note `run mirrored and repeated` is now `run laid in whole units (release 4)`; one page differs), `credits` 8 on the two phones (the rule at another shape; no note). 0 stops on either side. The pieces cut from pictures are not compared here: the mended pictures change them | 0 | 7:11 PM |
| the same on the 20 layouts with `card.frame.evolved` | page and MISS lines the same; the note's numbers change (an edge run 2 pt down to 11 pt down) | 0 | 7:16 PM |

The whole set was not compared page by page (1,362 layouts: about 7 s each on this machine today). What stands for the rest:
by the code's difference a page drawn with no `--window` can differ only where a plate has `unit`, a piece has a `middle`
of two numbers, or a track's middle band is clear; MEASURED on the new `parts.json`: `bar.boss.dread` alone has `unit` and
alone has a clear middle (of 53 plates with two ends), `flourish.rule` alone is a piece with `middle`. The library builder's
count on the scratch parts (4,074 layouts, three Text sizes, four shapes, no render, 6:43 to 7:09 PM MT): 0 stops, 0 MISS
(STATED in its mail of 7:12 PM MT).

What stands:

- `rules.json` `pin_missing_stops` stays `false`. The rule for a faint icon is not changed.
- The hold of the slot that binds a waiter of any age is not in this folder: a keeper script was mailed to the lead as a
  PROPOSAL (the slot's file is the lead's).

### 7:35 PM MT, Dec 1: release 4 and kit load 3 on the live folder, proven

MEASURED by the tool builder on this folder after the move-in of 7:26 PM MT (the lead moved the clone to
ccb7300ff3b87616deca41db7396a1421ff0feb9 at 7:26 PM MT, STATED in the lead's mail of that minute: its kit files are those of
648b68ff). `compose.py` 49ac4d01ed32acf64c3f671e9a49bcfd, `parts/parts.json` f8e2d7fc438f54402874336df9826149 (241 ids),
`load_kit.py` a30e45ebd55f2bef72b160e3b309312a. The move-in checked, before it wrote: 206 kit pictures and 6 kit data files in
the clone have the bytes the scratch load read.

| check, one call through the slot's priority lane | what it gave | exit | ended, MT |
|---|---|---|---|
| `python3 -B proof/check_window.py` | 17 lines, 0 not as it must be | 0 | 7:28 PM |
| `python3 -B proof/check_p2c147.py` (on the final file now) | 24 lines, 0 not as it must be | 0 | 7:29 PM |
| `python3 -B proof/check_p2c170.py` | 5 lines, 0 not as it must be | 0 | 7:29 PM |
| `python3 -B proof/check_kg6.py --quick` | 4 lines, 0 not as it must be | 0 | 7:35 PM |

Not run on the live folder: `check_kg6.py` whole and `check_kit_load.py` (both exit 0 on the same files in scratch, the block
above). The library's stamp was laid at 7:28 PM MT and the hold lifted at 7:30 PM MT (STATED in the lead's mail of 7:31 PM MT).
Told by one line each at 7:27 PM MT: the Evolve and Level up writers (`card.frame.evolved`), the Boss writer (the Dread
frame), the Ending writer (`flourish.rule`). Release 4 asks no new package, font or import. Outside this folder it reads, as
before, the kit pictures of the clone that `parts/parts.json` names (206).

### 11:41 PM MT, Dec 1: release 5: a long run whose ends are not plain is walked end to end (the lit tab's two lines)

The fault (the lead's mail of 7:36 PM MT; MEASURED by the Codex writer at 7:31 PM MT, seen by the lead at the picture's own
pixels): the lit tab laid 361 pt wide on the upright phone showed the two ends of its 150 pt run as upright lines from rim to
rim. The cause, MEASURED by the tool builder on `Kit.plate('tab.selected', 361, 52, 3)`, no browser: the art of each cap
reaches into the run (the rivets' shade; the caps are 60 and 64 px of 677), and release 4 laid a long run as run, mirror, run
with the middle cut out, so each mirror join showed a run end in the middle of the plate and each cap met columns it was not
painted beside.

The cure (the tool builder's PROPOSAL, taken by the lead for round 3 in the mail of 7:42 PM MT): the run's own ends stay
beside the caps, the mirror turns lie in the plain middle. No command line, no layout key, no note's words and no box
changes; `SCHEMA.md` is not changed. `compose.py` md5 4502097299c00e9373bf95fb7da7092b; `parts/parts.json` md5 c16bba823d4435c44a3fb046298f8582 (two new rows, see below).

- `Kit.run_ends()` reads on the piece how far each cap's art reaches into the run: each column's mean colour against the
  median column of the run's middle half; an end is the columns from the cap inward up to the first four in a row within
  `RUN_END_PLAIN` = 1 of 255 of it, a quarter of the run at most.
- `Kit.walked_run()` lays the run from its first column to its last; on the way it turns back and forth inside the plain
  middle as often as the length asks. Every turn is a mirror join in the plain part. Nothing is stretched.
- It is used only in the last branch of `Kit.plate()` (the run laid longer than painted by mirror and repeat), and only
  when the run's outer column stands further than `RUN_END_SHOWS` = 2 of 255 from the middle colour. Both numbers are a
  PROPOSAL of the tool builder ("The threshold of 2 of 255 is yours to use", the lead, 7:42 PM MT). A plate laid by a unit,
  by way 3, by way 1 within twice its run, or shorter than its run is drawn as release 4 drew it.
- `DK_RUN_WALK_OLD=1` draws as release 4 did, for a proof's "before" only.

The horseshoe with its ink given by code (the lead's mail of 8:24 PM MT, Dec 1; asked by the Level up writer, whose
PROPOSAL the name is): `icon.horseshoe.ink` is in `parts/parts.json` and `parts.template.json`, made as the light forms of
P2C-170 (a) are (`copy_of` `icon.horseshoe`, `ink` `#070100`, the colour of the treatment `ink` that the style `ink_text`
wears in `styles.json`, `by_code`). It is for the mount line on a card's parchment. It gets no STAND-IN note. No other row
is changed by it: 242 ids then; with `icon.tick.dark` (below) 243 ids now, 241 before.

MEASURED by the tool builder on a scratch copy of the tool (`/tmp/compose_tool_builder/r5/dkb`: the live folder with
release 5's `compose.py`, the two parts files and `proof/`), Dec 1, 7:44 to 8:32 PM MT, before the move-in:

| Proof | What it showed | Exit |
|---|---|---|
| `proof/check_run_walk.py` (new; no browser; the live parts) | 23 of 56 plates have run ends that stand over the threshold (21 read; `plate.pointed` and `button.iron.way2` wear another part's face and are walked but not read). Walked, each cap meets the columns it was painted beside and no column of the middle stands further from the middle colour than the painted middle does: `tab.selected` at 361 by 52 pt, 3 px a pt: 4.6 of 255 walked (painted middle 4.7), 22.7 at 254.7 pt as release 4 laid it. 125 cuts that must not change are the same to the pixel as release 4's. Control: all 21 fail when laid release 4's way | 0 |
| every layout of the library built as a page, no browser (1,294 layouts, 1,016 different plate cuts), 7:58 to 8:10 PM MT | 90 cuts differ from release 4, in 234 layouts of 25 modules, of 11 parts: `tab.unselected` 172 layouts, `tab.selected` 145, `chip.unselected` 34, `plate.stat` 23, `button.iron` 21, `button.second2` 12, `pill.dark.plain` 9, `chip.selected` 8, `plate.boss_name` 4, `pill.dark.plain.h160` 4, `button.danger` 1. All other cuts are the same to the pixel. The layouts are a reading at that time: `make.py` writes them again on every run | 0 |
| a look at 13 of those layouts drawn both ways in Chromium (`out/proof/r5/look_1.webp` to `look_6.webp`, release 4 above, release 5 below) | seen by the tool builder: the lit tab's two upright lines, the dark tab's two faint marks, the fleck on `plate.boss_name` and the rim notches of the two chips are gone; no new line or notch seen. `pill.dark.plain` and `pill.dark.plain.h160` show no mark either way (their run ends stand 2.1 of 255 from the middle). `section.strip.iron` and `button.warn` have no long use in the library, so no page: their lay is on the sheets `walk13_1.webp` and `walk13_2.webp` | 0 |
| `proof/check_kg6.py` whole | 50 pictures drawn, 0 differ from `proof/kg6_before.json`, after one row of it was written again: `_example_store/buy_computer.json` (the button BUY, the stand-in `button.gold` at 801.5 by 78 pt) differs from release 4 in 55,502 px, all within 1 pt of that button's box; release 4 and release 5 with `DK_RUN_WALK_OLD=1` both give the stored pixels (the row's key `_mended_r5` says so) | 0 |
| `proof/check_window.py`, `check_p2c147.py`, `check_p2c170.py`, `check_no_stretch.py`, `check_stretch.py`, `check_rivets.py`, `check_ways.py`; with the new row once more `check_p2c147.py` and `check_p2c170.py`, and `check_kit_load.py` (19 lines), `check_switch_load.py` (31 lines) | 17, 24 and 5 lines as they must be for the first three; every one ends with 0 | 0 |
| the horseshoe: one layout drawn in Chromium, both forms beside the words on a parchment fill | `icon.horseshoe.ink`: PASS, 0 MISS, no STAND-IN note, no faint icon note; its drawn pixels have the median colour (8, 1, 1). The painted `icon.horseshoe` beside it gets the NOTE `faint icon` (1.45 to 1). Its shape is the painted one's: the alpha of the two is the same to the pixel (49 by 51 px) | 0 |
| `load_kit.py` run again with the new template into a scratch folder, no browser (the last time 11:05 PM MT, with `icon.tick.dark`) | 243 ids; every row the same as the new `parts.json` but for the folder the pictures lie in and the time in `made`: the next kit load keeps the row | 0 |

What a writer sees: a plate of the 11 parts above, laid longer than its painted run, has no cap art in its middle; its box
and its text are as before. The results, MEASURED on the 13 layouts of the look, each drawn both ways in Chromium (8:35 PM MT;
`out/proof/r5/res5.txt`): 13 PASS before and after, 335 check lines, no line's yes or no differs, no note differs; two
measured values differ (`lowest contrast against its floor` of a tab on the two Bestiary layouts: 5.55 to 1 before, 5.58 to 1
after). The other 221 layouts were not drawn both ways: that none of their lines turns is UNKNOWN until the farm draws them.
`icon.horseshoe.ink` is a new id
to use; `icon.horseshoe` draws as before.

`lay.py` (new with release 5, asked by the lead at 8:06 PM MT for the reference chat's cutter): one read-only entry point.
`python3 lay.py <part id> --w <pt> --h <pt> --k <device px per pt> --out <folder> [--seat] [--slice-pt <pt>]`. No browser,
no slot. It calls `Kit.plate()` or `Kit.frame()` as they are and writes into `--out` alone: `<stem>.lay.webp` (the raster
the tool saves for the page, lossless, before any ink, glow, shadow or floor), `<stem>.lay.json` (the source's repo path, no
path of this machine (the collator's find of 9:29 PM MT), and SHA-256, the native cuts, and in laid px every cap, run, corner, rail, fade, fold, mirror turn, repeat and join with
its axis and its px pair, half-open; the convention is one line in the file), and for a run laid the third way of G22
`<stem>.run.webp`, `<stem>.row_field.webp` (the same call with the grain left out: constant along each row) and
`<stem>.grain.npy`, with the texture's identity and the sampler's recipe. The map is written only when the piece laid a
second time from the map's numbers is the tool's raster px for px (exit 2 if not). Not available, and named so in the
file: a part of kind `piece` (Chromium scales it in the page, the tool makes no lay); a px pair for a fold or turn inside
a run that is resampled after the fold (the place is given as the tool's own number); what Chromium does to a box that
does not lie on whole device px. MEASURED by the tool builder with `proof/check_lay.py` (no browser; the result and its
times are in `out/proof/r5/lay_test.txt`): every case of K02, K03, K06, K07, K17, K20, K21, K29 and K30 with a drawn size in
`k-measure/k_measure.tsv`, 569 calls, all exit 0; 475 plates and frames (19 ids), each the same to the pixel; 94 of
kind `piece` (9 ids), no lay; no JSON holds a path of this machine. Four more calls beside release 4's `compose.py`, and one each with `--seat` (`button.gold`),
`--slice-pt`, `plate.row.row`, `card.frame.cosmetic.1` and `.2` (no case of these three is in the list): exit 0, the same
to the pixel. `make_release.sh` copies `lay.py` into the release.

The sentence-end break for every text (new with release 5; the lead's mails of 9:43, 9:58, 10:39 and 10:50 PM MT, Dec 1; the
lines in `Composer.glue_last` are the text tools builder's, 9:46 and 10:00 PM, the cap's two arguments were asked by the tool
builder at 10:25 PM). Three switches in `rules.json`, all true; `SCHEMA.md` is not changed; no command line changes.

- `"sentence_first"`: a text that names no `"break"` and whose room is known breaks as `"break": "sentence"` does: a line ends
  at a sentence's end where the text keeps its count of lines; else the breaker's lines stand. One switch for the tool and
  the lint of `dk/measure.py`.
- `"sentence_line_more"`: only an element that carries `"break": "sentence"` may take one line more at a sentence's end. The
  cap is `dk.measure.line_cap(lines, break, rules, room_h, line_h)`: the element's `lines`, and no more than the lines its
  box holds (`box` height over `size` times `line_height`). The library, the tool and the lint call that one function.
  Where `dk/measure.py` has no `line_cap`, no line more is taken.
- `"sentence_even"`: the text tools' even break inside a sentence that takes two lines after a sentence-end break.
  `compose.py` does not read it. What does not hold by construction: `dk/measure.py` reads this key from the `rules.json` of
  the tool folder (or of `$DK_COMPOSE`), not from the file `--rules` or `$DK_RULES` names; a run on other rules still gets
  the even break on a text laid as `sentence`. PROPOSAL of the tool builder for after the hold, agreed in shape by the text
  tools builder at 10:57 PM: `broken(..., even=)` given by the tool from the rules it reads.
- The word joiner U+2060 (the lead's mail of 10:22 PM as the text tools builder passed it on at 10:33 PM: `dk/strings.py`
  puts it after a dash that a no-break space follows): the check of signs does not name it (it draws nothing in any face),
  and `words equal their key` compares a layout's own copy of the words without it.
- To switch off: set the key false in `rules.json`. The frozen rules of the proofs (`proof/rules_proof.json`) have none of
  the three.

MEASURED by the tool builder on the text tools builder's frozen scratch (`dk/measure.py` 64503392d612485a23d2bbcc0597b5da,
`dk/strings.py` dbf82da97d761dd492c014a149199c05, text file ae98e1afdb040b83d230d9617e840899) unless a line says otherwise:

| Proof | MEASURED |
|---|---|
| every live layout built as a page with `sentence_first` off and on, no browser (9:52 to 10:34 PM MT, on his scratch of that hour, the old text file) | at each layout's own size: 1,377 layouts, 12,723 texts that may wrap, 242 turn in 211 layouts of 21 modules; with 125% forced: 300 texts in 259 layouts (1,368 built, 52 stopped: the Store's files were written again during the run); with 150% forced: 349 in 272 (62 stopped, the same cause). No text gains or loses a line. `out/proof/r5/turn5.tsv` |
| every live layout built as a page with `sentence_even` off and on, the other two on, no browser (10:56 to 11:10 PM MT, the frozen files, the new text file) | 1,381 layouts built, 0 stopped; 12,753 texts that may wrap; 70 texts turn, in 64 layouts of 10 modules; no text gains or loses a line. `out/proof/r5/turn5e.tsv` |
| the line more, no browser: the 167 layouts that hold the key, at 1, 1.25 and 1.5 | 654 texts with the key met. With the cap by `lines` alone (10:06 PM) 15 layouts took the line more; drawn in Chromium both ways (10:18 PM), 4 that passed turned to MISS on `text inside its box` (`lines` 5 or 6 on a box two lines tall). With the cap by the box too (10:47 PM): 3 layouts take it, all `_example_*`. `out/proof/r5/more5.tsv` |
| drawn in Chromium with the three switches off and on (11:03 PM MT): one layout of each of the 21 modules whose text turns, and the 3 that take the line more | 24 layouts, 778 check lines: no line's yes or no differs, no result differs, no note differs, no measured value differs. `out/proof/r5/res6.txt` |
| `proof/check_break.py` with the switches off and on (10:57 PM MT) | exit 0 both; 16 lines each. Its rows changed: the control of 2 expects the sentence break where `sentence_first` is on; 2b is new (the line more with the key, not without, not past `lines`); the words of rows 5 and 6 are read from `dk/strings.py`, not typed (they hold a no-break space now) |
| the word joiner: a proof page drawn by this `compose.py` and by release 4's (11:03 PM MT) | this one: no note on a sign, the same width and lines with and without U+2060; release 4's names it `sign drawn in the fallback face`. `out/proof/r5/joiner.log`. No key of the text file gives a joiner without fills (691 keys filled, 0 hold it), so `words equal their key` with it is not drawn |

`icon.tick.dark` (new row of `parts/parts.json`, 243 ids; the lead's ruling of 10:02 PM MT as the Codex writer quotes it;
asked by the Codex writer at 10:10 PM, whose PROPOSAL the name and the ink `#0c0906` are): `icon.tick` with its ink given
by code, its shape kept. MEASURED on a proof page with a gold fill (11:03 PM MT; `out/proof/r5/tick.log`, `tick_look.webp`):
PASS, no STAND-IN note; its drawn pixels have the median 14, 10, 4.

`screens/_example_pause.py` (the tool builder's example): the fills of `run.card.partner_evolves_one` and `_two` take the
text file's new names (`base_weapon`, `base_weapon_a`, `base_weapon_b`). With the new text file the layouts written before
stop on `words by key`; MEASURED 11:00 PM MT with `make.py _example_pause --text-scale all --no-render` in a scratch root:
lint PASS at the three text sizes. The layouts are made again right after the move-in.

The 12 frozen layouts of `proof/kg6_layouts/` that fill those two keys (`_example_parts/choice_*`, `_example_pause/build_*` and
`restart_*`) take the new fill names too, and their 12 rows of `proof/kg6_before.json` carry the new `layout_sha256`; no stored
`pixels_sha256` is changed. MEASURED: `proof/check_kg6.py` whole on the new text file, 11:12 PM MT, before the mend: exit 1, 50
pictures drawn, 12 differ (those 12; built as pages with the old and the new text file, no browser, the only lines that differ
are the words `Evolves {base_weapon}` and `Evolves {base_weapon_a} or {base_weapon_b}` drawn unfilled); after the mend, 11:17 PM
MT: exit 0, 50 pictures drawn, 0 differ from the stored pixels.

Not done: the walk does not cure a run that is laid by a `unit` or by way 3; none of those showed a mark on the sheets.

### 11:58 PM MT, Dec 1: release 5 proven on the live folder

MEASURED by the tool builder on this folder after the hold's three moves (STATED by their mails: text tools in 11:40 PM, release 5 in
11:41 PM, stamp 23 in 11:42 PM MT), in one priority slot call, 11:43 to 11:56 PM MT: `proof/check_window.py` exit 0 (17 lines),
`proof/check_p2c147.py` 0 (24), `proof/check_p2c170.py` 0 (5), `proof/check_break.py` 0 (16), `proof/check_run_walk.py` 0 (36),
`proof/check_kg6.py --quick` 0, `proof/check_lay.py --quick` 0 (84 calls, 57 the same to the pixel, 27 of kind piece).
What does not hold: `make.py _example_pause --text-scale all` exit 1. The lint passes at the three text sizes and 21 of 24 pictures
pass (`restart_computer` at 150% with them); `build_sideways_phone` is MISS at each size on the same five lines, the contrast of the
HUD's `health`, `clock`, `gold` and `kills`. Release 4's tool (`compose.py` 49ac4d01ed32acf64c3f671e9a49bcfd with its rules and
parts) drawn on the same layout file at 11:57 PM MT gives the same five lines, so the miss is not release 5's. UNKNOWN: since when
the layout carries it; the copy of that layout frozen in `proof/kg6_layouts/` before 1:42 PM MT does not show those lines.
The way back: `sh /tmp/compose_tool_builder/r5/r5_back.sh`.

### 12:06 AM MT, Dec 2: the example `screens/_example_pause.py` mended; it passes

The miss of 11:48 PM MT was the example's own (STATED by the library builder, 12:00 AM MT: the HUD's readouts are laid at full
strength after the dim layer, and on the sideways phone the panel's top lay over their letters). The example now gives the HUD
`run_panel='level_up'` on the sideways phone, as `screens/pause.py` does, so nothing of the HUD is drawn there. MEASURED by the
tool builder, one priority slot call, ended 12:05 AM MT: `make.py _example_pause --text-scale all` exit 0, lint PASS, 24 of 24
pictures PASS. `screens/_example_pause.py` md5 b32f3381851d92b373ac2f16fbb08ea5.

### Release 6, written in scratch at 1:24 AM MT, Dec 2 (not live when written; the time it went live is in the block after this one)

The scope is a PROPOSAL of Project Planner (its mails of 11:07 PM MT, Dec 1, and 12:51 AM and 12:54 AM MT, Dec 2): four new
pictures of the kit and the ways to lay them, the lays for the reference chat's cutter, and one element key. The four rows are
draft takes, not judged. No command line of `compose.py` changes. No layout key that stood changes.

What changed, file by file:

- `compose.py`. A part of kind `stretch` (`bar.boss.dread.floor`): `Kit.whole()` resamples the whole picture once to the
  element's box; nothing is cut, mirrored or tiled; with `"amount"` the page clips the right share away. A frame whose row
  says `"rails": "stretch"` (`panel.gold`): the corners whole at `slice_pt`, each rail its whole painted run resampled once
  between them. A piece whose row says `"lay": "tool"` (`slot.hud.final`): the tool resamples the picture whole to the size
  it is drawn at, so the page carries the tool's own raster. Two element keys are let through and draw nothing:
  `"longest_key"` (ruled by Project Planner at 12:54 AM MT) and `"at_edge"`, `"picture"` or `"whole"` (asked by the layout
  library builder at 1:03 AM MT; the name is its PROPOSAL). The even break's switch `sentence_even` is handed to
  `dk/measure.py` `broken` from the rules file the run is given (the PROPOSAL in release 5's block; asked for by the text
  tools builder at 1:09 AM MT), no longer left to its own read of the tool folder's `rules.json`.
- `lay.py`. Serves the kinds `stretch` and a piece with `"lay": "tool"`, and a frame's stretched rails. New: `--layout`
  alone lays every lay of one layout and writes `<layout name>.run.json`; `--element`, `--run`, `--text-scale`, `--styles`;
  each record names its pixel format and, in a run, the run: an id, the layout and the recipe. The file's head says how.
- `parts.template.json`. `panel.gold`: `slice_pt` 38, `corner_of_width` 0.1099, `"rails": "stretch"`. `slot.hud.final`:
  `"lay": "tool"`. New rows `bar.boss.dread.floor` (kind `stretch`) and `cap.trigger.wide` (a plate).
- `load_kit.py`, `parts_json.py`. A row of kind `stretch` stays a stretch whatever sides the kit names; `rails` and `lay`
  are kept through the fit; `panel.gold`'s corner block is ruled at 38 pt.
- `rules.json`. The note of `sentence_even` alone; no value changes.
- `SCHEMA.md`. Four rows at the end of section 10 (the three sentence switches of release 5, which were owed; the parts keys;
  `longest_key`; `at_edge`) and the `break` row of section 2.2.

MEASURED by the tool builder, in scratch (`compose.py` md5 f2875d6daa8ee691ccc4aa634e2572b5, `lay.py` md5
f36acc62c51cf693c5dbe32d67efd3aa). These runs are superseded by the block "The case of a lay" below (1:49 AM MT): between
1:13:57 and 1:36:04 AM the live `dk/measure.py` and `dk/strings.py` were not the frozen pair, and the scratch read them:

| Proof | MEASURED |
|---|---|
| `proof/check_r6.py`, no browser, on stand-in parts (1:23 AM MT) | exit 0; 8 lines, 0 not as it must be; `out/proof/R6.md` |
| release 5's proofs, the scratch tool with the live parts, one priority slot call (1:16 to 1:21 AM MT) | `check_window` exit 0 (17 lines), `check_p2c147` 0 (24), `check_p2c170` 0 (5), `check_break` 0 (16), `check_run_walk` 0 (36; walked plates 23 of 56), `check_kg6 --quick` 0 (4), `check_lay --quick` 0, RESULT PASS |
| release 5's `lay.py` beside this one, live parts, 84 cases, no browser (ended 1:09 AM MT, on `compose.py` md5 f0c552ada290e6738cc301b328812be4, the one before the `sentence_even` line) | each exit 0 and 0; the lay files byte for byte the same; the records the same but for `pixel_format`, `run` and `tool` |
| the ten single lays of the scratch laid again (1:23 AM MT) | 10 lays, 0 with another RGBA SHA-256, 0 with another file SHA-256 |
| a mock kit of the four pictures loaded by `load_kit.py` (12:54 AM MT) | exit 0; 245 ids; no row but the four differs from the live rows; `cap.trigger.wide` gains `"clear_from": [34, 33]` |

What does not hold, and what is not done:

- The kit ids of the four pieces are UNKNOWN. The mock used `panel.gold/panel`, `slot.hud/final`, `bar.boss/dread_floor`
  and `cap.trigger/wide`; other names need `--map` or the template's `kit` key.
- `cap.trigger.wide`: Project Planner's ends are 232 px. This tool's own measure of the picture's caps is 166 and 166 px.
  Where the kit's row names no sides the load needs `--caps cap.trigger.wide=232,232`.
- The template's row of `panel.gold` says `slice_pt` 38 and stretched rails. It is right only with the new picture.
- `dk/widgets.py` `cap()` and `screens/boss_bar.py` are not the tool builder's: the library builder names
  `cap.trigger.wide` for LT and RT (its mail of 1:03 AM MT), the Boss bar's writer lays the floor.
- A run id is worked out from the SHA-256 of `compose.py`, `lay.py`, `parts.json` and the rules file: a change of a comment
  in one of them gives another id for the same raster.
- No check sees content over a rivet of `panel.gold`: by Project Planner's mail of 12:51 AM MT that is a layout's fault.

### The case of a lay (written in scratch at 1:49 AM MT, Dec 2)

Asked by the cutter (KBA-REDRAW-57), told by Project Planner at 1:07 AM MT; his points 1 and 3. No raster changes.

- `lay.py`. Each `.lay.json` gains `made_from` (what the lay was made from), `support` (MEASURED on the lay's own alpha: the
  px and the spans of columns and rows that are opaque, translucent and clear, for the lay and for each segment, with each
  segment's scale) and, where a layout is read, `cases`: each draw of the part at that size, with module, layout, element,
  states, Text size, the box in pt on the screen, px per pt, the origin and the far edge in device px before and after
  rounding (worked out, a half up; not read from a picture), what a window or an amount cuts away, and the opacity.
  New arguments of the first form: `--layout` now builds that layout's page (no browser) to find the cases; `--text-scale`,
  `--layout-as <repo path>`, `--layout-is "<words>"`, `--k-record <folder>` (the first K record: its first line with that
  box, or that there is none) and `--k-as <id>`. A call without them writes what it wrote before, plus `made_from` and
  `support`.
- `proof/check_r6.py` line 5c says which `dk/measure.py` it ran on and passes with one whose `broken` has no `even`
  (both pages the same) and with one that takes it (3 forced line ends against 1).

The scratch folders held `dk` as a link to the live `dk/` folder: an open door onto the live files. From 1:13:57 to 1:36:04
AM MT the live `dk/measure.py` and `dk/strings.py` were the text tools builder's scratch pair of 1:09 AM. STATED by Project
Planner at 1:52 AM MT: the layout library builder wrote them at 1:13:57 AM (a copy onto two links in a test folder), and
Project Planner put the frozen pair back at 1:36:04 AM. The tool builder's links were a second open door of the same kind.
They are gone: the scratch holds its own copies of `dk/`.

MEASURED by the tool builder (`compose.py` md5 f2875d6daa8ee691ccc4aa634e2572b5, `lay.py` md5
b0bf27e425fc0aad9a032b437ec19665, `dk/measure.py` md5 64503392d612485a23d2bbcc0597b5da, the frozen one):

| Proof | MEASURED |
|---|---|
| release 5's proofs, the scratch tool with the live parts, one priority slot call (1:43 to 1:48 AM MT) | `check_window` exit 0 (17 lines), `check_p2c147` 0 (24), `check_p2c170` 0 (5), `check_break` 0 (16), `check_run_walk` 0 (36; walked plates 23 of 56), `check_kg6 --quick` 0 (4), `check_lay --quick` 0, RESULT PASS |
| `proof/check_r6.py`, no browser, on stand-in parts (1:49 AM MT) | exit 0; 8 lines, 0 not as it must be. With the text tools builder's scratch pair (md5 f9b3695798f3b8ca998c0b827b85be5f) laid over the scratch copy alone (1:40 AM MT): exit 0, 8 lines, line 5c 3 forced line ends against 1 |
| release 5's `lay.py` beside this one, live parts, 84 cases, no browser (ended 1:42 AM MT) | each exit 0 and 0; the lay files byte for byte the same; the records the same but for `pixel_format`, `run`, `tool`, `support`, `made_from`, `cases` |
| the ten single lays laid again by this `lay.py` (1:40 AM MT) | 10 lays, 0 with another RGBA SHA-256, 0 with another file SHA-256 |
| the ten records made again with their cases (`lays2.py`, 1:39 AM MT) | 10 records; each raster the same file and RGBA bytes; every key of the old record but `tool` and `run` holds the same value; each has one case or two |

Not done: the cutter's point 2 (more lays) and point 4 (every term of a run laid the third way). They wait until release 6
is live (Project Planner, 1:29 AM MT).


### Release 6: a control is drawn at the size of its box wherever its box starts (written in scratch at 2:13 AM MT, Dec 2)

A fault of the tool, shown by round 3 (STATED by Project Planner, 1:52 AM MT; MEASURED by the tool builder on two of the
pictures at 1:57 AM MT). Ruled by Project Planner for release 6: a control is drawn at the size of its box wherever its box
starts. No layout changes.

What was MEASURED, on the metal renders of the scratch tool before the cure:

- The browser draws a picture from a whole point to a whole point of the page (a CSS px), a half up, at 2 and 3 px per pt
  too. `CREDITS` on the sideways phone at 150% (3 px per pt) is laid at 286.5 pt, 859.5 px: its plate stands in the render
  from row 861 (287 pt), not from 860 (the plate made again by the tool and laid over the render at rows 859 to 862: the
  render equals it at 861 alone).
- The edge of a window that is cut one way (`"clip": "y"` or `"x"`, a CSS clip-path) is not moved to a whole point: the
  window of that picture ends at 338.5 pt, and row 1015 of the render is the plate's row 154 mixed half with the ground.
  So the plate, drawn half a point low, lost a row and a half under the window's foot and was read 51.33 pt high in a box
  of 52 (its top row is clear, so on a whole point it reads 51.67, inside the one px that is let through).
- The toggle's track is a fixed piece of 273 by 117 px: in a box of 79 by 34 it is 33.86 pt high. In a box on a half point
  it was drawn from 279 to 312, 33 pt. The cure of Nov 30 for the seals (`gain_pt`) left the track out.

The cure, two rules in `compose.py`, for a control's own picture only:

1. `gain_pt` now holds for the toggle's track too: the track is laid from the whole point where the browser then draws it
   a point larger.
2. `seen_pt`, new: a plate, frame, tile or stretched picture of a control whose box lies whole inside its window by its
   own numbers, and that the browser would draw past that window's edge, is laid from the whole point on the other side
   where that one is inside the window. It looks only at a window cut one way. A box the window cuts by its own numbers, a
   size that is not a whole number of pt, a part with `amount`, and a turned element stay as they were.

Nothing else is drawn another way. The words, the touch rectangles and the layout boxes stay where they were.

What a writer sees: the MISS lines `drawn size ... toggle: 79.00 x 33.00` (iPad, 125%) and `... 324.00 x 51.33` (sideways
phone, 150%) are gone. A toggle that now passes gets the NOTE `control not at the standard size` the tool always gave a
passing control wider than the standard.

MEASURED by the tool builder (`compose.py` md5 37b3f33ca06d3771f7cd50ff10cfd200, live parts, the frozen `dk/` pair):

| Proof | MEASURED |
|---|---|
| the 18 pictures of the fault and one more the count names, round 3's layouts unchanged, one priority slot call (ended 2:08 AM MT) | exit 0; 19 of 19 PASS, 0 MISS |
| two of them against the scratch tool before the cure (`compose.py` md5 f2875d6daa8ee691ccc4aa634e2572b5, rendered 1:57 AM MT; `cannot_save_banner_ipad_t125`, `save_from_pause_reason_delete_sideways_phone_t150`) | drawn: two toggles 79 by 33 to 79 by 34; `DELETE SAVE` 51.67 to 52, `CREDITS` 51.33 to 51.67. Touch rectangles the same. Outside the moved controls (3 pt around) no px differs by more than 13 of 255. The lines differ by the MISS lines gone and, for the toggles, the NOTE above; in the measures the contrast of the label `CREDITS` reads 11.87 where it read 11.85 (its plate lies half a point higher under it), no other text changes |
| a count over round 3's 3,841 layouts, no browser (`ctl_count.py`, ended 2:11 AM MT): every page built by this tool, the moves read from it; sizes worked out by the rule above, not read from pictures | 3,841 built, 51,350 controls, 44 pictures moved in 19 layouts. 36 toggle tracks (iPad, 125%): 27 gain 2 px of height, 9 lie outside their window and gain nothing in view. 8 plates (sideways phone, 150%): each gains 1.5 px of height in view. No other size changes |
| the ten single lays laid again (`lay_guard.py`, 2:11 AM MT) | 10 lays, 0 with another RGBA SHA-256 |
| `proof/check_r6.py` (2:12 AM MT) | exit 0; 8 lines, 0 not as it must be |

What reaches past its control or its window after the cure (worked out by `ctl_count.py`; the list is `ctl_moved.tsv`):

- Each of the 36 tracks reaches half a point below its control's box (drawn from 279 to 313 in a box of 278.5 to 312.5).
  Before, it reached nowhere past and was a point short.
- Each of the 8 plates reaches half a point above its control's box. Before, the browser drew it half a point below.
- Three tracks (`Guide arrows toggle` in `settings/focus_group_tab_ipad_t125`, `settings/focus_rail_and_row_ipad_t125`
  and `save_notices/cannot_save_banner_ipad_t125`) lie under the foot of their window by their box's own numbers and now
  lie half a point more under it. No picture that its window did not cut reaches past its window.

Not done, and UNKNOWN in a picture: a control that the foot of such a window cuts in part is read with the window's edge
taken at a whole point (`cut_off`), so where that edge stands on a half point the reading is half a point short. Worked
out, not read from a picture: 141 controls of round 3's layouts are cut so, and the tool builder has not looked up their
lines one by one; Project Planner's list of round 3's faults (1:52 AM MT) names no such line. How the
browser draws the edge of a window cut on all four sides (`"clip": true`) on a part of a point is not MEASURED either.

A fault of the tool builder's in the lay records, found by this work: `lay.py` wrote the edges a lay is drawn at
(`cases[].origin_px.after_rounding`, `.far_edge_px.after_rounding`, `.size_px.between_the_rounded_edges`) rounded to whole
device px. The browser rounds to whole points (above). The records said the numbers were worked out, not read; they are
wrong at 2 and 3 px per pt where the box is not on whole points. `lay.py` in scratch rounds to whole points since 2:10 AM
MT; no raster changes.

## Release 6: the rows and small things ruled at 3:05 AM MT, Dec 2 (written in scratch at 3:09 AM MT, Dec 2)

PROPOSALS of Project Planner (his mail of 3:05 AM MT, Dec 2, 2026), done by `rows2.py` after `hand_rows.py`:

- `plaque.land`: the picture is the one of main at 4dae2c7e (`references/kit/parts/redraw/plaque.land.plaque.png`, 1927 by 681, file
  SHA-256 41c361a3127f6fc35588d858ed9925bc1a2848862b090889fb946b779f7bbe43, RGBA SHA-256
  304b2183f997a56849025972b7f631aa7bdf83e8ac5d50860e6da7f804d8ea8a). At the load `rows2.py` writes it as a plain file to the path the row names in the
  repo copy of this machine (his word of 3:12 AM MT; nothing is checked out there); the row keeps its `"file"`. In the scratch proofs the picture lay
  in the scratch parts folder instead (`--plaque-at parts`), which is why `proof/check_lay.py` named a path of this machine on its three cases there.
  MEASURED by the tool builder: the picture it replaces has RGBA SHA-256 6cbdedafd7d6f89699b72ad30babdcc52294ebb92213dfb3cd6880984d3b570a; 93 px
  differ, all in row 0, which is clear now.
- `button.tool.spent`: `"face"` #211F1B and `"face_alpha"` 1 (before #282622 and 0.75): the plate lets nothing through (his ruling 1 on the
  chest, 2:57 AM MT). A picture that holds the spent plate changes there.
- `bar.fill.steel`: a new ramp, so a steel fill with `"well": true` is cut to the well of its track as the other fills are. Colours: PROPOSAL, the
  two the Boss writer draws by code today (`screens/boss_bar.py`, #aeb6bd over #6f7880), no gloss. The kit holds no steel fill piece to bind.
- `bar.boss.dread.floor` and `cap.trigger.wide`: `"made"` names them stand-ins.
- `proof/check_lay.py`: `--tsv` is `k-measure/k_measure.tsv` by default (the default before named a folder that is not there).
- `proof/check_break.py`, line 1's control (found by the tool builder on Dec 2 beside the text tools' round 4 pair, where it read NO): a text that names no
  `"break"` breaks as `"sentence"` does (`sentence_first`), and round 4's `broken` lays one sentence on even lines too, so the Found line with `Censer`
  in 265 pt is drawn 215.7 and 188.3 pt wide, not 244.0 and 160.3. The control asked the plain wrap's lines; it asks the breaker's own now. Beside
  release 5's pair the two are the same. This is the pair's change, not the tool's: `compose.py` hands the words to `broken` as before.
- The word joiner (found by the tool builder at 3:36 AM MT, Dec 2, on the text tools builder's note of 3:34 AM): round 4's `broken` may give words with a
  word joiner (U+2060) after a hyphen inside a name of the catalogue. The tool compares the words it gets back with the words it gave, and the
  joiner made them read as other words: the text was then drawn unbroken while the lint counted the breaker's lines. The joiner is left out of that
  comparison now, on both sides; the words go to the browser as `broken` gives them. MEASURED with `joiner_proof.py` (no browser, beside `dk/measure.py`
  934a860806393c29b8ac3b006636653d): `Defeat the Twin Forge-Wardens before the gate closes on the keep.` in 220 pt, small_bold 16: before, no forced
  line end in the page; after, two, and the joiner stands in the words. Beside release 5's pair nothing changes.
  A count over round 3's 3,841 layouts (`joiner_count.py`, no browser, the same pair): 23 pages differ before and after (land_view 22, boss_bar 1);
  those 23 drawn after the mend, one priority slot call ended 3:53 AM MT: exit 0, 23 PASS, 0 MISS. What they measured before the mend is UNKNOWN (not drawn).

Not done: the lint does not ask the rivets' reach for a tab's room. `tab_label_room_pt` is one number times the shape's scale (16; computer 22.4);
the reach the library builder names is 17.67 pt on the phones, 21.83 on the iPad and 26 px on the computer (STATED: his mail of 2:18 AM MT, Dec 2),
which no one number gives. It would take a number for each shape.

Proofs of release 6 in scratch, on real copies (the tree `dkd/` of `mk_dkd.sh`: only `art` and `k-measure` are links), MEASURED by the compose tool
builder, written 3:54 AM MT, Dec 2 (clock read). Beside `dk/measure.py` 934a860806393c29b8ac3b006636653d, `dk/strings.py` dc9c1034570dea68cb40622561c07cd8
(round 4's pair, STATED by the text tools builder, 3:34 AM MT) and `dk/widgets.py` 3859952664fc2ca7787db2b6ec6ef0ff (stamp 24's scratch, STATED by the
layout library builder, 2:18 AM MT); `compose.py` 81d9ebdc95243f123d00176288e94449, `lay.py` cd95ce620a126574a1780d1ecc5bc826, scratch parts f1ad6a3845725ec0cebce1603b1cbf5f.

| proof | result |
|---|---|
| seven proofs, one priority slot call (3:36 to 3:46 AM MT) | `check_window`, `check_p2c147`, `check_p2c170`, `check_break`, `check_run_walk`, `check_kg6 --quick` each exit 0; `check_lay --quick` exit 1: 3 of 84 calls not as they should be, all `plaque.land`, each "a path of this machine, or no repo path" (the scratch row keeps the new picture under `/tmp`; the rasters are the same to the pixel). To be run again live, with the picture at the repo path |
| the 19 layouts of the control size cure, drawn | exit 0, 19 PASS, 0 MISS |
| 13 layouts drawn both ways (live release 5, this tree) | exit 0; 335 check lines, 0 `ok` differ, 0 `measured` differ, 0 results differ, 1 note differs |
| steel fill, spent plate, the Dread bar as round 3 has it, drawn | exit 0, 3 PASS, 0 MISS |
| the layout lint over round 3's 3,841 layouts, no browser | this tree: exit 0, 0 MISS, 0 LOOK at each size; live: exit 0, 0 MISS, LOOK 92, 93, 93; 86,575 texts both ways, no layout with another count of texts or of misses (`lint_cmp.py`) |
| `proof/check_r6.py`, no browser | exit 0, 8 lines, 0 not as it must be |
| the ten single lays (`lay_guard.py`) and release 5's `lay.py` beside this one (`cmp_lay.py`), no browser | 10 lays, 0 with another RGBA SHA-256; 84 cases, 84 the same |
| the count (`r6_count.py`, no browser) | 376 of 3,841 layouts hold a thing whose picture changes; what a measure then reads is not counted (that takes a browser) |


Release 6 is live: loaded at 4:49 AM MT, Dec 2, 2026, on the word of Project Planner of 4:48 AM MT (`load_r6.sh`, exit 0; written 4:56 AM MT, clock read).
MEASURED by the compose tool builder on the live tree, beside `dk/measure.py` 934a860806393c29b8ac3b006636653d, `dk/strings.py` dc9c1034570dea68cb40622561c07cd8
and `dk/widgets.py` 92213d8061c6501ae21d49c24aeb9a4c (stamp 24 as it went live; the scratch proofs above stood beside 38599526): `compose.py`
81d9ebdc95243f123d00176288e94449, `lay.py` cd95ce620a126574a1780d1ecc5bc826, `rules.json` f63baa0174641fa36d22ab18be06c710, `parts/parts.json`
8ada74b6805562dc0dee50dc68a34da3 (246 ids). One priority slot call, 4:50 to 4:56 AM MT: `check_window`, `check_p2c147`, `check_p2c170`, `check_break`,
`check_run_walk`, `check_kg6 --quick` and `check_lay --quick` each exit 0 (`check_lay`: 84 calls, 0 not as they should be); the 19 layouts of the
control size cure 19 PASS, 0 MISS; steel fill, spent plate and the Dread bar 3 PASS, 0 MISS. No browser: `proof/check_r6.py` exit 0, 8 lines; the ten
single lays 0 with another RGBA SHA-256. The files before the load: the tool builder's scratch `r6/back_live/`; the parts before: `parts/parts.json.before_r6`.


### Release 6a: a run laid the third way, every term in the record (written in scratch at 6:03 AM MT, Dec 2, 2026; a PROPOSAL of Project Planner of 5:53 AM MT)

One file changes: `lay.py` (cd95ce620a126574a1780d1ecc5bc826 to 9af7567b502671e82ca07fb3445b0358). `compose.py`, `rules.json`, the parts and `SCHEMA.md` are not touched: no page, no
picture and no result of a layout changes, and no command line. `lay.py` writes records only. It is the cutter's point 4 (KBA-REDRAW-57): he builds a run laid the third way again from the
painted run's row medians and the grain-only control, and asked for every term.

What a record (`.lay.json`) of a part with `"way": 3` holds more, under `map.segments[]`, the segment with `"generated": true`, in `recipe`:

| key | what it gives |
|---|---|
| `medians_taken_over` | the source box the row medians are taken over, its columns and rows, which px count |
| `row_field_scale` | source rows, laid rows, laid px a source px, the call |
| `alpha_terms` | the five alpha terms in one list |
| `arithmetic_in_order` | the ten steps in the order the code does them |
| `texture.tile_the_tool_reads.how`, `.is_a_jpeg` | how the tile the grain is read from is made |

The grain is read from a JPEG. STATED, `compose.py` lines 740 to 747 (`Kit.floor_tile`): the donor is read as RGB, laid with its three mirror pictures in one picture, saved as a JPEG of
quality 93 and read back; the grain is the grey of that JPEG, not of the donor's own px. Release 6's record gave the SHA-256 of the JPEG as read back and did not say it was one. The record says
so now. Another JPEG library may give other px (UNKNOWN: not tried on another machine), so the term to build with is the grain-only control, the file `<stem>.grain.npy` (`files.grain`), and the
record names it so.

No other record changes: a record of a part that is not laid the third way is the same as release 6's but for the tool's own hash of `lay.py` (`tool`, and a run's id, which is made from it).

MEASURED by the compose tool builder before the load, 5:56 to 6:02 AM MT, Dec 2, 2026, no browser, on a tree of copies of the live tool of that minute with `lay.py` alone changed
(464 files, 1 not as live), beside `compose.py` 81d9ebdc95243f123d00176288e94449, `rules.json` f63baa0174641fa36d22ab18be06c710, `parts/parts.json` 8ada74b6805562dc0dee50dc68a34da3
(scripts of the tool builder's scratch `r6a/`, the whole of it in `r6a/pre_r6a.log`):

| proof | result |
|---|---|
| the ten single lays laid again (`lay_guard.py`) | 10 lays, 0 with another RGBA SHA-256 |
| the 84 calls of `proof/check_lay.py --quick`, release 6's `lay.py` beside this one (`cmp_lay.py`): every file but the record byte for byte, the record as JSON less the keys above | 84 cases, 84 the same |
| the same with the keys above compared too | 78 the same; 6 differ, all in the record alone, all of `bar.escape.track` and `bar.groove.track` (laid the third way) |
| `proof/check_lay.py --quick` on the tree | 84 calls, 0 not as they should be |
| the eight records of the scratch `r6/lays4/` made again (`remake_lays4.py`, `cmp_lays4.py`) | 26 files: 22 the same byte for byte, 4 records the same as JSON less `path_from_the_tool_folder` |
| a run built from the record alone, nothing of `compose.py` or `lay.py` called (`replay_way3.py` of `lays4/`), on the two third-way records made again | RESULT PASS: 0 px differ |

Not done: no page was drawn for this release (nothing that draws a page changed). The head of `lay.py` does not list the added keys: a changed line would give `lay.py` another SHA-256 than the
one the records of `lays4/` carry; this block is the place they are listed.

Release 6a is live: loaded at 6:35:01 AM MT, Dec 2, 2026 (clock read by `load_r6a.sh`), on the word of Project Planner of 6:29 AM MT.
The proof before the load, run again on the live tool of that minute (`pre_r6a.sh`): pre_r6a, 6:29:17 AM MT, Dec 2; end 6:34:53 AM MT; RESULT PASS.
The files before the load: the tool builder's scratch `r6a/back_live/`.
