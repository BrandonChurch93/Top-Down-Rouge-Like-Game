# Task for the compose tool builder (Nov 30, 2026, about 1:25 AM MT)

Read `/home/user/workspace/dk_decisions/round7/lead/g2/COMMON.md` first, then `/home/user/workspace/dk_decisions/round7/lead/KIT-RULINGS.md` whole, then `/home/user/workspace/dk_compose/README.md` and `compose.py`. The tool was built by `/root/screen_compose_pilot` (its notes: `/home/user/workspace/dk_decisions/round7/screen_compose_pilot/notes.md`, from the heading of Job 2; you may ask it questions by message). You now own the tool in `/home/user/workspace/dk_compose/`: `compose.py`, `rules.json`, `styles.json`, `README.md`, `SCHEMA.md`, `proof/`, `parts/`.

About fifteen helpers will write layouts for every screen of the game against this tool within the hour. Work in the order below and announce each phase by message to `/root/layout_library_builder` and `/root`.

## Phase 1 (first, within about 15 minutes): the contract
Write `SCHEMA.md`: every element key, role and option the tool will accept when this task is done, with one example each, so the library can be written against it while you build. After that, keep to it; if you must change it, message the library builder.

## The lead's rulings on what the pilot flagged (all in KIT-RULINGS.md)
1. Design boxes, not device insets (`LR-K4`). Controls, words and readouts must lie inside: upright phone x 16 to 377, y 60 to 818; sideways phone x 59 to 793, y 12 to 369; iPad x 10 to 1014, y 32 to 743; computer the whole screen. Art and decoration may reach the edge (`"bleed": true`). Pause boxes: upright x 329 to 377, y 60 to 108; sideways x 745 to 793, y 12 to 60; iPad x 966 to 1014, y 37 to 85; computer x 1834 to 1901, y 61 to 128 (67 by 67 px).
2. Computer: 1 px per pt; every size rule times 1.40 (main button 78 high and 168 wide or more; second button, tab, tapped row 73; small button 56; Pause and Back 67 by 67; gaps 11); smallest text 18 px; a button's label 21 px or more; no touch test.
3. Capital height 7.5 pt or more stands, with 11 pt. A text under 12 pt set in the display face is a MISS (it must be Noto Sans).
4. Sizes are tested as "this size or more". Every control drawn at other than the standard size is listed as a NOTE in the measures, not a MISS.
5. Level-up tools and the chest's Redraw and Skip are second actions (iron, 52 high).

## Phase 2: what layouts need to be written at all
a. Part names are the kit's names (`/home/user/workspace/dk_compose/kit/kit_parts.json`, a copy of the kit order; ids like `button.gold`, `button.iron`, `button.small`, `button.iconbox`, `tab`, `chip`, `panel.frame`, `floor.iron`). `parts/parts.json` lists every part and state of the kit order. Until painted parts land, each is a placeholder: the pilot's proof cuts renamed where they fit, else a plain plate drawn by code in the part's colours. Each entry says `"placeholder": true`. The measures file lists every placeholder part a screen used.
b. Roles and their size rules (`LR-K3`, `LR-K4`, LR223): `primary`, `secondary`, `small` (drawn 40 high, touch 48 high, 64 wide or more, label 15), `tab`, `row`, `chip` (drawn 32, iPad 36; touch 48; 56 wide or more), `pause`, `iconbox` (drawn 48 by 48: Pause, gear, Back), `icon` (drawn 40, touch 48: close, info), `toggle` (track 60 by 32, iPad 64 by 34, knob 28; the row it sits in, 52 or more high, is its touch rectangle), `slider` (groove 8, knob 28; touch is the groove's length by 48), `stepper` (plate 40 high, iPad 44; each arrow's touch 48 by 48), `field` (52 high), `seal` (a round control that is tapped: 52 across or more), `read`.
c. `clip`: a container that cuts its children at its box (a list that scrolls), and the scroll bar of `LR-K3` (8) drawn by rule from the content's height and the offset (6 pt wide on phones, 8 on the iPad, 12 px on the computer, dark track, gold thumb, no caps). A control more than half cut off is not measured.
d. Plain shapes by code: rectangle with corner radius, ellipse, ring, line, each with fill, stroke and opacity; `rotate` for a placed piece (the tooltip's pointer). Enough to draw the touch stick of `LR-K8` and bar fills.
e. `--repo ROOT`: a picture path may be given from the repo root (`references/...`), so layout files committed to the repo render on any machine. `--format webp|jpg|png` (default webp, quality 92). One browser for a whole run; say how many seconds a layout takes.
f. Words by key: an element may give `text_key` (and `vars`) instead of `text`. The tool takes the words from `game-plan/GAME-PLAN-text.md` through `dk/strings.py` (the library builder writes it: `get(key)` returns the text and its room, `fill(key, **vars)` the filled words). A `text` that differs from its key's words is a MISS. A text with neither key nor `"free": true` is a NOTE.

## Phase 3: what makes the pictures right
g. No stretching (`LR-K1` (3)). A plate is drawn at its height with its end caps at their own shape and its middle cropped from the part's plain run. A frame's straight edges are cropped the same way. Where a use is longer than the run, the run is mirrored and repeated and the measures note it. The field inside a frame is cropped from `floor.iron` or `floor.parchment` with an inner shadow by code. Prove on the gold plate at 120, 240 and 361 pt wide.
h. States by code (`LR-K2`): `pressed`, `disabled`, `locked` (disabled plus the padlock), `focused` (gold line 3 pt, dark line 1 pt outside it, 3 pt outside the metal edge, not counted in the drawn size), `selected` glow, and a `dim` element (black 60%, blur 3 pt over what lies under it). Values in `styles.json`.
i. Contrast: for every text, the contrast between the letters' face colour and what lies under them, measured on the render (the method of row `LR-U10` in `/home/user/workspace/dk_decisions/round7/rulings_drafter_screens/rows.md`). Under 4.5 to 1 is a MISS; under 3 to 1 for text of 18 pt or more and for a disabled label.
j. `--text-scale 1.25` and `1.5`: every text drawn larger by that factor, same checks (the game has a Text size setting; `GAME-PLAN-text.md` section 1).
k. `board.py`: for one screen, the four shapes side by side at one scale, and beside a named reference picture, for a reviewer.
l. The five proofs still pass under the kit names; the wrong-on-purpose layout still exits 1; add one wrong-on-purpose proof for each new check.

## Report
Message `/root` after each phase (one line), and at the end in under 250 words: what is MEASURED to work (commands and exit codes), what is not done, anything in the rulings you could not follow. Open your own pictures before you say they are right. Real time from `TZ=America/Boise date`.
