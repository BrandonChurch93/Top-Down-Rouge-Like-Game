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
- (c) `styles.json` `states` `ahead`: `grayscale(1) brightness(1.23)` (was `.94`).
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
