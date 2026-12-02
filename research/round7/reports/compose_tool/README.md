# compose: build a game screen by code, and check it

This tool builds a picture of a game screen from three things: painted blank kit parts (button plates, panel
frames, row plates), a real typeface, and painted art (the field behind, card pictures, icons). It then measures
what it drew and checks it against the size rules. It exits with a non-zero code when a check misses.

No picture generator is used. The same layout file always gives the same picture.

## Install

Needs Python 3.9 or newer.

```
pip install playwright pillow numpy fonttools
playwright install chromium
```

`scipy` is needed only for the optional second check `proof/check_metal.py` (`pip install scipy`).

Versions this was run with (MEASURED, `pip list`): Python 3.14.8, playwright 1.65.2, pillow 13.0.0, numpy 2.5.5,
fonttools 4.69.1, scipy 1.18.1.

The browser: the tool looks for Chromium in this order: `--chrome PATH`, the environment variable
`COMPOSE_CHROME`, the newest `~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome`, then whatever
`playwright install chromium` installed.

## Run

```
python3 compose.py layouts/pause_upright_phone.json            # one screen
python3 compose.py layouts/*.json --touch                      # every layout, and draw the touch rectangles
python3 compose.py proof/bad_example_upright_phone.json        # wrong on purpose: exits 1
echo $?                                                        # 0 pass, 1 a check missed, 2 input could not be read
```

Options: `--out DIR` (default `out/`), `--parts DIR` (default `parts/`), `--styles FILE` (default `styles.json`),
`--rules FILE` (default `rules.json`), `--chrome PATH`, `--touch`, `--keep-html` (keeps the page that was drawn, so
it can be opened in a browser).

## What comes out

For a layout named `X.json`:

| file | what it is |
|---|---|
| `out/X.png` | the screen at the shape's exact pixels |
| `out/X_metal.png` | only the plates of the controls, on flat magenta, with glow, shadow, focus ring, labels and icons left out. This is what the drawn sizes are measured on (LR223: "measured at the outer metal edge of the plate with glow and focus ring left out"). If one control sits inside another, the inner ones go to `X_metal_d1.png`. |
| `out/X_measures.json` | every measure and every check, for a program to read |
| `out/X_measures.md` | the same as three tables: controls, text, all checks |
| `out/X_touch.png` | with `--touch`: the screen with every touch rectangle outlined (not written for the computer shape, which has no touch rectangles) |

## What is checked

Every line below is a check. One miss makes the exit code 1 and is printed as a `MISS` line.

| check | asked | where the number comes from |
|---|---|---|
| picture size | exactly the shape's pixels | `rules.json` shapes |
| primary (gold) button | 56 pt high or more on the upright phone and iPad, 52 on the sideways phone; 120 wide or more | LR223 (3) |
| secondary (iron) button | 52 pt high or more | LR223 (3) |
| tab | 52 pt high or more, 88 wide or more | LR223 (3) |
| row that is tapped | 52 pt high or more | LR223 (3) |
| Pause box | 48 by 48 pt or more | LR223 (3) |
| touch rectangle | 48 by 48 pt or more, on the screen | LR223 (1) |
| touch rectangles | never overlap; 8 pt apart or more | LR223 (1) |
| smallest text | 11 pt or more | LR125, LR223 (3) |
| capital height of every text | 7.5 pt or more (22.5 px at 3 px per pt) | MY READING of LR125 "about 23 px"; change `cap_min_pt` in `rules.json` |
| button label | 15 pt or more | LR223 (3) |
| safe area | every element inside it, unless the element says `"bleed": true` | `rules.json` shapes |
| text overflow | no text wider or taller than its box (after the label inset of a button or tab) | measured in the browser |
| typeface | every font file loaded | measured in the browser |

How the sizes are measured: the drawn size of a control is read from the pixels of the metal-only render (first
and last row and column that are not the magenta ground, inside the control's box, with a tolerance of 1 px). It
is not copied from the layout file. Sizes are "N or more", because LR223 says "Where a plan table gives a larger
size, the plan's size stands". The measures file gives the drawn size, so a control that is larger than asked can
be seen.

The capital height comes from the font file itself (OS/2 table, read with fontTools) times the size in pt.

On the computer shape there are no touch rectangles; the 8 pt gap is checked between the drawn boxes of the
controls instead.

A small icon control (`"role": "icon"`: close, back arrow, info, a stepper) may be drawn smaller than 48 pt. The
tool then gives it a touch rectangle of 48 by 48 pt centred on it and checks that no other control's rectangle
comes within 8 pt (LR223 (2)). Use `"touch_pad": N` on any control to grow its touch rectangle by N pt on every
side.

## The four shapes (`rules.json`)

| shape name | pt | px per pt | picture px | safe area (pt) | primary height | source |
|---|---|---|---|---|---|---|
| `upright_phone` | 393 by 852 | 3 | 1179 by 2556 | top 59, bottom 34 | 56 | size: the task and `SCREENS-menus.md` line 540; pixels: `SCREENS-run.md` line 9. Safe area: the values the Pause pilot was given; I did not find them in `game-plan/` by search. |
| `sideways_phone` | 852 by 393 | 3 | 2556 by 1179 | left 59, right 59, bottom 21 | 52 | the same |
| `ipad` | 1024 by 768 | 2 | 2048 by 1536 | top 24, bottom 20 (MY VALUE) | 56 | `BALANCE-feel.md` section 1, line 58: "iPad 4:3 (`2048x1536` @2x, `1024x768` pt)". The plan gives no iPad safe area. |
| `computer` | 1920 by 1080 | 1 (MY VALUE) | 1920 by 1080 | none | 56 | `BALANCE-feel.md` section 1, line 57: "Computer 16:9 (`1920x1080` @1x, 24 in)". The plan gives no pt sizes for the computer; I use 1 px per pt, no touch rectangles, and the iPad numbers for drawn sizes. |

To change a shape or add one, edit `rules.json`. A layout may override the safe area with `"safe": {"top": 47}`.

## The layout file

One JSON file per screen and shape. All boxes are in pt. 1 pt is 1 CSS px on the page; the browser draws the
page at the shape's px per pt.

```json
{
 "screen": "Pause (UI26 / UI61), Build selected",
 "shape": "upright_phone",
 "elements": [
  {"name": "field", "picture": "art/field_upright_phone.jpg", "box": [0, 0, 393, 852], "bleed": true},
  {"name": "scrim", "fill": "rgba(6,5,3,0.6)", "box": [0, 0, 393, 852], "bleed": true},
  {"name": "panel", "part": "panel_frame", "box": [12, 118, 369, 700], "slice_pt": 35},
  {"name": "title", "text": "PAUSED", "style": "title", "size": 48, "box": [12, 167, 369, 40]},
  {"name": "tab BUILD", "role": "tab", "part": "tab", "state": "selected", "box": [30, 296, 162.5, 52],
   "text": "BUILD", "style": "tab_selected", "size": 19, "focus": true},
  {"name": "RESUME", "role": "primary", "part": "btn_gold", "box": [30, 686, 162.5, 56],
   "text": "RESUME", "style": "button_on_gold", "size": 19, "icon": "icon_play", "icon_h": 28}
 ]
}
```

Elements are drawn in the order they are listed. An element may hold `children`; a child's box is measured from
its parent's upper left corner.

| key | meaning |
|---|---|
| `box` | `[x, y, w, h]` in pt. Needed on every element. |
| `name` | the name used in the measures file and in `MISS` lines |
| `role` | `primary`, `secondary`, `tab`, `row` (a row that is tapped), `pause`, `icon` (small icon control), or `read` (a plate that is only read: no size rule). No role: decoration. |
| `part` | a part name from `parts/parts.json`. A nine-slice part is stretched to the box; a fixed piece is scaled to the box. |
| `state` | a painted state named in the part's `states` (the part `tab` has `selected` and `unselected`), or a state made by code from `styles.json` `states` (`disabled`, `pressed`, `dimmed`) |
| `slice_pt` | how many pt the top slice margin of a nine-slice part is drawn at. Sets the thickness of the frame. Default: the part's `default_slice_pt`, else the part is scaled to the box height. |
| `repeat` | CSS `border-image-repeat` for this element (`stretch`, `round`, `round stretch`) |
| `picture` | a painted picture file (a picture slot). Path from the layout's folder, the tool's folder, or the folder you run in. |
| `fit` | for a picture: `cover` (default, fills and crops), `contain` (whole picture, keeps its shape), `stretch` |
| `dim` | for a picture: 0 to 1, darkens it |
| `fill` | a CSS colour or gradient (scrims, thin rules) |
| `opacity` | 0 to 1 |
| `icon`, `icon_h` | an icon to the left of the text: a part name or a picture file, and its height in pt |
| `text`, `style`, `size` | the words, a named style from `styles.json`, and the size in pt. `size` is always given in the layout, so it can be checked. |
| `align`, `valign` | `left`, `center`, `right`; `top`, `center`, `bottom` |
| `lines` | how many lines the text may take (default 1). More than 1 lets it wrap. |
| `line_height`, `gap`, `pad` | line height (default 1.2), gap between icon and text in pt (default 8), room kept free left and right in pt (default 8 on buttons and tabs, else 0) |
| `touch_pad` | grow the touch rectangle by this many pt on every side |
| `focus` | `true` draws the focus ring (not counted in the drawn size) |
| `bleed` | `true`: this element may leave the safe area (full-screen art, scrims) |
| `children` | elements inside this one |

## The parts folder (`parts/parts.json`)

One entry per part:

```json
"btn_gold": {"file": "btn_gold.png", "size": [210, 107],
             "slice": {"left": 40, "top": 16, "right": 40, "bottom": 16},
             "effect": "glow_gold", "effect_shadow": true}
```

| key | meaning |
|---|---|
| `file` | the PNG in the parts folder, with a clear (alpha) ground |
| `size` | its size in px |
| `slice` | the nine-slice margins in px of the part picture: the corners keep their shape, the edges and the middle stretch. Leave it out for a fixed piece (crest, divider, icons, pips). |
| `default_slice_pt` | the thickness the top margin is drawn at when the layout gives no `slice_pt` |
| `repeat` | `round` tiles the edges and middle instead of stretching them |
| `effect` | a named effect from `styles.json` drawn round the plate (`glow_gold`, `glow_gold_soft`, `panel_shadow`) |
| `effect_shadow` | `true`: the plain plate shadow |
| `states` | for a part with painted states: state name to part name, as in `"tab": {"states": {"selected": "tab_selected", "unselected": "tab_unselected"}}` |

There are 24 part pictures. 23 were cut from the Pause pictures UI26-1 and UI26-2 by the pilot
(`../screen_compose_pilot/cut_parts.py`, table in `../screen_compose_pilot/notes.md`). They are proof cuts. The
real kit parts are to be painted blank and dropped into this folder under the same names, with their own margins.
`card_parchment` is a proof cut from the Greatsword card of UI21-3 m3 (made by `proof/make_art.py`).

## Typeface and lettering (`styles.json`)

- `fonts`: the font files. `display` is Vollkorn (variable weight), `text` is Noto Sans (variable). Both are under
  the SIL Open Font License; the licence texts are in `fonts/`.
- `features`: `'lnum','tnum'` (lining, equal-width figures), as the typeface judge found the kit needs.
- `styles`: named text styles (`title`, `item_name`, `button_on_gold`, `button_on_iron`, `tab_selected`,
  `tab_unselected`, `number`, `small`, `small_dim`, `ink_name`, `ink_text`, `ink_tag`). A style names a font, a
  weight, letter spacing and a treatment. The size is not in the style; the layout gives it.
- `treatments`: how the letters are painted. `gold`, `cream`, `grey` and `cut_in` are three layers (a dark edge,
  a shifted edge, a gradient face). `light`, `dim`, `ink`, `ink_soft` are plain colours.
- `effects`: the glow and shadows a part can ask for.
- `states`: the states made by code (`disabled`, `pressed`, `dimmed`) as CSS filters. These are MY PROPOSAL; no
  plan line gives them.

## The proofs in this folder

```
python3 proof/make_art.py        # needs the source pictures, see the top of the script; art/ is already filled
python3 proof/make_layouts.py    # writes layouts/*.json and proof/bad_example_upright_phone.json
python3 compose.py layouts/*.json --touch
python3 proof/check_metal.py out/pause_upright_phone out/levelup_upright_phone
```

| layout | shape | result |
|---|---|---|
| `layouts/pause_upright_phone.json` | 1179 by 2556 px | PASS, 7 controls, 25 texts, 20 checks |
| `layouts/pause_sideways_phone.json` | 2556 by 1179 px | PASS, 7 controls, 25 texts, 20 checks |
| `layouts/pause_ipad.json` | 2048 by 1536 px | PASS, 7 controls, 25 texts, 20 checks |
| `layouts/pause_computer.json` | 1920 by 1080 px | PASS, 7 controls, 25 texts, 13 checks |
| `layouts/levelup_upright_phone.json` (painted art in picture slots) | 1179 by 2556 px | PASS, 7 controls, 24 texts, 20 checks |
| `proof/bad_example_upright_phone.json` (wrong on purpose) | 1179 by 2556 px | MISS, 17 lines, exit 1 |

What the proof art is, so nobody takes it for final art:

- `art/field_<shape>.jpg`: the painted fight field of UI19-1 to UI19-4 (m1), scaled to the shape's pixels, with
  the painted Pause box covered by a patch of field. It still carries the painted HUD of UI19. It is a lord-ring
  scene, not the crowd of minute 07:42.
- `art/pyre_nova.png`, `art/greatsword.png`, `art/whetstone.png`: the three painted picture tiles cut from
  UI21-3 m3.
- The layouts of the iPad, the computer and the level-up screen are my own arrangement for the proof. They are
  not a design ruling.

## Limits to know

- The tool checks sizes, gaps, the safe area and overflow. It does not judge contrast, colour or whether a screen
  reads well. A person still has to open the picture.
- A layout is a list of boxes in pt for one shape. The tool does not reflow one layout to another shape; each
  shape gets its own file.
- Chromium draws the letters. Another browser or a game engine will place letters a fraction of a pt differently.
- `out/` holds PNG files of 0.1 to 3.8 MB each (about 45 MB for the proofs with `--touch`).
