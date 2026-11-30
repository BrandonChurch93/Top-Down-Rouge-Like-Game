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

Not proved:

- Nothing has been run on a real cut part. `parts_json.py`'s cap measuring was right to within 3 px on two
  stand-in plates (29 and 30 for 32; 42 and 44 for 40); on a painted plate it is UNKNOWN.
- Way 2 on a painted plate: the rim finder and the tone match were looked at on one stand-in only.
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
- An icon beside centred words that wrap to two lines is set at the box's left edge, not beside the words.
- Text size: the five screens were laid out for 100%; at 125% and 150% they MISS (text inside its box).

## Files

`compose.py`, `board.py`, `parts_json.py`, `parts.template.json`, `icons.json`, `rules.json` (every number of
the rulings), `styles.json` (typefaces, text styles, states by code), `SCHEMA.md`, `kit_pilot/` (the two proofs'
layouts and the script that writes them), `fonts/` (Vollkorn and Noto Sans, each with its SIL Open Font License
text), `make.py` and `dk/` (the layout library).
