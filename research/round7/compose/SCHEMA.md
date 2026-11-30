# SCHEMA: what a layout file may say

Owner: `/root/compose_tool_builder`. Written Nov 30, 2026, 1:30 AM MT, as the contract for the layout library
(`dk/`) and the screen modules; last added to Nov 30, 2026, 2:05 AM MT (section 10 lists every addition; nothing
was taken away or changed in meaning). Everything here is built: `compose.py` accepts all of it. Nothing here is
silently ignored. If a line must change, the tool builder messages `/root/layout_library_builder` first.

Labels: STATED (a ruling or plan line), PROPOSAL (the tool builder's choice, for the lead to rule).

All numbers are in pt. On the computer 1 pt is 1 px. A layout file is JSON, one file per screen, state and shape.

## 1. The file

```json
{
 "screen": "Pause, Build tab",
 "screen_id": "UI26",
 "shape": "upright_phone",
 "ref": "references/round6/UI26-1.png",
 "proposals": ["Tabs stand 8 pt under the title plate. Why: the plan gives no gap."],
 "elements": [ ... ]
}
```

| key | needed | meaning |
|---|---|---|
| `shape` | yes | `upright_phone` (393 by 852, 3 px per pt), `sideways_phone` (852 by 393, 3), `ipad` (1024 by 768, 2), `computer` (1920 by 1080, 1) |
| `elements` | yes | the list of elements, drawn in the order listed (later ones on top) |
| `screen` | no | a name for the reports |
| `screen_id` | no | the id from the screen list |
| `ref` | no | the reference picture `board.py` sets beside the four shapes. A path as in section 4 |
| `proposals` | no | a list of sentences: every design choice the layout writer made that the plan leaves open. Copied into the measures file |
| `text_scale` | no | 1, 1.25 or 1.5: the same as the option `--text-scale`, for one file. The option wins |

File name: `<screen>_<shape>.json`, the shape's name last, so `board.py <screen>` finds the four shapes.

## 2. An element

```json
{"name": "RESUME", "role": "primary", "part": "button.gold", "box": [30, 686, 162.5, 56],
 "text_key": "pause.resume", "style": "button_on_gold", "size": 19, "icon": "icon.resume", "icon_h": 28}
```

### 2.1 Keys every element may have

| key | meaning | example |
|---|---|---|
| `box` | `[x, y, w, h]` from the parent's upper left corner (the screen's for a top element). Needed, except on a `line` | `"box": [16, 60, 361, 56]` |
| `name` | the name used in the measures and in MISS lines. Give one to every control and text | `"name": "tab BUILD"` |
| `role` | what kind of control it is, section 3. No role: decoration | `"role": "secondary"` |
| `bleed` | `true`: this piece of art or decoration may leave the design box. Its decoration children inherit it. It never frees a control, a `read` or a text | `"bleed": true` |
| `opacity` | 0 to 1 | `"opacity": 0.65` |
| `rotate` | degrees clockwise about the box's centre | `"rotate": 180` |
| `flip` | `"h"` or `"v"`: mirrored | `"flip": "h"` |
| `effect` | a named glow or shadow from `styles.json` `effects`: `glow_gold`, `glow_gold_soft`, `plate_shadow`, `panel_shadow`, `glow_cyan`, `glow_red` | `"effect": "plate_shadow"` |
| `source` | where the box comes from in the plan; copied into the measures | `"source": "SCREENS-menus.md line 541"` |
| `children` | elements inside this one | |

An element with only `box` and `children` is a group.

### 2.2 What an element draws (any mix; drawn in this order: fill or shape, picture, part, icon and text, children)

Fill and plain shapes by code:

| key | meaning | example |
|---|---|---|
| `fill` | a CSS colour or gradient that fills the box (or the shape) | `"fill": "rgba(6,5,3,0.6)"` |
| `shape` | `rect` (default when there is a `fill`, `stroke` or `radius`), `ellipse`, `ring`, `line` | `"shape": "ellipse"` |
| `radius` | corner radius of a `rect`; also rounds a picture | `"radius": 6` |
| `stroke`, `stroke_w` | line colour and width. On `rect`, `ellipse` and `ring` the line is drawn inside the box, so the box is the outer edge. A `ring` is an ellipse with a line and no fill | `"shape": "ring", "stroke": "rgba(244,236,216,.65)", "stroke_w": 3` |
| `points` | for `line`: `[x1, y1, x2, y2]`; no `box`. `stroke_w` is its thickness, `dash` (`[on, off]`) makes it dashed, `cap` is `butt` or `round` | `{"shape": "line", "points": [20, 300, 373, 300], "stroke": "#c9a24a", "stroke_w": 1}` |
| `inner_shadow` | `true` or a number of pt: a dark soft edge inside the box | `"inner_shadow": 4` |

The touch stick of `LR-K8` is three elements: a `ring` (dark, 1 pt), a `ring` 1 pt inside it (cream, 3 pt, with
`"fill": "rgba(0,0,0,.10)"`), and an `ellipse` knob with a `stroke`. A bar fill is a `rect` with a gradient, or a
fill part with `amount` (below).

The dim layer (`LR-K2` (4)):

| key | meaning | example |
|---|---|---|
| `dim` | `true`: black at 60% and a blur of 3 pt over everything drawn before it, inside the box | `{"name": "dim", "dim": true, "box": [0, 0, 393, 852], "bleed": true}` |

Pictures (painted art):

| key | meaning | example |
|---|---|---|
| `picture` | a picture file. Path rules in section 4 | `"picture": "references/round5/UI19-1_m1.png"` |
| `crop` | `[x, y, w, h]` in px of the picture: only this piece is used | `"crop": [42, 965, 767, 255]` |
| `fit` | `cover` (default: fills the box, keeps its shape, crops), `contain` (whole, keeps its shape), `stretch` | `"fit": "contain"` |
| `anchor` | for `cover`: which spot stays in view, as `[fx, fy]` from 0 to 1 (default `[0.5, 0.5]`) | `"anchor": [0.5, 0.2]` |
| `darken` | 0 to 1: black laid over the picture (the pilot's `dim` number; renamed, because `dim` is now the dim layer) | `"darken": 0.3` |

Kit parts:

| key | meaning | example |
|---|---|---|
| `part` | a part id from `parts/parts.json`: the kit's ids (`kit/kit_parts.json`), such as `button.gold`, `button.iron`, `button.danger`, `button.small`, `button.iconbox`, `tab`, `chip`, `panel.frame`, `plate.row`, `floor.iron`. An id that is not in `parts.json` is an error (exit 2) | `"part": "panel.frame"` |
| `state` | one state or a list. A painted state of the part picks its piece (`tab`, `chip`: `unselected`, `selected`; `toggle.track`: `off`, `on`; `button.small`, `section.strip`, `badge`: `iron`, `gold`; `node`: `cleared`, `current`, `open`, `locked`; `pips`: `diamond filled`, `diamond empty`, `star filled`, `star empty`, `dot filled`, `dot empty`; `path.dash`: `travelled`, `ahead`; `card.frame.cosmetic`: `frame 1` to `frame 6`). A state by code changes the piece: `pressed`, `disabled`, `locked` (disabled plus the padlock), `focused`, `selected` (glow, on a part with no painted `selected`), `dimmed`. Also taken, as `styles.json` values that are PROPOSAL: `armed`, `used up`, `held`, `owned`, `ready`, `listening`, `error`, `at end` | `"state": ["selected", "focused"]` |
| `focus` | `true`: the same as the state `focused` | `"focus": true` |
| `slice_pt` | for a frame (nine-slice): how thick the band is drawn. Default: the part's own | `"slice_pt": 25` |
| `floor` | for a frame: the floor part cropped in behind it, with the inner shadow. Default: the part's own (`panel.frame`: `floor.iron`; `panel.parchment.frame`, `card.frame.default`: `floor.parchment`; `card.frame.dark`: `floor.iron`). `false`: hollow | `"floor": "floor.parchment"` |
| `amount` | 0 to 1: only this share of the piece's width is shown, from the left, uncut in height (a bar fill). The leading edge keeps its shape | `{"part": "bar.fill.red", "box": [3, 3, 114, 14], "amount": 0.62}` |

How a part is fitted (set per part in `parts.json`, not by the layout): a `plate` is scaled whole to the box's
height, its caps keep their shape and its middle is cropped from the plain run; a `frame` keeps its corners at
`slice_pt` and crops its edges from the runs; a `piece` is scaled whole to fit inside the box and centred; a
`floor` is cropped to the box. Nothing is stretched. A use longer than the run is mirrored and repeated and noted.

A floor used alone: `{"part": "floor.iron", "box": [0, 0, 393, 852], "bleed": true}`.

Icons and words:

| key | meaning | example |
|---|---|---|
| `icon` | an icon beside the words (or alone): a part id `icon.<name>` or a picture path. Section 5 lists the names. An `icon.<name>` that is not in `parts.json` is drawn as a plain marked disc and noted, so a layout never stops on a missing icon | `"icon": "icon.padlock"` |
| `icon_h` | its height (default: half the box's height) | `"icon_h": 28` |
| `icon_side` | `left` (default), `right`, `top` | `"icon_side": "top"` |
| `text_key` | the key of the words in `game-plan/GAME-PLAN-text.md`. The tool takes the words through `dk/strings.py` | `"text_key": "menu.common.back"` |
| `vars` | the values that fill the key's blanks (`strings.fill(key, **vars)`) | `"vars": {"n": 3}` |
| `text` | the words themselves. With a `text_key` too, they must equal the key's filled words, else MISS. With no key and no `free`, a NOTE | `"text": "PAUSED"` |
| `name_id` | the id of a name in `game-plan/GAME-PLAN-catalogue.md`. The tool takes the name through `strings.names.name(id)`. With a `text` too, the text must equal the name, else MISS | `"name_id": "greatsword"` |
| `free` | `true`: these words have no key by nature (a clock, a count, a player's own name) | `{"text": "07:42", "free": true}` |
| `style` | a named style, section 6. Needed with words | `"style": "button_on_iron"` |
| `size` | the size in pt at Text size 100%. Needed with words | `"size": 19` |
| `align`, `valign` | `left`, `center`, `right`; `top`, `center`, `bottom` (defaults: `center`) | `"align": "left"` |
| `lines` | how many lines the words may take (default 1). More than 1 lets them wrap inside the box | `"lines": 2` |
| `line_height` | default 1.2 | `"line_height": 1.25` |
| `pad` | room kept free left and right (default 8 on a control with a plate, else 0). `[left, right]` is also taken | `"pad": 12` |
| `gap` | between icon and words (default 8) | `"gap": 6` |
| `weight`, `color`, `tracking_em` | change the style for this element only. `color` works on the plain treatments. The contrast check still holds | `"color": "#e9c46a"` |
| `hl`, `hl_color` | words inside the text drawn in another colour (default the gold of numbers), plain treatments only | `"hl": ["+12%"]` |
| `fixed_size` | `true`: these words do not grow with `--text-scale` (PROPOSAL: only for words that are part of a picture, such as a number on a map node) | `"fixed_size": true` |

One element holds one text. A line in two styles is two elements.

### 2.3 A list that scrolls

```json
{"name": "stock list", "clip": true, "box": [16, 416, 361, 266], "content_h": 640, "scroll": 120,
 "children": [ {"name": "row 1", "role": "row", "part": "plate.row", "box": [0, 0, 349, 64]}, ... ]}
```

| key | meaning |
|---|---|
| `clip` | `true`: children are cut at this box |
| `content_h` | the full height of what the list holds. Children's boxes are measured from the top of that content |
| `scroll` | how far the list is scrolled down (default 0) |
| `content_w`, `scroll_x` | the same sideways (no bar is drawn sideways; `LR-K7` (3) forbids a row of tabs that scrolls) |
| `scrollbar` | default `true` when `content_h` is more than the box: the bar of `LR-K3` (8) is drawn by rule at the box's right edge, inside it: 6 pt wide on phones, 8 on the iPad, 12 px on the computer; a dark track the height of the box, a gold thumb whose length is box over content and whose place is the offset; no caps. Keep that width free of children. `false`: no bar |

A control more than half cut off by a `clip` is listed and not measured. A control cut by less is measured whole,
and its touch rectangle is the part in view.

## 3. Roles

A role makes the element a control: its drawn size is measured on the render at the plate's metal edge and tested
as "this size or more" (`LR-K4` (6)); a size other than the standard one is a NOTE. Its touch rectangle is at
least 48 by 48, on the screen, and 8 pt or more from every other one (touch shapes only). Computer numbers are the
touch numbers times 1.40 (`LR-K4` (1)); there is no touch test there, and the 11 px gap is tested between plates.

| role | drawn, phones and iPad | computer (px) | touch rectangle | the part to use | example |
|---|---|---|---|---|---|
| `primary` | 56 high (sideways phone 52), 120 wide or more | 78 by 168 or more | the box | `button.gold` | `{"role": "primary", "part": "button.gold", "box": [16, 746, 361, 56], "text_key": "...", "style": "button_on_gold", "size": 19}` |
| `secondary` | 52 high | 73 | the box | `button.iron`, `button.danger` | `{"role": "secondary", "part": "button.iron", "box": [16, 686, 176, 52], ...}` |
| `small` | 40 high, 64 wide or more; label 15 or more | 56 by 90 | box grown to 48 high | `button.small` (`iron`, `gold`) | `{"role": "small", "part": "button.small", "state": "iron", "box": [270, 12, 75, 40], ...}` |
| `tab` | 52 high, 88 wide or more; label 15 or more, 1 or 2 lines | 73 by 123 | the box | `tab` (`selected`, `unselected`) | `{"role": "tab", "part": "tab", "state": "selected", "box": [16, 116, 115, 52], ...}` |
| `row` | 52 high or more | 73 | the box | `plate.row`, `card.frame.*`, `plaque.land`, `node` | `{"role": "row", "part": "plate.row", "box": [0, 0, 349, 64], "children": [...]}` |
| `chip` | 32 high (iPad 36), 56 wide or more | 45 by 78 | box grown to 48 high | `chip` | `{"role": "chip", "part": "chip", "state": "unselected", "box": [16, 120, 72, 32], ...}` |
| `pause` | 48 by 48, at the shape's Pause box | 67 by 67 | the box | `button.iconbox` | `{"role": "pause", "part": "button.iconbox", "box": [329, 60, 48, 48], "icon": "icon.pause", "icon_h": 24}` |
| `iconbox` | 48 by 48 (gear, Back) | 67 by 67 | the box | `button.iconbox` | `{"role": "iconbox", "part": "button.iconbox", "box": [16, 64, 48, 48], "icon": "icon.back", "icon_h": 24}` |
| `icon` | 40 by 40 (close, info) | 56 by 56 | 48 by 48 centred on it | `button.iconbox` | `{"role": "icon", "part": "button.iconbox", "box": [321, 126, 40, 40], "icon": "icon.close", "icon_h": 20}` |
| `toggle` | track 60 by 32 (iPad 64 by 34), knob 28 | 84 by 45, knob 39 | the `row` it sits in | drawn by the tool | `{"role": "toggle", "box": [285, 10, 60, 32], "on": true}` |
| `slider` | groove 8 high, knob 28 | 11, knob 39 | the groove's length by 48, centred on the groove | drawn by the tool | `{"role": "slider", "box": [150, 12, 160, 28], "value": 0.7}` |
| `stepper` | plate 40 high (iPad 44), 150 wide or more | 56 by 210 | each arrow: 48 by 48 at its end of the plate | drawn by the tool | `{"role": "stepper", "box": [165, 6, 180, 40], "text_key": "...", "style": "number", "size": 15, "at_start": true}` |
| `field` | 52 high or more | 73 | the box | `field.text` | `{"role": "field", "part": "field.text", "box": [32, 300, 329, 52], "text": "DK-7Q2M", "free": true, "style": "small", "size": 15, "align": "left"}` |
| `seal` | round, 52 across or more | 73 | the box | `seal`, `ring.medallion`, `node` | `{"role": "seal", "part": "seal", "box": [170, 400, 52, 52]}` |
| `read` | no size rule; must lie inside the design box | the same | none | any | `{"role": "read", "part": "pill.dark", "box": [280, 64, 97, 28], "icon": "icon.coin", "text": "1,240", "free": true, "style": "number", "size": 15}` |

More on the three controls the tool draws itself:

- `toggle`: `on` is `true` or `false`. The tool draws `toggle.track` (`on` or `off`) and `knob.round` at the right
  or left end. It must be a child of a `row` 52 or more high; that row is what is tapped, so the toggle has no touch
  rectangle of its own (`LR-K3` (1)). With no such row: MISS. The word On or Off beside it (`LR-K2` (5)) is a text
  element of the layout.
- `slider`: the box is the groove's length by any height of 28 or more; the groove is centred in it. `value` is 0
  to 1. The tool draws `bar.groove.track`, the fill `bar.fill.gold` up to the value and `knob.round` on it. The
  number at the row's end (`LR-K3` (2)) is a text element of the layout.
- `stepper`: the tool draws `stepper.plate` with a left and a right arrow and the value's words in the middle.
  `at_start` or `at_end`: that arrow is drawn as at its end. The box may be wider than the standard 220 (a NOTE).
- `disabled` or `locked` in `state` works on each of them.

Controls inside controls (PROPOSAL): a control may sit inside a `row` (a small button on a card). Then the
inner one's touch rectangle is taken out of the row's, the two are not tested for the 8 pt gap, and it is noted.

Labels: a label on `primary`, `secondary`, `tab`, `small` is 15 pt or more (computer 21 px). No ruling gives a floor for a chip's or a stepper's words beyond the smallest text.

## 4. Paths

A `picture`, `icon` picture or `ref` path is looked for, in this order: as given if absolute; from the folder of
the layout file; from the tool's folder (`dk_compose/`); from the folder the tool is run in; from the repo root
given by `--repo ROOT` (default: the environment variable `DK_REPO`, else `/home/user/workspace/tdr_r6` if it is
there). So a layout that says `"picture": "references/..."` renders on any machine with `--repo`.

## 5. Icon names

`icon.` plus one of the names below (the kit order's lists, `kit/KIT-PARTS.md` section 3; the ids are PROPOSAL,
because the order gives words and no ids). Each is a placeholder drawn by code until the painted icon lands.

- Button icons: `resume`, `restart`, `gear`, `quit`, `stats`, `back`, `close`, `info`, `pause`, `reroll`, `hold`,
  `banish`, `skip`, `redraw`, `refund`, `turn_left`, `turn_right`, `step_left`, `step_right`, `export`, `import`,
  `delete`, `retry`, `reset`, `credits`, `abandon`.
- Marks: `padlock`, `tick`, `cross`, `warning`, `plus`, `arrow`, `crown`, `boss_skull`, `found`, `chain`,
  `guide_arrow`, `gate`, `star`, `question`.
- Currency: `coin`, `coin_stack`.
- Also taken, as other names for the same icons: `play` (`resume`), `door` (`quit`), `x` (`close`), `arrow_left`
  (`back`), `skull` (`boss_skull`), `lock` (`padlock`), `check` (`tick`).
- Other families (`icon.stat.<name>`, `icon.menu.<name>`, `icon.input.<name>`, `icon.element.<name>`,
  `icon.medal.<n>`): any name is taken and drawn as a marked disc until the list is fixed.
- Weapon, relic, evolved and fused icons are painted art: give them as `picture` (from `art/art_index.json`).

## 6. Styles

`style` names one of these (`styles.json`). The face of text under 12 pt must be Noto Sans (`LR-K4` (5)).

| style | face | look | for |
|---|---|---|---|
| `title` | Vollkorn Bold | gold, three layers | PAUSED, LEVEL UP, VICTORY, screen titles |
| `title_red` | Vollkorn Bold | red, three layers | DEFEAT and danger titles |
| `heading` | Vollkorn Bold | cream, three layers | section heads on dark |
| `item_name` | Vollkorn Bold | gold, three layers | names on dark |
| `button_on_gold` | Vollkorn Bold | dark, cut in | label on `button.gold`, `button.small` gold |
| `button_on_iron` | Vollkorn Bold | cream, three layers | label on `button.iron`, `button.small` iron |
| `button_on_danger` | Vollkorn Bold | cream, three layers | label on `button.danger` |
| `tab_selected`, `tab_unselected` | Vollkorn Bold | dark cut in; grey | tab and chip labels |
| `number` | Vollkorn Bold | light | numerals on dark |
| `number_gold` | Vollkorn Bold | gold, plain | prices, coin counts |
| `number_ink` | Vollkorn Bold | dark ink | numerals on parchment |
| `label` | Vollkorn SemiBold | light | row labels on dark, 12 pt or more |
| `small` | Noto Sans Regular | light | help lines and small text on dark |
| `small_dim` | Noto Sans Regular | dimmer light | second-rank small text on dark |
| `small_bold` | Noto Sans SemiBold | light | small labels on dark |
| `small_gold` | Noto Sans SemiBold | gold | small marks on dark |
| `small_good` | Noto Sans SemiBold | green | a gain on dark |
| `small_danger` | Noto Sans SemiBold | pale red | a warning on dark |
| `small_cyan` | Noto Sans SemiBold | cyan | experience on dark |
| `ink_name` | Vollkorn Bold | dark ink | names on parchment |
| `ink_text` | Noto Sans Medium | dark ink | text on parchment |
| `ink_tag` | Noto Sans SemiBold | soft ink | tags on parchment |
| `ink_danger` | Noto Sans SemiBold | dark red ink | a warning on parchment |
| `ink_good` | Noto Sans SemiBold | dark green ink | a gain on parchment |

The label of a `disabled` or `locked` control is drawn in the disabled label colour by the tool, whatever its style.
A new style is asked of the tool builder by message; `weight`, `color` and `tracking_em` cover most needs.

How text is drawn (so `dk/measure.py` can match): the font files in `fonts/`, `font-feature-settings: 'lnum','tnum'`,
default kerning, `letter-spacing` = the style's `tracking_em`, `white-space: nowrap` for one line and normal
wrapping inside the box (less `pad`) for more, `line-height` 1.2 unless given. This will not change.

## 7. What the tool checks (a miss gives exit code 1)

| check | MISS when |
|---|---|
| picture size | not the shape's exact px |
| design box (`LR-K4`) | a control, a `read`, a text, or any element without `bleed` leaves it: upright phone x 16 to 377, y 60 to 818; sideways phone x 59 to 793, y 12 to 369; iPad x 10 to 1014, y 32 to 743; computer the whole screen |
| Pause box | a `pause` is not at: upright x 329 to 377, y 60 to 108; sideways x 745 to 793, y 12 to 60; iPad x 966 to 1014, y 37 to 85; computer x 1834 to 1901, y 61 to 128 |
| drawn size | a control's plate is smaller than its role asks (section 3) |
| touch rectangle | under 48 by 48, off the screen, overlapping another, or under 8 pt from another (not on the computer) |
| text size | under 11 pt (computer 18 px); capital height under 7.5 pt (computer 10.5 px, PROPOSAL: 7.5 times 1.40); under 12 pt in the display face; a label under 15 pt (computer 21 px) |
| text room | words wider or taller than their box, or more lines than `lines` |
| words | `text` differs from its key's words; the key is unknown; a blank is left unfilled |
| contrast | letters against what lies under them, on the render: under 4.5 to 1; under 3 to 1 for text of 18 pt or more and for a disabled label |
| typeface | a font file did not load |

NOTE lines (not misses): a control at other than the standard size; a text with neither `text_key` nor `free`; a
placeholder part or icon used; a run mirrored and repeated; a control cut by a `clip`; a control inside a `row`.

With `--text-scale 1.25` or `1.5` every text is drawn larger by that factor and every check is run again. A
one-line text may then take one line more, if its box has the height (STATED `GAME-PLAN-text.md` section 1: "a
one-line label may wrap to two lines"). So give a label's box the height its control has, not the height of one line.

## 8. The numbers, in one place: `rules.json`

`dk/shapes.py` reads them from `rules.json`; the tool reads the same file. Per shape, under `shapes.<shape>`:

| key | what |
|---|---|
| `pt`, `px_per_pt`, `touch`, `scale` | the screen in pt, px per pt, whether touch is tested, 1 or 1.4 |
| `design_box` | `[x0, y0, x1, y1]` |
| `pause_box` | `[x, y, w, h]` |
| `sizes.primary` | `{"h", "min_w"}` |
| `sizes.secondary`, `sizes.row`, `sizes.field` | `{"h"}` |
| `sizes.small`, `sizes.tab`, `sizes.chip` | `{"h", "min_w"}` |
| `sizes.pause`, `sizes.iconbox`, `sizes.icon`, `sizes.seal` | `{"w", "h"}` |
| `sizes.toggle` | `{"w", "h", "knob", "row_h"}` |
| `sizes.slider` | `{"groove", "knob", "touch_h"}` |
| `sizes.stepper` | `{"h", "min_w", "std_max_w", "arrow_touch"}` |
| `scrollbar_w`, `gap_min`, `touch_min`, `text_min`, `cap_min`, `label_min`, `display_face_min`, `large_text` | scroll bar width; smallest gap; smallest touch rectangle; smallest text; smallest capital height; smallest label; under this the face must be Noto Sans; from this size the contrast floor is 3 to 1 |

Example: `rules["shapes"]["ipad"]["sizes"]["chip"]` is `{"h": 36, "min_w": 56}`.

Who multiplies under `--text-scale`: the tool. A layout always carries sizes at Text size 100%. A module that lays
its boxes out for a larger scale writes `"text_scale": 1.25` at the top of that file, and the tool draws its text
at 1.25 times the sizes given.

Words: with a key, send `text_key` (and `vars`) only; `text` beside it is allowed and is then checked.

## 9. Running it

```
python3 compose.py layouts/pause_upright_phone.json            # out/pause_upright_phone.webp + _measures.json + _measures.md
python3 compose.py layouts/*.json --touch                      # also _touch.webp
python3 compose.py layouts/x.json --text-scale 1.25            # out/x_t125.*
python3 compose.py layouts/x.json --repo /path/to/repo --format jpg
python3 board.py pause --ref references/...                    # out/pause_board.webp: the four shapes and the reference
```

Exit codes: 0 pass, 1 a check missed, 2 a layout could not be read (unknown key, part, role, style or state).
An unknown key in an element is an error, so a typing slip is caught.

## 10. Added since 1:30 AM (all additive; told to `/root/layout_library_builder` at 1:58 AM and 2:05 AM MT)

Top of the file: `state` (a name for the state the file shows, for the reports), `notes` (a list of sentences
copied into the measures; the proofs name the check they expect there), `source` (where the screen comes from).

Element keys:

| key | meaning | example |
|---|---|---|
| `icon_color` | the colour of a tool-drawn icon. Default: dark on a part whose label is dark, else light | `"icon_color": "#F6CC4E"` |
| `padlock` | `false`: a `locked` control is drawn disabled but with no padlock | `"padlock": false` |
| `touch_pad` | pt added to the touch rectangle beyond the box: a number, or `[left, top, right, bottom]` | `"touch_pad": [0, 4, 0, 4]` |
| `note` | a sentence about this element, copied into the measures | `"note": "price from the store table"` |

`name_id` takes the catalogue's ids as they are, with no prefix: `greatsword`, `evolved_crimson_oath`,
`mount_destrier`, `relic_whetstone`, `LA1` (STATED by `/root/text_tools_builder`, 1:39 AM MT).

Parts added with kit order v2 (`kit/kit_parts.json`, 1:41 AM MT): `button.warn` (style `button_on_warn`),
`fill.goldleaf` (a floor), `pips` states `square filled`, `square empty`. `button.danger` takes a white label
(`button_on_danger`). In `parts.json` a part may say `"fixed": true` (`button.iconbox`, `slot`, `well.art`,
`frame.ready`): it is painted square, so in a box that is not square it is drawn square, centred, and noted.

States by code added (values in `styles.json` `states`, all PROPOSAL until the kit is painted): `filled`, `empty`,
`ahead`, `lag ghost`, `low pulse`, `gain flash`, `paused stripes`, `arrow at end`, `arrow pressed`; with the
ones of section 2.2: `pressed`, `disabled`, `locked`, `used up`, `dimmed`, `selected`, `held`, `ready`, `armed`,
`error`, `listening`, `owned`, `at end`, `focused`. The focus ring is drawn outside the box and is never counted
in the drawn size. An unknown state on a part is an error (exit 2).

Checks added or made sharper (section 7 holds for the rest). The name is the one in the MISS line:

| check name | MISS when |
|---|---|
| `text inside its box` | also: a one-line text whose line (1.2 times its size, or its `line_height`) is taller than its box |
| `contrast of text` | words inside a disabled or locked control are judged at 3 to 1, like its label (PROPOSAL). Letters that cannot be told from their ground measure about 1 to 1 and miss, unless a later element covers them (then a NOTE) |
| `words by key` | the key or the name id is unknown, or a blank is left unfilled |
| `words equal their key` | `text` is given beside a key and differs from the key's filled words |
| `small text is Noto Sans` | text under 12 pt (computer 17 px, PROPOSAL) in the display face |
| `toggle sits in a row that is tapped` | a toggle with no `row` of 52 or more above it |
| `Pause at its box` | a `pause` control anywhere but the shape's Pause box |
| `drawn size, pt` or `px` | read from the pixels of the metal render, not from the layout |

NOTE lines added: `label runs onto the ends of its plate` (a one-line label wider than the plain run between a
plate's shaped ends); `uneven ground under text` (contrast passes on the middle of the ground but not on its
nearest tenth); `contrast not measured` (covered by a later element, or under the dim layer).

Options added: `--keep-metal` (keeps `<name>_metal.png`, the render the sizes are read from; PNG because the
measuring needs exact pixels), `--keep-html`, `--quiet`, `--parts`, `--styles`, `--rules`, `--chrome`.

`board.py`: `python3 board.py <screen> --ref <picture>` writes `out/<screen>_board.webp`. `<screen>` is the start
of the four file names (`pause`) or a path to them without the shape (`layouts/_example_pause/build`). Options:
`--scale` (px for each pt, default 1), `--text-scale`, `--no-ref`, `--fresh`, `--layouts`, `--out`, `--repo`,
`--parts`, `--format`. Exit 0: written with four shapes and a reference; 1: written, something missing; 2: not written.

Added 2:10 to 2:20 AM MT (RULINGS-3, and the layout library builder's findings of 2:07 AM):

| what | meaning |
|---|---|
| `scales` on a style in `styles.json` | `false`: text in this style does not grow with Text size (T1). Absent: `true`. Now `false` on `title`, `title_red`, `heading`, `button_on_gold`, `button_on_iron`, `button_on_danger`, `button_on_warn`, `tab_selected`, `tab_unselected` (name agreed with `/root/text_tools_builder`) |
| `scales` on an element | `true` or `false`: wins over the style. `"fixed_size": true` stays as the old name for `"scales": false`. The HUD sets `"scales": false` on its numerals and name plate |
| `texts[].scales` in the measures | what was used |
| a control wholly under a later `dim` | not live: not tested for gaps or overlap; one NOTE `controls under a dim layer` names them. Its own size is still checked |
| a text under a later `dim` | contrast not measured; one NOTE for the screen names them |
| a text that lies over another text | its contrast is read from its own letters alone (a prompt's words over a dimmed panel's) |
| NOTE `drawn over a control` | a later picture, part or fill that is neither inside the control nor around it covers a fifth or more of a live control |
| `"copy_of": "<id>"` in `parts.json` | the same piece under a second id with other fitting keys |
| `"face_from": "floor.iron"` in `parts.json`, on a plate | G22 way 2: the face between the rim lines is cropped from that floor and brought to the tone of the piece's own face; caps and rim lines kept. `"rim": [top, bottom]` in px of the picture sets the rim lines by hand. NOTE `centre made the second way (G22)` |
| `parts_json.py`, `parts.template.json` | write `parts.json` for a folder of cut parts; `README.md` |
| `icons.json` | looked for in the parts folder, then beside the tool |
| default `--repo` | `DK_REPO`, else the nearest folder above the tool that holds `game-plan/` |

Added 2:23 to 2:31 AM MT (RULINGS-3 G22 ways 1, 3 and 5). Nothing in a layout changes: a layout names the part, and `parts.json` says how its long run is made.

| what, in `parts.json` | meaning |
|---|---|
| `"way": 1` on a plate | G22 way 1. Where the use is longer than the painted plain run and at most twice it, the centre is the run and its mirror image, joined at the middle. NOTE `centre mirrored once (G22 way 1)`. Over twice the run: mirrored and repeated, and the note says way 1 does not cover it |
| `"way": 3` on a plate, with `"grain_from": "floor.iron"` | G22 way 3. The run is laid from the median colour of each row of the painted plain run; the grain of the named field is multiplied in at `"grain"` (0.35 if absent; PROPOSAL). The painted caps are kept. NOTE `run laid from its cross-section (G22 way 3)` |
| `"kind": "ramp"` with `"top"`, `"bottom"`, `"gloss"` (`#RRGGBB`) | G22 way 5: a bar fill made by code, no picture. A ramp from top to bottom and a gloss line in the top third (`gloss_at` 0.22, `gloss_h` 0.12 of the height, `gloss_strength` 0.85; PROPOSAL). `"amount"` on the element is its share of the box from the left, as before |
| `"turned": true` on a plate | the picture is an upright strip (the scroll bar) and is read lying down, its top at the left |

`parts_json.py` reads each piece's way from `kit_parts.json` (`way`, and the field named in `made`) and writes these keys; the three fills are written with no picture. Colours of the fills: red and cyan MEASURED by the compose tool builder on `UI17-1_clean.png` (rows named in `parts.template.json`); gold is a PROPOSAL (the sheet shows no gold fill).

Added 2:31 to 2:36 AM MT (RULINGS-3 I3). Nothing in a layout changes.

| what | meaning |
|---|---|
| `"tint": "#CC2C16"` in `parts.json`, beside `"copy_of": "button.iron"` | the piece with its face recoloured by code inside its mask; the painted light and shade are kept level for level; the colour is moved until the mean of the face lands on the tint. The face is found by code: the solid region of one colour round the piece's centre, ending at its rim line. `button.danger` (`#CC2C16`) and `button.warn` (`#5D2B28`) are made so; `parts_json.py` writes both when `button.iron` is in the folder |
| `face_colour` in `rules.json` | part id, `hex`, `dE_max`: `button.danger` `#CC2C16` 2 (I3); `button.warn` `#5D2B28` 6 (kit list, G7) |
| check `face colour of a piece` | on every screen that uses such a piece: the mean of its face (sRGB mean over the face, then CIE76) against the hex. Measured on the piece as the tool makes it, in its normal state, not on the screen picture |
| `"checked_as": "<id>"` in `parts.json` | this piece is held to the `face_colour` rule of that id (used by the wrong-on-purpose proof `wrong_danger_colour`) |

Added 2:37 to 2:43 AM MT (RULINGS-3 F2). Nothing in a layout changes.

| check | what it holds |
|---|---|
| `tab widths in one row` | tabs (`"role": "tab"`) that share a parent and a top edge are one row. Equal widths pass. Unequal widths miss where every label, as drawn, with 8 beside it, fits the equal width. Else each tab must be its label plus the same padding (within 1), a tab at the least width may have more, and none is under the least width (88 pt) |
| `tab row fills its box` | where the tabs' parent is a plain group (a box and children, nothing drawn, no role) holding one row of tabs, the row runs from the group's left edge to its right edge. A row with no such group is not tested for this (the tool cannot know its box) |

Scroll bar widths are as I11 rules: 6 pt on the phones, 8 pt on the iPad, 12 px on the computer (`rules.json` `scrollbar_w`; they were so from the start).

Added 3:04 to 3:18 AM MT, Nov 30 (RULINGS-5 L14 to L17, and L15 (3) as amended at 3:12 AM MT). No layout key is new and none is gone. What changes for a layout already written: a tab with no `pad` has 16 beside its label (was 8); the selected tab has no rivets; a name on two lines is the same gold on both; a wrapped label with an icon is one group.

| what | meaning |
|---|---|
| check `tab label stands clear of its plate ends` (L15 (1)) | on every tab with a part and a label, in every state: the label (its icon too), as drawn, stands at least 16 pt from the plate's left edge and from its right edge. MISS under that. `rules.json` `tab_label_inset_pt`: 16; on the computer times the shape's scale, 22.4 px (PROPOSAL). The same 16 is the default `pad` of a tab and the room used by `tab widths in one row` when it asks whether every label fits an equal width (it was 8) |
| a tab row at 14 or 13 pt (L15 (3c)) | a tab's label is 15 pt or more, or the whole row is at 14 pt, or at 13 pt: one size on every tab of the row, never one tab alone, never under 13. `rules.json` `tab_label_sizes_pt`: [15, 14, 13] (computer: times the scale, 21, 19.6, 18.2 px, PROPOSAL). A row at 14 or 13 passes, gets the note `tab row at a smaller label size`, and is listed in the measures. Checks: `tab label size in one row` (mixed sizes, or one tab alone) and `label size` (under 13). The tool does not test that 15 pt was tried first: that order is the library's |
| `tab_rows` in the measures file | one entry for each row of tabs: `tabs` (names, left to right), `label_size`, `widths` |
| STAND-IN: the selected tab without rivets (L15 (2)) | the layout still says `"part": "tab", "state": "selected"`. The tool takes the rivets off by code: the face inside each cap (all that lies inside the dark line of the frame, less the rim line) is replaced, row for row, by the plate's own plain run; frame, rim line and chamfers are the painted ones. Named in `rules.json` `stand_ins` (`"how": "no_rivets"`). Each screen that draws it gets the note `STAND-IN` and `stand_ins_used` in the measures file; the command line prints a `STAND-IN` line (not with `--quiet`). When the kit's plate without rivets is in `parts/`, take the line out of `rules.json`, or give the piece `"rivets": false` in `parts.json` |
| `plate_run_from` in `rules.json` (L16 (b)) | `"ends"` (now): a plate shorter than its run takes the run's two ends, so each cap meets the pixels it was painted beside; the two pieces meet at the middle of the plate, faded into each other over a quarter of the plate's height. `"centre"`: the way before (the middle of the run), which put a hard edge at each cap where the run is not plain to its very ends. Nothing is stretched either way. A use longer than the run is laid as before (G22 ways) |
| each line takes the whole gradient (L16 (a)) | a layered text (gold, red, cream, grey, cut-in, white) on two lines or more: every line takes the whole gradient of its treatment (the fill is one line high and repeats down the block). One line is drawn as before. Check `each line takes the whole gradient`: the face colour of the first line against the last, at most 30 of 255 apart in one channel (`rules.json` `line_face_max_step`, PROPOSAL; MEASURED 8 at most the new way, 56 at least the old). `"fill_per_line": false` on a treatment in `styles.json` gives the old way (used by the proof only). `line_faces` in the measures file holds the two colours |
| `LOOK` (L14) | a picture (`"picture"`) drawn at more than 1.00 times its own pixels (the piece shown, at the picture's px per pt) gets the note `LOOK: picture drawn above its own pixels` with the file, its size, the size drawn and the factor. The command line prints it as a `LOOK` line, with `--quiet` too. It is not a miss |
| an icon beside words that may wrap (L17) | icon and words are one group: the words' box is drawn in to its widest line, and the row's `align` (centre, left, right) places icon and words together. It holds for one line too where `lines` is 2 or more (or the text grows with Text size). `width` of such a text in the measures file is now the width of the group, not of the room |
| `ink`, `group` on each text in the measures file | left and right edge (pt from the screen's left) of the letters, and of the letters with the icon beside them |
| a badge (L2a) | every badge grows with Text size, and its plate with it: give its words a style that grows, or `"scales": true`. The tool does not grow a plate by itself; the layout gives the box at each Text size |
| `note` on an element, `notes` at the top of the file | now copied into the measures file and its `Notes (not misses)` table as the note `note of the layout`, with the element's name (or `screen`). They were taken but not copied before 3:30 AM MT (found by `/root/layout_library_builder`) |
