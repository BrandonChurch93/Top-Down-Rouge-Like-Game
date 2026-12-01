# SCHEMA: what a layout file may say

Owner: `/root/compose_tool_builder`. Written Nov 30, 2026, 1:27 AM MT, as the contract for the layout library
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
| `rotate` | degrees clockwise about the box's centre. Every check reads a turned element by the upright box around its turned corners; the fit of its words is read with the turn taken off (the rows at this file's end) | `"rotate": 180` |
| `flip` | `"h"` or `"v"`: mirrored | `"flip": "h"` |
| `effect` | a named glow or shadow from `styles.json` `effects`: `glow_gold`, `glow_gold_soft`, `plate_shadow`, `panel_shadow`, `glow_cyan`, `glow_red` | `"effect": "plate_shadow"` |
| `source` | where the box comes from in the plan; copied into the measures | `"source": "SCREENS-menus.md line 541"` |
| `children` | elements inside this one | |
| `as_label` | on a child: `true` marks its words as part of its parent's label (since 4:52 AM MT, Dec 1, 2026; P2C-47, the row at this file's end). Under a state of the parent that gives the dead label (`disabled`, `locked`, `used up`) the child's words are drawn as the parent's own label is: clear of the grey, in the dead label's colour | `"as_label": true` |

An element with only `box` and `children` is a group.

### 2.2 What an element draws (any mix; drawn in this order: fill or shape, picture, part, icon and text, children)

Fill and plain shapes by code:

| key | meaning | example |
|---|---|---|
| `fill` | a CSS colour or gradient that fills the box (or the shape) | `"fill": "rgba(6,5,3,0.6)"` |
| `shape` | `rect` (default when there is a `fill`, `stroke` or `radius`), `ellipse`, `ring`, `line` | `"shape": "ellipse"` |
| `radius` | corner radius of a `rect`; also rounds a picture | `"radius": 6` |
| `cut` | the four corners of a `rect` cut at 45 degrees, this many pt in from each corner (since 12:07 AM MT, Dec 1, 2026; ruling 25 (d)); for fill, line, inner shadow and a picture; on a `part` it cuts the part's focus ring and nothing else (since 1:27 AM MT, Dec 1). Not with `radius` on one element (a MISS). See the rows at the end | `"cut": 3` |
| `stroke`, `stroke_w` | line colour and width. On `rect`, `ellipse` and `ring` the line is drawn inside the box, so the box is the outer edge. A `ring` is an ellipse with a line and no fill | `"shape": "ring", "stroke": "rgba(244,236,216,.65)", "stroke_w": 3` |
| `points` | for `line`: `[x1, y1, x2, y2]`; no `box`. `stroke_w` is its thickness, `dash` (`[on, off]`) makes it dashed, `cap` is `butt` or `round` | `{"shape": "line", "points": [20, 300, 373, 300], "stroke": "#c9a24a", "stroke_w": 1}` |
| `inner_shadow` | `true` or a number of pt: a dark soft edge inside the box | `"inner_shadow": 4` |

The touch stick of `LR-K8` is three elements: a `ring` (dark, 1 pt), a `ring` 1 pt inside it (cream, 3 pt, with
`"fill": "rgba(0,0,0,.10)"`), and an `ellipse` knob with a `stroke`. A bar fill is a `rect` with a gradient, or a
fill part with `amount` (below).

The dim layer (`LR-K2` (4)):

| key | meaning | example |
|---|---|---|
| `dim` | `true`: black at 60% over everything drawn before it, inside the box (behind a prompt over a menu). `"play"`: black 75%, over live play. `"panel"`: black 45%, behind a prompt over a run panel. `"victory"`: black 50%, Victory's ground over the field (P2-14). No blur (G2R-13 point 34; the rows at this file's end) | `{"name": "dim", "dim": true, "box": [0, 0, 393, 852], "bleed": true}` |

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
| `state` | one state or a list. A painted state of the part picks its piece (`tab`, `chip`: `unselected`, `selected`; `toggle.track`: `off`, `on`; `button.small`, `section.strip`, `badge`: `iron`, `gold`; `node`: `cleared`, `current`, `open`, `locked`; `pips`: `diamond filled`, `diamond empty`, `star filled`, `star empty`, `dot filled`, `dot empty`; `path.dash`: `travelled` (and `ahead` by code since 4:52 AM MT, Dec 1, 2026: the travelled dash through a filter; the row at this file's end); `card.frame.cosmetic`: `frame 1` to `frame 6`). A state by code changes the piece: `pressed`, `disabled`, `locked` (disabled plus the padlock), `focused`, `selected` (glow, on a part with no painted `selected`), `dimmed`. Also taken, as `styles.json` values that are PROPOSAL: `armed`, `used up`, `held`, `owned`, `ready`, `listening`, `error`, `at end` | `"state": ["selected", "focused"]` |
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
| `icon_filter` | a named treatment of the element's icon, from `styles.json` `icon_filters` (since 4:52 AM MT, Dec 1, 2026; P2C-47, the row at this file's end). `"dim"`: the grey coin stack before Gold lost. A name that is not there stops the tool (exit 2) | `"icon_filter": "dim"` |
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
| `break` | where words that wrap are broken (since 3:36 AM MT, Dec 1, 2026; the row at this file's end). `"sentence"`: at a sentence end (P2-57). `"hl"`: before the `hl` words that end the text (P2C-31). `"dot"`: at the separator dot, which is then not drawn (P2C-50 (f), since 4:52 AM MT, Dec 1, 2026). Without the key: the breaker's lines; since 4:52 AM MT, Dec 1, 2026 a separator dot at which a line would end or begin is not drawn, with the key or without (P2C-61 (g), the row at this file's end) | `"break": "sentence"` |
| `fixed_size` | `true`: these words do not grow with `--text-scale` (PROPOSAL: only for words that are part of a picture, such as a number on a map node) | `"fixed_size": true` |

One element holds one text. A line in two styles is two elements.

### 2.3 A list that scrolls

```json
{"name": "stock list", "clip": true, "box": [16, 416, 361, 266], "content_h": 640, "scroll": 120,
 "children": [ {"name": "row 1", "role": "row", "part": "plate.row", "box": [0, 0, 349, 64]}, ... ]}
```

| key | meaning |
|---|---|
| `clip` | `true`: children are cut at this box, on all four sides. `"y"`: cut at the box's top and foot only, so a tile's rim, focus ring and glow are drawn whole to the left and right (P2-52; a list that scrolls up and down). `"x"`: cut at the two sides only (a row that scrolls sideways). Since 1:27 AM MT, Dec 1, 2026; the rows at this file's end |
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
| `pause` | 48 by 48 on the phones, 64 by 64 on the iPad (P2-44, `hud 7` pick (c)), at the shape's Pause box | 76 by 76 | the box | `button.iconbox` | `{"role": "pause", "part": "button.iconbox", "box": [329, 60, 48, 48], "icon": "icon.pause", "icon_h": 24}` |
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

`style` names one of these (`styles.json`). Since G2R-13 point 6 (11:14 PM MT, Nov 30, 2026) every style is in Vollkorn: one voice. Noto Sans stays in the tool only as the fallback behind it, for a sign Vollkorn does not have.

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
| `label` | Vollkorn Bold | light | row labels on dark |
| `text` | Vollkorn Medium (500) | light | running text of more than one line on dark (G2R-13 point 6) |
| `ink_running` | Vollkorn SemiBold (600) | dark ink | running text of more than one line on parchment (PROPOSAL: the weight) |
| `small` | Vollkorn Bold | light | help lines and small text on dark |
| `small_dim` | Vollkorn Bold | dimmer light | second-rank small text on dark |
| `small_bold` | Vollkorn Bold | light | small labels on dark |
| `small_gold` | Vollkorn Bold | gold | small marks on dark |
| `badge_gold` | Vollkorn Bold | the painted gold of a badge's word, `#faf13e` | the gold word on a dark badge (since Dec 1, 2026) |
| `hud_clock_outline` | Vollkorn Bold | cream with a dark outline all round | the HUD's bare clock (P2-15, `hud 3`); read against its own outline (the rows at this file's end) |
| `hud_count_outline` | Vollkorn Bold | the gold of `small_gold` with the same dark outline | the count of level-ups waiting on the seal's face (P2C-23 (b)); read against its own outline |
| `small_good` | Vollkorn Bold | green | a gain on dark |
| `small_danger` | Vollkorn Bold | pale red | a warning on dark |
| `small_cyan` | Vollkorn Bold | cyan | experience on dark |
| `ink_name` | Vollkorn Bold | dark ink | names on parchment |
| `ink_text` | Vollkorn Bold | dark ink | text on parchment |
| `ink_tag` | Vollkorn Bold | soft ink | tags on parchment |
| `ink_danger` | Vollkorn Bold | dark red ink | a warning on parchment |
| `ink_good` | Vollkorn Bold | dark green ink | a gain on parchment |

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
| Pause box | a `pause` is not at: upright x 329 to 377, y 60 to 108; sideways x 745 to 793, y 12 to 60; iPad x 950 to 1014, y 37 to 101; computer x 1825 to 1901, y 61 to 137 (P2-44, `hud 7` pick (c): the box grew to the left and down from its top right corner) |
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
| `scrollbar_w`, `gap_min`, `touch_min`, `text_min`, `cap_min`, `label_min`, `display_face_min`, `large_text` | scroll bar width; smallest gap; smallest touch rectangle; smallest text; smallest capital height; smallest label; `display_face_min` is no longer read by the tool (G2R-13: the check fell; `dk/shapes.py` still reads it); from this size the contrast floor is 3 to 1 |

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
in the drawn size. Since 2:25 AM MT, Dec 1, 2026 (P2C-32) the ring of an element that has `children` is drawn
under them: after the element's own picture and label, before its children (the row at this file's end). An unknown state on a part is an error (exit 2).

Checks added or made sharper (section 7 holds for the rest). The name is the one in the MISS line:

| check name | MISS when |
|---|---|
| `text inside its box` | also: a one-line text whose line (1.2 times its size, or its `line_height`) is taller than its box |
| `contrast of text` | words inside a disabled or locked control are judged at 3 to 1, like its label (PROPOSAL). Letters that cannot be told from their ground measure about 1 to 1 and miss, unless a later element covers them (then a NOTE) |
| `words by key` | the key or the name id is unknown, or a blank is left unfilled |
| `words equal their key` | `text` is given beside a key and differs from the key's filled words |
| `small text is Noto Sans` | fell with G2R-13 point 6 (11:14 PM MT, Nov 30, 2026): the tool no longer has this check |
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
| `"kind": "ramp"` with `"top"`, `"bottom"`, `"gloss"` (`#RRGGBB`) | G22 way 5: a bar fill made by code, no picture. A ramp from top to bottom and a gloss line in the top third (`gloss_at` 0.22, `gloss_h` 0.12 of the height, `gloss_strength` 0.85; PROPOSAL). `"amount"` on the element is its share of the box from the left, as before. With `"flat": true` (since 3:36 AM MT, Dec 1, 2026; P2C-41 (g), the row at this file's end) the fill is flat bands in place of a ramp |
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
| check `tab label stands clear of its plate ends` (L15 (1)) | on every tab with a part and a label, in every state: the label (its icon too), as drawn, stands at least 16 pt from the plate's left edge and from its right edge. MISS under that. `rules.json` `tab_label_inset_pt`: 16; on the computer times the shape's scale, 22.4 px (PROPOSAL). The same 16 is the default `pad` of a tab and the room used by `tab widths in one row` when it asks whether every label fits an equal width (it was 8). Since G2R-13 the least is `S.pad_s`, 8 (computer 11): the rows at this file's end |
| a tab row at 14 or 13 pt (L15 (3c)). FELL with G2R-13 (the rows at this file's end: 18 then 15 on the phones, one size for a set) | a tab's label is 15 pt or more, or the whole row is at 14 pt, or at 13 pt: one size on every tab of the row, never one tab alone, never under 13. `rules.json` `tab_label_sizes_pt`: [15, 14, 13] (computer: times the scale, 21, 19.6, 18.2 px, PROPOSAL). A row at 14 or 13 passes, gets the note `tab row at a smaller label size`, and is listed in the measures. Checks: `tab label size in one row` (mixed sizes, or one tab alone) and `label size` (under 13). The tool does not test that 15 pt was tried first: that order is the library's |
| `tab_rows` in the measures file | one entry for each row of tabs: `tabs` (names, left to right), `label_size`, `widths` |
| STAND-IN: the selected tab without rivets (L15 (2)) | the layout still says `"part": "tab", "state": "selected"`. The tool takes the rivets off by code: the face inside each cap (all that lies inside the dark line of the frame, less the rim line) is replaced, row for row, by the plate's own plain run; frame, rim line and chamfers are the painted ones. Named in `rules.json` `stand_ins` (`"how": "no_rivets"`). Each screen that draws it gets the note `STAND-IN` and `stand_ins_used` in the measures file; the command line prints a `STAND-IN` line (not with `--quiet`). When the kit's plate without rivets is in `parts/`, take the line out of `rules.json`, or give the piece `"rivets": false` in `parts.json` |
| `plate_run_from` in `rules.json` (L16 (b)) | `"ends"` (now): a plate shorter than its run takes the run's two ends, so each cap meets the pixels it was painted beside; the two pieces meet at the middle of the plate, faded into each other over a quarter of the plate's height. `"centre"`: the way before (the middle of the run), which put a hard edge at each cap where the run is not plain to its very ends. Nothing is stretched either way. A use longer than the run is laid as before (G22 ways) |
| each line takes the whole gradient (L16 (a)) | a layered text (gold, red, cream, grey, cut-in, white) on two lines or more: every line takes the whole gradient of its treatment (the fill is one line high and repeats down the block). One line is drawn as before. Check `each line takes the whole gradient`: the face colour of the first line against the last, at most 30 of 255 apart in one channel (`rules.json` `line_face_max_step`, PROPOSAL; MEASURED 8 at most the new way, 56 at least the old). `"fill_per_line": false` on a treatment in `styles.json` gives the old way (used by the proof only). `line_faces` in the measures file holds the two colours |
| `LOOK` (L14) | a picture (`"picture"`) drawn at more than 1.00 times its own pixels (the piece shown, at the picture's px per pt) gets the note `LOOK: picture drawn above its own pixels` with the file, its size, the size drawn and the factor. The command line prints it as a `LOOK` line, with `--quiet` too. It is not a miss |
| an icon beside words that may wrap (L17) | icon and words are one group: the words' box is drawn in to its widest line, and the row's `align` (centre, left, right) places icon and words together. It holds for one line too where `lines` is 2 or more (or the text grows with Text size). `width` of such a text in the measures file is now the width of the group, not of the room |
| `ink`, `group` on each text in the measures file | left and right edge (pt from the screen's left) of the letters, and of the letters with the icon beside them |
| a badge (L2a) | every badge grows with Text size, and its plate with it: give its words a style that grows, or `"scales": true`. The tool does not grow a plate by itself; the layout gives the box at each Text size |
| `note` on an element, `notes` at the top of the file | now copied into the measures file and its `Notes (not misses)` table as the note `note of the layout`, with the element's name (or `screen`). They were taken but not copied before 3:30 AM MT (found by `/root/layout_library_builder`) |

Added 3:49 PM MT, Nov 30 (KIT-RULINGS-2 KG6, KP42, KG7; planned additions told to `/root/layout_library_builder` and `/root` at 12:33 PM MT). No layout key is new and none is gone. No picture changes: MEASURED, `proof/check_kg6.py`.

| what | meaning |
|---|---|
| `"floor_inset_pt"`, `"inner_shadow_pt"` on a frame in `parts.json` (KG6) | the frame's own design numbers, in pt: how far the floor behind the frame is drawn in from the frame's outer edge, and how wide the shadow inside the frame is. They are no longer worked out from the slice, so a slice fitted again moves neither. A number, or a map by shape (`{"upright_phone": 2.166667, "sideways_phone": 2.166667, "ipad": 2.25, "computer": 2.0}`) where the shapes differ. On the computer the number is taken as px, one for one, like the slice band. A frame that has a floor (`floor` or `floor_fill`) and no numbers stops the tool with exit 2 and a line that names the part. `"floor_inset"` (the old share of the band) is not read any more |
| the numbers today | STATED in `parts.template.json` and `parts/parts.json`: `panel.frame` 10.5 and 31.5 (KG6). Every other frame carries what the old rule gave (0.4 of the band, or its `floor_inset`, and 0.9 of the band), so that no picture changes today: PROPOSAL until the kit rules each. `slot` alone has a map by shape, because its 4.48 pt band was rounded to whole px on each shape |
| a frame drawn thinner than its band | where an element gives `slice_pt`, or the box is under two corners and the corners are drawn smaller, the two numbers are scaled with the band, as before |
| `"status"` on every entry of `parts.json` (KP42) | `passed`, `fault` (with `"fault"`: the fault in plain words), `not judged`, or `placeholder` (no painted part yet; today's value for every picture). Any other word stops the tool with exit 2. An entry with no `status` is `placeholder` if it says `"placeholder": true`, else `not judged`: nothing is read as passed that does not say so. An icon drawn as a plain mark (no picture) counts as `placeholder`. A state or a copy (`copy_of`) has the status of the piece it is made from unless it gives its own |
| `parts` in the measures file | one row for each kit part the layout used: `id`, `status`, `fault` (when it has one), `uses` (how many times drawn), `narrowest` and `widest` (`[w, h]` of the box it is drawn in, in the layout's own unit: pt, px on the computer). `uses`, `narrowest` and `widest` are there for every part drawn by a `part` key (a plate, a frame, a fill, a piece); an icon or a floor has none |
| `parts_not_passed` in the measures file | the ids of the rows whose status is not `passed`. `parts_used` and `placeholders_used` stay as they were |
| note `parts not passed` | one line on every layout that uses a part that is not passed: `<n> kit parts used, <m> not passed: fault: <id> (<its words>), ...; not judged: ...; placeholder: ...`. It takes the place of the note `placeholder parts used`. The measures page has the table `Kit parts (KP42)` |
| the board's foot | one line under the four shapes: how many kit parts the screen uses over its shapes, how many are not passed, and their names by status. `board.py` prints the same line before its last line (the path of the board). Measures written before this change have no `parts`; the foot says so and `--fresh` draws them again |
| `python3 load_kit.py <folder>` | takes the kit's pieces in. Reads the status file `<folder>/kit_parts_status.json` (else `<folder>/kit_parts.json`) and the pictures beside it, maps each piece to a part name of this tool, names the picture where it lies in `parts.json`, by its whole path, and copies nothing (changed 5:40 PM MT, RULINGS-G2 G2R-2 point 2: before that it copied, and `--point` was the flag for no copy; `--copy` now copies, `--point` is still taken), fits it with `parts_json.py`, sets `status` and `fault`, and takes `"placeholder"` off. Prints every part of this tool with no piece and every piece with no part. `--to DIR` loads into another parts folder; `--dry-run` writes nothing; `--map piece=part`; `--status-lines FILE`; `--report FILE`. Exit 0: loaded, every piece has a part and a picture. Exit 1: loaded, and a piece has no part, no picture or no known status. Exit 2: nothing written. The kit's folder landed in the repo on Nov 30 (`references/kit/parts/`, 86 pieces of 64 parts, `kit_parts_status.json` revision 2): its form is read (`"parts": {id: {piece: {"file", "status", "words"}}}`; `words` are the fault's words), and the two forms written before it landed still are; the top of `load_kit.py` says each. The kit list for `parts_json.py` is `kit_parts.json` beside the folder (`--kit-list`). Where `kit_parts_measured.json` lies beside the status file, the report has one more table: the kit's own measures (kind, stock cut, second cut, band) beside how this tool fitted each piece, and what differs. Until 5:40 PM MT the kit's numbers were told and not used; they are used now (RULINGS-G2 G2R-2 point 3, the block below) |
| `"emblem": true` on `panel.crest` in `parts.json` (KG7) | the seal is painted blank and the emblem is laid by code as a press. The tool reads one icon, by the name `icon.emblem`: an entry `icon.emblem` in `parts.json` with a picture (`icon.emblem.png` or `icon.emblem.webp` in the kit folder; `parts.template.json` has the entry). The picture's clear ground gives the shape (a picture with no clear ground: its dark ink). The shape is drawn in the wax colour made darker, with a thin light edge on its lower right. Off until the icon is there: the crest is drawn as painted and the layout gets the note `emblem not laid`. Laid: the note `emblem pressed by code (KG7)` with the place and the three colours, and `icon.emblem` is listed among the parts used |
| `"emblem": {"at": [x, y], "size": s, "of_seal": f, "icon": "<id>"}` | all optional. `at`: the seal's centre as shares of the piece's width and height; `size`: the seal's width as a share of the piece's height. With neither, the seal is found as the largest crimson patch of the piece (PROPOSAL; UNKNOWN on the painted crest). `of_seal`: the emblem's size as a share of the seal's width. `icon`: another icon id |
| `emblem` in `styles.json` | `of_seal` 0.56, `darken` 0.62, `alpha` 0.9, `edge_light` 0.45, `edge_alpha` 0.75, `edge_of_size` 0.03. Every value is a PROPOSAL start value: the ruling gives no numbers |
| the standing crest | `parts/panel.crest.webp` is the pilot's cut, whose seal has a star painted on it, so its entry does not ask for the emblem. The template does, for the kit's blank seal: `parts_json.py` and `load_kit.py` write `"emblem": true` when the kit's crest comes in |

Added 3:49 PM MT, Nov 30 (a fault of the tool shown by the writers' run: found by the Saves writer, told by `/root/layout_library_builder` at 1:56 PM MT). Nothing in a layout changes.

| check | what it holds |
|---|---|
| `words inside the piece they are on` | a part of kind `piece` is scaled whole into its box, so it can be drawn narrower than the box (`cap.small`, 144 by 96, in a box 86 by 28 pt is drawn 42 wide). Words on the same element are set in the box. The check holds the words, as drawn, inside the piece as drawn, with 0.5 of slack: MISS where they are over its left or right edge. Not tested: a turned element, words that are not seen, words in a child element. PROPOSAL (a miss, not a note): a word that hangs out of its plate is a fault of the screen. MEASURED before it went in: of the 1797 texts on a piece in the 2036 measures files in `out/` at 1:59 PM MT, none is wider than its piece as drawn |
| a text wholly under a later panel, with another text across it | found by the Pause writer, told by `/root/layout_library_builder` at 2:35 PM MT, and by the Title writer (a tooltip over the UPGRADES button, 3:38 PM MT). A text whose letters cannot be told from the ground, with a later element over its middle, is listed as `covered by "<name>", drawn later` (note `contrast not measured`) and is not held to the contrast rule: that was so before. It failed where a text of the covering panel lay across the hidden one: the render without any text differs there by the other text's letters, so the hidden text was read as seen, at 1.0 to 1. Now, for a text that another text crosses and that has a later element over its middle, the screen is drawn once more without that one text; if nothing changes where its letters are, it is covered. A text that is seen and is poor in contrast still misses (`proof/wrong_crossed_text_seen.json`); the right case is `proof/right_covered_text_upright_phone.json`, which the tool before the change misses (MEASURED) |

Added 5:40 PM MT, Nov 30 (RULINGS-G2 G2R-2; told to `/root/layout_library_builder` and `/root` at 4:41 PM MT before it was written here). No layout key is new and none is gone; every call a layout uses still works.

| what | meaning |
|---|---|
| `parts/` holds the kit's pieces (point 1) | `load_kit.py` took the kit's 86 pieces in at 5:40 PM MT. `parts/parts.json` names each picture where it lies in the repo (`references/kit/parts/`); none is copied (COMMON line 30). The parts with no piece keep their stand-in picture and `"status": "placeholder"`. What changed size or kind: `proof/REAL-PIECES.md`; how each was fitted: `proof/KIT-LOADED.md`. The stand-in parts are kept in `proof/standin_parts/` for the proofs (`--parts proof/standin_parts` draws with them) |
| `"fixed": true` on a part of kind `piece` (point 3) | the kit's fixed pieces: `slot`, `well.art`, `button.iconbox`, `frame.ready`, `toggle.track.off`, `toggle.track.on`. Each is laid whole, scaled as one picture and centred in its box, never cut and never stretched. It has no caps, no slice, and no floor is drawn behind it (the piece has its own painted floor: MEASURED on `slot`, its centre is solid). A frame line therefore scales with the piece. Proof: `proof/check_fixed_shape.py` |
| MISS `fixed piece at its own shape` | a fixed piece in a box whose shape (wide to high) is more than 2% off the piece's own. The piece is still drawn, whole, centred in the box. Shapes: `slot` 1 to 1, `button.iconbox` 1 to 1, `frame.ready` 1.017 to 1, `well.art` 1.044 to 1 (564 by 540 px), toggle track 1.995 to 1 (395 by 198 px). The 2% is `rules.json` `fixed_piece_shape_tolerance`: a PROPOSAL of the tool builder, the ruling gives no number |
| the kit's own measures (point 3) | `load_kit.py` takes caps, corners and kinds from the kit's `kit_parts_measured.json`: for a plate the second cut where the kit names one, else the stock cut; for a frame the kit's corners (per side the larger of its two corners), else its runs; since 5:48 PM MT, where the kit's run begins further in than the corner number (by no more than half of it), the slice is where the run begins (PROPOSAL; MEASURED on `panel.frame`: a mark at every join otherwise; six frames, listed in `README.md`). No layout key changes. Where the kit gives no number this tool's own fit stays (`scroll.track`, `scroll.thumb`). `--own-fit` keeps this tool's own fit for every piece |
| the scale a frame is drawn at | `slice_pt` = the frame's top slice in px over the kit list's `px_per_pt` for that piece, so the frame is drawn at the scale it was painted for. PROPOSAL of the tool builder (not ruled). `--keep-scale` keeps the stand-in's scale |
| `python3 load_kit.py <folder>` | now points at each piece where it lies (the default; G2R-2 point 2). `--copy` copies the pictures into the parts folder. `--point` is still taken and does nothing |
| locked plus selected (point 5) | a part that is `locked` and also `selected` (or has a glow of its own: a state with a glow, or `"effect": "glow_..."`): the glow is drawn at full strength outside the locked filter, and the filter greys the content only (the part, its floor, its label, its children). The focus ring is outside the filter, as before. `styles.json` `states.locked.glow_outside`. `locked` alone and `selected` alone draw as before (MEASURED, `proof/check_locked_glow.py`, picture `out/proof/locked_glow.webp`). A frame's glow also falls inwards over its floor, as it does on a selected part that is not locked. `disabled` and `used up` are not changed: not ruled |
| the browser's time limit (points 8 and 9) | `compose.py` composes in a child process. A layout that takes longer than `rules.json` `browser_limit_s` (120 s: three times the slowest good render under load, 15.0 s, is 45 s, and the ruling says not under 120) ends the child and its browser; the run starts again from that layout, once, and says so on stderr. A second stop on the same layout ends the run with exit 2 and `ERROR the browser did not answer within 120 s, twice: <layout file> was not composed, nor the <n> layouts after it`. Exit codes and printed lines are otherwise as before. `DK_COMPOSE_LIMIT=<seconds>` sets another limit for one run |
| `DK_PARTS` | the parts folder when `--parts` is not given (default `parts/`). The proofs set it to `proof/standin_parts` |
| the seal finder (point 7) | the seal of `panel.crest` is found as the largest round patch of wax (red at least 2.6 times green and blue, `styles.json` `emblem.wax_ratio`, a PROPOSAL), not as the largest crimson patch: on the kit's blank crest the red shade of the gold leaves joined the wax and the press landed on the leaves (MEASURED, `proof/check_seal.py`: centre found at x 662 of 1628 px before, x 811 now; the seal is painted in the middle). The emblem stays off until `icon.emblem` is in `parts.json` |

Added 9:16 PM MT, Nov 30 (RULINGS-G2 G2R-5 points 3 and 6, and G2R-8; told to `/root/layout_library_builder` and `/root` at 7:35 PM MT before it was written here). One layout key is new (`well`); none is gone; every call a layout uses still works.

| what | meaning |
|---|---|
| `"clear_from": [left, right]` on a plate in `parts.json` (G2R-5 point 3) | where the art of the plate's two ends stops in the rows its content stands in: px in from the left end and px in from the right end of the picture. On a button these are the inner edges of its rivets. MEASURED by `load_kit.py` on each piece (rows 40% to 60% of the height; a column counts where it differs from the plain run's median colour by more than 45 over the three channels), listed in `proof/KIT-LOADED.md`. In pt: px times the plate's height in pt, over the picture's height. `button.gold` [84, 83], `button.iron` [76, 75], the small buttons [22, 22]. `caps` stays what it was: the slice, not the room of a word |
| MISS `button content clear of its rivets, pt` or `px` | on the roles `primary`, `secondary` and `small`, where the plate has `clear_from`: the whole content of the button (icon and word together, the letters as drawn) must stand between the two numbers, with 1 px of the picture or more to each. Content that touches or lies over a rivet is a MISS. The 8 pt of air to the rivet is the library's rule, not this check |
| note `label runs onto the ends of its plate` | on any other plate with `clear_from` (a chip, a tab): the same measure, told and not failed (PROPOSAL of the tool builder: the ruling names buttons). On a plate with no `clear_from` (a stand-in) the note is as before, by `caps` |
| `"well": true` on an element (G2R-8) | a bar fill cut to the shape of its track's well. The element is a child of the track, its part is a fill made by code (`bar.fill.red`, `.gold`, `.cyan`), and it has no `box` (or the track's whole box): `{"part": "bar.fill.red", "well": true, "amount": 0.6}`. `amount` runs over the well from tip to tip: 0 at the left tip, 1 at the right tip, points included; the leading edge is cut upright. Anywhere else the key stops the tool with a sentence (exit 2) |
| how the well is found | read on the track's own picture: the dark floor around the middle of the plain run (no lighter than it by more than 30 of 255, a PROPOSAL), as far as it runs unbroken into the two ends. The rim and its lines stay outside |
| `"well": [left, top, right, bottom]` on a bar track in `parts.json` | the same well's own bounds, for the library's marks: px in from each side of the picture. For a track w pt wide and h pt high, with s = h over the picture's height: the well runs from left * s to w - right * s. A track shorter than its two ends is not drawn smaller, each end is cut at the middle; the same sum holds. The stand-in parts have no such field |
| note `full bar not filled to the ends of its well` | a fill at amount 1 laid the old way (a box inside the track, no `well`): the points of the well stay dark. The picture is drawn as before |
| note `well of the track not read` | the track's picture has no dark floor closed in by a rim; the fill is laid as a plain rectangle, an eighth of the height in from every side |
| the fill's row in the measures `parts` | as before (`id`, `uses`, `narrowest`, `widest`); with `well` the size is the filled size: the well's length times `amount`, by the well's height |
| a control's own piece on a whole point | a control whose part is one picture (a seal) is moved to a whole point of the page, by half a point at most, only where the browser then draws it a point larger. Fault shown by the Land view writer's run (a 52 pt seal on a half point read 51). A piece drawn as large as it can be stays where it was |

Added 10:22 PM MT, Nov 30 (the lead's job D of 9:21 PM MT, and a fault found by the Codex writer at 9:50 PM MT; told to `/root/layout_library_builder` at 9:26 PM MT and to `/root` at 9:22 PM MT before it was written here). No layout key is new and none is gone; every call a layout uses still works; no picture changes.

| what | meaning |
|---|---|
| note `piece drawn larger than its pixels` (the lead's job D, 9:21 PM MT) | a kit picture drawn at more device px than it has, along the axis the tool scales it by: a plate by its height, a frame by its band (corners and edges), a floor by its tile (`px_per_pt` of the floor against the shape's), any other piece whole, fitted in its box. Device px = pt times `px_per_pt` of the shape in `rules.json` (phones 3, iPad 2, computer 1). One note per piece per page, for its largest draw, with the piece, the drawn size and the factor. Never a MISS. A piece made by code and a placeholder get none. Told when the factor, rounded to two places, is over 1.00 (PROPOSAL of the tool builder: a hair of rounding is not a stretch) |
| `stretched` in the measures | the rows behind those notes, largest factor first: `id`, `factor`, `drawn` [w, h], `axis` (`height`, `band`, `tile`, `whole`), `drawn_px`, `source_px`, `element`, `draws` (times the piece is drawn on the page), `over` (how many of them are over 1.00). An empty list when nothing is over. The `.md` shows them under `## Kit pieces drawn larger than their pixels` |
| the table of a run | at the end of a run that has such pieces the tool prints one table: piece, largest factor, the drawn size there, the layout it is in |
| `python3 compose.py <folders> --stretched` | draws nothing (no slot needed): reads every `*_measures.json` in the folders and prints the same table over all of them, and how many files were made before the tool wrote `stretched` |
| MISS `words inside the design box` on words with no height | words the browser reports 0 pt wide or 0 pt high (an art picture's placeholder word `ART:` squeezed out of its box at Text size 150%) are not tested against the design box: there is nothing drawn to be outside it. Before, only the width was looked at, and such a word gave a false MISS. Words with a width and a height are tested as before |
| `"seat": true` on a plate element (G2R-10 points 3 (ii), 5 and 7) | the plate is drawn without its trailing (right) rivet, so a key cap or controller cap may stand in the rivet's place. Only a part that has `seat` in `parts.json` may take it (`button.iron`; since 11:34 PM MT, Nov 30, 2026 `button.gold` too, by the corrections' third list, point 17 (g)); any other stops the tool with a sentence, exit 2. Not with `amount` or `flip`. The leading end is unchanged. In the tool since 10:34 PM MT, Nov 30, 2026 (ticket 163); told to `/root/layout_library_builder` and `/root/level_up_layout_writer` at 8:19 PM MT as coming |
| `"seat": [outer, inner, top, bottom]` on a plate in `parts.json` | the trailing rivet's box, MEASURED by `load_kit.py` on the piece: px in from the right end of the picture to the rivet's outer edge and to its inner edge; px down from the top to its first row and to the row after its last. The box is filled from the plain run beside it, at every state the tool lays on the plate |
| note `trailing rivet not drawn (STAND-IN)` | on every seated plate: the end without its rivet is made by the tool from the plain run, not painted. The painted end is asked of the reference chat |
| the rivet check on a seated plate | `button content clear of its rivets` ends the run at the rivet's outer edge (`seat` outer) on the trailing side instead of `clear_from` right. From this change on the check also reads the words and icons of a button's children (a tool's word, a cap's letter), on every button |
| G2R-13 Part 1, the first group, in the tool since 11:14 PM MT, Nov 30, 2026 (ordered by the lead at 10:25 PM, with the corrections of 10:36 PM and G2R-13a of 10:41 PM) | the rows below. Proof: `python3 proof/check_g13.py`, `out/proof/G13.md` |
| one voice (point 6) | every style of `styles.json` is on the display face, Vollkorn. The eleven `small*` and `ink_*` styles that were Noto Sans are Vollkorn Bold 700; `label` is 700. New styles: `text` (Vollkorn Medium 500, light: running text of more than one line on dark) and `ink_running` (600, ink: the same on parchment; PROPOSAL). `styles.json` `"fallback_face": true`: Noto Sans stands behind Vollkorn in the page for a sign Vollkorn lacks. The check `small text is Noto Sans` is gone |
| the ink (point 6) | the treatment `ink` was rgb(28, 20, 12), `#1c140c`; since 1:27 AM MT, Dec 1, 2026 it is rgb(7, 1, 0), `#070100` (G2R-13 Part 2; the rows at this file's end) |
| `"dim": true`, `"dim": "play"`, `"dim": "panel"` (point 34; corrections 15 and 16) | `true`: `styles.json` `dim_layer`, black 60%, behind a prompt over a menu. `"play"`: `dim_layer_play`, black 75%, over live play (Level up, Chest, Evolve, Pause). `"panel"`: `dim_layer_panel`, black 45%, behind a prompt over a run panel (the Banish prompt over the hand; the word is a PROPOSAL). No blur on any. The word after `"dim"` is the end of a `dim_layer_<word>` key of `styles.json`; any other word stops the tool, exit 2. A number in `"dim"` stops the tool, as before (to darken a picture use `"darken"`) |
| `"kind"` on a button (table 13; PROPOSAL of the tool builder, accepted by the lead at 10:36 PM MT) | optional, on an element of role `primary`, `secondary` or `small`: `hero`, `hero_title` (the Title's own hero), `second2`, `dock`, `tool`. The button's height is then tested against the kind's row of `rules.json` shape `kinds` in place of its role's, this size or more; the least width is tested only where the kind's row names one. An unknown kind, or a kind on another role, stops the tool, exit 2. The role still names the touch rectangle, the states and the rivet check. The kind is written into `controls` of the measures |
| the heights of table 13, pt (computer px), upright phone, sideways phone, iPad, computer | roles: `primary` 56, 52, 80, 102; `secondary` 52, 52, 68, 90; `small` 40, 40, 48, 72; `tab` 52, 52, 64, 75; `chip` 40, 40, 52, 52; `iconbox` 48, 48, 56, 76. Kinds: `hero` 64, 56, 88, 140; `hero_title` 86, 64, 100, 162; `second2` 72, 60, 84, 118; `dock` 56, 52, 80, 96; `tool` 52, 52, 64, 76. Each is tested as this size or more: check `drawn size, pt` (`px` on the computer). `pause`, `row`, `field`, the toggle, the slider, the stepper and the seal are as before. A plate drawn higher than its pixels gets the note `piece drawn larger than its pixels`, not a MISS |
| a tab's label (points 14 and 17; corrections, point 13) | `rules.json` shape `tab_label`: `size` 18, 18, 26, 38 and `min` 15, 15, 18, 26. `label size`: MISS under the min. `tab label size in one row`: one size for a row, MISS on mixed sizes; a row under `size` and at the min or over passes with the note `tab row at a smaller label size`. `tab label size in one set`: every row of a set at one size, MISS otherwise (a set is the tabs of one parent group). No test from above. `rules.json` `label_steps` [1.0, 0.85, 0.72, 0.61] names the steps in that note only. `tab_label_sizes_pt` is gone |
| a tab's side room (point 17) | `tab label stands clear of its plate ends`: at least `rules.json` `tab_label_inset_pt` 8 (it was 16); on the computer the shape's `tab_label_inset`, 11. A tab with no `pad` gets this as its room. `tab widths in one row` still asks equal widths where every label fits with the full 16 beside it (`tab_label_room_pt`; computer 22.4) |
| a grid of tabs (corrections, point 13 (b)) | where a set has two rows or more, each with the same number of tabs, and the columns line up (x and width within 0.5), `tab widths in one row` reads each column by its widest label: the label plus the same padding. A set whose columns do not line up is read row by row, as before |
| `panel.frame` slice (point 43) | `parts.json` `panel.frame` `slice_pt` 29 (it was 25), set by `load_kit.py` `RULED_SLICE_PT`; its `floor_inset_pt` 10.5 and `inner_shadow_pt` 31.5 are unchanged |
| the computer's floor (G2R-13a point 6; the corrections' line on rows) | `rules.json` computer `text_min` 26 (it was 18) and `label_min` 26 (it was 21), the tab label's `min` 26: checks `text size, px` and `label size, px` MISS at 25. The floor of every text, not only of a label, is a PROPOSAL of the tool builder (STATED: `fine` on the computer is 26, the smallest role of table 7) |
| `--rules` and `$DK_RULES` | the rules file: `--rules`, else `$DK_RULES`, else `rules.json`. The tool's old proofs are laid by hand to the sizes before table 13 and run on `proof/rules_proof.json` (the new rules with those sizes); `proof/check_g13.py` runs on the live `rules.json` |
| G2R-13 Part 1, the second group, in the tool since 11:17 PM MT, Nov 30, 2026 | the two rows below. No layout key changes. Proof: `python3 proof/check_g13b.py`, `out/proof/G13B.md` |
| `rules.json` `text_grow_max` (point 11) | per shape, what a text may gain at Text size 125% and at 150%, in the shape's own unit: upright phone and sideways phone [4, 8] pt, iPad [5, 10] pt, computer [7.5, 15] px (since 11:29 PM MT; the corrections' third list, point 17 (b): `body` is 30 px there). A text that grows is drawn at size + min(size x (Text size - 1), cap). Without the key a text multiplies, as before. `dk/measure.py` `size_at` and `grow_cap` give the same number. A text that does not grow (`"scales": false`) is untouched. |
| `rules.json` `pair_last_word` (point 41) | `true`: in a centred text that wraps and has no icon, where the last word would stand alone on the last line, the last two words are kept together (a no-break space, placed by `dk/measure.py` `glue_last`, so the tool and the measure agree line for line). A text set left or right, a single line, a text with an icon: untouched. `false` or absent: as before |
| G2R-13 Part 1, corrections, third list, point 17, in the tool since 11:37 PM MT, Nov 30, 2026 | the three rows below, and the two edits above (`text_grow_max` on the computer, the seat on `button.gold`). No layout key changes |
| the seat on the gold tool face (point 17 (g)) | `"seat": true` works on `button.gold` as on `button.iron`. `parts.json` `button.gold` `"seat"`: [37, 83, 80, 129] px (on a plate 52 pt high the rivet is 9.52 to 21.37 pt in). Proof: `python3 proof/check_seat.py`, `out/proof/SEAT.md`, `out/proof/seat_tool_gold_upright_phone.webp` |
| a stepper higher than the standard (point 17 (c); asked by the layout library builder at 11:29 PM MT) | where a stepper's box is higher than `rules.json` `stepper.h`, each arrow keeps the standard size (0.4 of the standard height), its middle half a standard height in from the end and at half the plate's height; the value's room is the plate less two standard heights; the arrows' touch rectangles move with them. At the standard height or under: as before. Proof: `python3 proof/check_stepper.py`, `out/proof/STEPPER.md` |
| `slice_pt` on a frame element under the part's own (the lead's question of 11:24 PM MT; no change) | all four slices are drawn at `slice_pt` over the part's own `slice_pt`: corners and band scale together, and the part's `floor_inset_pt` and `inner_shadow_pt` are multiplied by the same factor (STATED: `compose.py` `frame()` and the lines after its call). `slice_pt` is the thickness of the slice (the corner cut), not of the painted band inside it: the kit's band per frame is in `proof/KIT-LOADED.md`, table "band px" |
| the cut corner (RULINGS-G2 G2R-13 Part 1, corrections, fourth list, point 25 (d); the lead's order of 11:54 PM MT, Nov 30, 2026), in the tool since 12:07 AM MT, Dec 1, 2026 | the rows below. One new element key, `cut`; nothing else changes. Proof: `python3 proof/check_cut.py`, `out/proof/CUT.md`, `out/proof/cut_upright_phone.webp` |
| `cut` | a number of pt (computer: px), 0 or more: the four corners of a `rect` cut at 45 degrees, that far in from each corner along both sides. `"cut": 3`. Honoured for `fill` (any CSS fill, a gradient too), for `stroke` (the line lies inside the box, as on a plain rect, and is `stroke_w` thick on the sides and across the cut), for `inner_shadow` (cut with the shape inside the line), and for a `picture` (its own corners, as `radius` rounds them). `cut` 0 is a plain rect. A `cut` of more than half the shorter side is drawn as half of it |
| `cut` and the box | the box, the touch rectangle and every check are those of the element without `cut` (MEASURED: the measures file with and without the key is the same). A `clip` on an element with `cut` still cuts its children by the box, not by the cut corners |
| `cut` with `focus` (PROPOSAL of the tool builder) | on an element with `cut`, the tool's focus ring is cut too: the same gold and dark lines at the same distances (`styles.json` `focus_ring`), each as thick across the cut as on the sides. Without `cut` the ring is as it was (round, `focus_ring.radius`). Since 1:27 AM MT, Dec 1, 2026 a `part` takes `cut` too: it cuts the part's focus ring the same way and nothing else (the part's picture is drawn as painted; MEASURED: the page out of focus is the same px for px) |
| `cut` with `radius` | a MISS: check `corner: cut or radius, not both` (exit 1). The cut is drawn |
| `cut` where it has no meaning | on `"shape"` `ellipse`, `ring` or `line`; below 0 or not a number; on an element with no `fill`, `stroke`, `inner_shadow`, `picture` or `part`: the tool stops, exit 2, and says why |
| a sign Vollkorn does not have (G2R-13 Part 1 point 6; the lead's word of 11:54 PM MT, Nov 30, 2026), in the tool since 12:07 AM MT, Dec 1, 2026 | two new notes in the measures file (`notes`; a note is not a miss). `sign drawn in the fallback face`: the text holds a sign its style's face does not have, and Noto Sans, the fallback (`styles.json` `"fallback_face": true`), has it; the note names each sign and its number. `LOOK: sign not in the face`: neither has it, or no fallback is set; the sign is drawn in a face of the machine or as an empty box. Read from the font files' own tables, not from the picture. Proof: `python3 proof/check_signs.py`, `out/proof/SIGNS.md` |
| under a dim layer (a fault mended at 12:41 AM MT, Dec 1, 2026; found by the Level up writer) | what lies wholly under a dim layer drawn after it is not live (no gap, no overlap is tested) and a text whose middle lies under one is not measured for contrast. This holds for every dim layer: `"dim": true`, `"play"` and `"panel"`. From 11:14 PM MT, Nov 30 until this time `"panel"` was left out by mistake. No layout key changes. Proof: `python3 proof/check_g13.py`, `out/proof/G13.md` |
| G2R-13 Part 2 (the lead's order of 1:13 AM MT and word of 1:15 AM MT, Dec 1, 2026), in the tool since 1:27 AM MT, Dec 1, 2026. Proof: `proof/check_p2.py`, `out/proof/P2.md` | the eight rows below. No key is taken away and no layout that passed is drawn otherwise (MEASURED: `proof/check_kg6.py`, 50 pictures, on the tool before the colours moved) |
| `"clip": "y"`, `"clip": "x"` (P2-52) | `"y"`: the region is cut at its top and its foot only; what hangs out to the left and right is drawn whole and is read whole (`vis`, the touch rectangle, gap, overlap, inside the design box). `"x"`: cut at the two sides only. `true`: all four sides, as before. In a `"y"` region `content_w` and `scroll_x` stop the tool (exit 2); in an `"x"` region `content_h`, `scroll` and `scrollbar` do. Any other word stops the tool. The module does not need to widen the box |
| a turned element (`rotate`; P2-56) | its box, its place, gap, overlap, inside the design box, touch size and contrast are read from the upright box around its turned corners (so a gap reads smaller than the true distance: stricter). The fit of a text that is turned, or stands in a turned element, is read with the turn taken off: `width`, `room_w`, `over_x`, `over_y`, `lines_used` are those of the same text flat (MEASURED at 8 and 20 degrees: the same to 0.05). Such a text carries `flat_box` and `flat_ink` in the measures; its `box`, `vis`, `ink` stay the turned read. `words inside the piece they are on` reads a turned piece too. A turned control is not ruled: it goes to the lead first |
| an outlined style (`styles.json` treatment with `"halo": true`; P2-15, `hud 3` (2)) | its letters are read against their own outline: the ground is what lies under the letters and around them out to `halo_min_em` of the type size (`rules.json`, 0.06, a working value and a PROPOSAL of the tool builder), with the faces of the letters taken off. Both the middle of that ground and its nearest tenth must reach the floor, so a hairline outline on grass is a MISS (MEASURED on grass `#6f9440` at 24 pt: 0.03 em in all gives 2.76 to 1; the style as it stands, 0.12 em in all, 15.61 to 1). The check line says `letters ... on their own outline`; a note `outline read as the ground` names the text |
| `hud_clock_outline` | the cream face of `heading` with a dark outline all round, 0.12 em wide in all (0.06 em outside the letter), no drop; colour `#0c0906`. From the HUD writer's read of the paintings (MEASURED by it, 1:44 AM MT, Dec 1: 0.05 to 0.057 em outside the letter on UI57-4_m2, UI57-2_m2 and UI57-1_m2; the dark at a median of `#130e00`); in `styles.json` since 1:49 AM MT. Until then 0.2 em, a working value |
| `ink` | `#070100`, rgb(7, 1, 0) (the paintings' ink is (4,0,0) to (7,1,0), MEASURED by the lead). Was `#1c140c`. Every `ink_*` style and `number_ink` take it |
| `badge_gold` | the painted gold word on a dark badge: Vollkorn Bold, `#faf13e` (the middle of the Level up writer's two reads, (251,240,62) and (249,242,62)), the 1 px black drop of `small_gold` |
| `"dim": "victory"` (P2-14, `victory_dim`) | black of 50%, no blur: Victory's ground over the sharp field. What lies under it is not live, as under every dim layer |
| the Pause box (P2-44, `hud 7` pick (c); P2-55) | `rules.json` `pause_box`: iPad `[950, 37, 64, 64]`, computer `[1825, 61, 76, 76]` (the top and the right edge kept; grown to the left and down); `sizes.pause` 64 by 64 and 76 by 76. The phones are unchanged. A Pause at the old box misses `Pause at its box` and `drawn size` from this time on |
| the focus ring and an element's `children` (P2C-32; asked by the layout library builder, 1:59 AM MT; the lead's word of 2:02 AM MT, Dec 1, 2026), in the tool since 2:25 AM MT, Dec 1, 2026. Proof: `proof/check_p2.py` section 8 | No key. The ring of an element in focus (`"focus": true`, the state `focused`) is drawn after the element's own picture and its label and before its `children`, in every kind of element (plain, `cut`, `part`, with a state or without). So a child that rides the edge (a badge, a key cap) is whole and lies over the ring. `paused stripes` and the padlock of `locked` stay over the children. An element with no children, or not in focus: the HTML is byte for byte what it was |
| `"break"` on a text (P2-57, P2C-31; the lead's word of 2:02 AM MT; `"hl"` asked by the lessons writer, 2:07 AM MT, Dec 1, 2026), in the tool since 3:36 AM MT, Dec 1, 2026. Proof: `proof/check_break.py`, `out/proof/BREAK.md` | `"break": "sentence"`: a notice of two lines breaks at a sentence end where each part holds one line; at the sentence end nearest the middle where there are three sentences; else the breaker's lines. `"break": "hl"`: a forced line end before the element's `hl` words where they end the text; the words before it break by the breaker; the `hl` words stand alone on the last line. Where the lines end is counted by `dk/measure.py` `broken` (the text tools builder's; the lint calls the same function, so the two agree by construction): the tool hands it the words, the style, the drawn size and the room, and writes its answer (a no-break space is glue, a line feed is a forced line end). Any other value stops the tool (exit 2). The key does nothing on words that do not wrap (`lines` 1 at Text size 100%): PROPOSAL of the tool builder, so one element serves every shape. Not made, with the note `break not made` in the measures: an element with an `icon` beside its words (the room of the words is not known before the icon is drawn; give the words their own element), and where `dk` cannot be loaded. The tool does not add lines: `lines` must allow what the break needs (three for the Found line at 125% on a phone), else `text room` misses as ever |
| `hud_count_outline` (P2C-23 (b), P2C-39 (e); the lead's order of 2:37 AM MT; asked by the HUD writer, 2:22 AM MT, Dec 1, 2026), in `styles.json` since 3:36 AM MT, Dec 1, 2026. Proof: `proof/check_p2.py` section 4b | treatment `outline_gold`: the outline of `hud_clock_outline` (0.12 em in all, `#0c0906`, `"halo": true`: read against its own outline) with a gold face. PROPOSAL of the tool builder: the face is the flat gold of `small_gold` and `number_gold`, `#f6c95a`, with no highlight (at 12 pt a gradient is two or three px high) |
| the two bars' fills as painted (P2C-41 (g) of `PART2-CORRECTIONS-2.md`: "The tool builder sets the fills"), in the tool, `parts.template.json` and `parts/parts.json` since 3:36 AM MT, Dec 1, 2026. Proof: `proof/check_fills.py`, `out/proof/FILLS.md` | A fill made by code (`"kind": "ramp"`) with `"flat": true` is drawn in flat bands: `"top"` from the top down to `"split"` of the height (0.5 where not given), `"bottom"` below it; the gloss is a flat band `"gloss_h"` of the height high with its middle at `"gloss_at"`, at `"gloss_strength"` (0: no gloss). A row of px that an edge crosses takes its share of each. Without `"flat"` a ramp is drawn as it was. `bar.fill.red`: `#E00C08` over `#B00806`, no gloss (the lead's colours, (224, 12, 8) over (176, 8, 6)). `bar.fill.cyan`: `#06A5EF` with a gloss band `#AAFFFF` (the lead's colours, (6, 165, 239) and (170, 255, 255)); the band is 0.28 of the height with its middle 0.37 of the height from the top: MEASURED by the tool builder on `UI56-1 take 2` (clean), and a flat band there is its PROPOSAL (the painted one has soft edges). `bar.fill.gold` is unchanged (no painting shows it). The proofs' stand-in parts keep the old ramps |
| `"as_label": true` on a child (P2C-47 point 1, the lead's word of 3:19 AM MT; a fault the Upgrades writer MEASURED at 2:47 AM MT, Dec 1, 2026: on a dead button with a price the word and the figure, which are children, were drawn as live ink under the grey and read 2.75 and 2.72 to 1 where the dead label asks 3.0), in the tool since 4:52 AM MT, Dec 1, 2026. Proof: `proof/check_p2c47.py` lines A1 to A6, `out/proof/P2C47.md` | Where the parent has a state that gives a label treatment (`styles.json` `states` with `"label"`: `disabled`, `locked`, `used up`) and that state does not take the whole element (`"whole"`), a child marked `"as_label": true` is drawn after the parent's label and outside the state's filter, and its own words are drawn in the parent's label treatment (`disabled`: `#b9b1a1` with its shadow) in place of the style's own. Nothing moves. The child's own picture, its own children and its icon keep the state's grey (PROPOSAL of the tool builder: the coin beside a dead price stays as dead as it was; only the words change). The mark does nothing where the parent has no such state, so one layout serves the live and the dead button. A child's own children do not take it over: mark each child that carries words. Left as before, with the note `as_label not made` in the measures: a marked child with a `state`, a `focus` or an `effect` of its own, and a marked child of a region that is cut (`clip`). A value that is not `true` or `false` stops the tool (exit 2). A layout without the key is drawn px for px as before |
| `"icon_filter"` and `styles.json` `icon_filters` (P2C-47 point 3; THIRD-LIST T10, asked by `defeat` A8), in the tool since 4:52 AM MT, Dec 1, 2026. Proof: `proof/check_p2c47.py` lines D1 and D2 | `"icon_filter": "<name>"` on an element with an `icon` draws that icon through the CSS filter of that name in `styles.json` `icon_filters`. One name today, `dim`: `grayscale(.9) brightness(.75)`, the grey coin stack before Gold lost. The numbers are the tool builder's fit to the comparer's crop `lead/kit-redraw/order_crops/icon.coin_stack.dim.webp` (MEASURED there on the two rows: the gold stack about (193, 138, 52), the grey stack about (117, 112, 107) on average; the gold px through the filter give about (120, 115, 109)). It is laid on the icon alone, not on the words; a padlock that a `locked` state puts in the icon's place is not filtered. A name that is not in `icon_filters`, or the key without an `icon`, stops the tool (exit 2) |
| `path.dash`, state `ahead` (P2C-47 point 2; THIRD-LIST T8, asked by `land_view`), in `styles.json`, `parts.template.json` and `parts/parts.json` since 4:52 AM MT, Dec 1, 2026. Proof: `proof/check_p2c47.py` lines C1 and C2 | The dash ahead has no picture of its own any more: `{"part": "path.dash", "state": "ahead"}` draws the travelled dash (`path.dash.travelled`) through `styles.json` `states` `ahead`, since 6:17 AM MT, Dec 1, 2026 `grayscale(1) brightness(1.23)` (RULINGS-G2 P2C-67 (c); P2C-47 point 2's 0.94 is void: it started from the painted cream, which is not the kit's dash; painted ahead (220, 219, 221), travelled (249, 234, 196): MEASURED by the comparer). MEASURED by the tool builder on the kit's piece (`proof/check_p2c47.py` line C1): the body of `path.dash.travelled` is rgb(244, 177, 7), a deeper gold than the painted travelled dash, through 0.94 it was rgb(168, 168, 168), about 52 of 255 darker than the painted dash ahead; through 1.23 it is rgb(220, 220, 220), within 3 of the painted (220, 219, 221) (line C1). Changed with it, and told to the lead before: `path.dash` with no state now draws the travelled dash (it drew the dark grey one); the state `ahead` on any other part now gives this filter (it gave `grayscale(.7) brightness(.55)`; no layout used it on another part: MEASURED by a search of `layouts/` and `screens/` at the time). The dark grey picture `path.dash.ahead` stays in the parts file as a part of its own and is used by nothing |
| `box.block` (P2C-47 point 4; THIRD-LIST T6, asked by `defeat` A7 and `victory` A6), in `parts.template.json` and `parts/parts.json` since 4:52 AM MT, Dec 1, 2026. Proof: `proof/check_p2c47.py` lines B1 and B2 | A frame, `{"part": "box.block", "box": [x, y, w, h]}`: the box round a results block. STAND-IN until the thin box is painted: it is the stat plate's picture (kit piece `plate.stat/plate`, 2078 by 229 px) cut as a nine-slice, 40 px a side, corners fixed at 5 pt (`slice_pt` 5: PROPOSAL from the painted corner of about 5 pt; the rim is then 2.75 pt where the painted line is about 1.5 pt, which is why it is a stand-in), the face a plain fill `#23201f` (the picture's own face, MEASURED (35, 32, 31)), no inner shadow. Every page that draws it says `STAND-IN` in its measures (a part with `"stand_in": "<sentence>"` in `parts.json` says that sentence each time it is drawn), and the part is listed as a placeholder, not as passed. `"floor": false` gives it hollow, as for any frame |
| `"break": "dot"` (P2C-50 (f), the lead's mail of 3:46 AM MT; the name agreed with the text tools builder, 3:52 AM MT, Dec 1, 2026), in the tool since 4:52 AM MT, Dec 1, 2026. Proof: `proof/check_break.py` section 5, `out/proof/BREAK.md` | For a line whose parts are joined by a separator dot (`menu.map.lock_place`, `{land} • Level 10`). The rule is `dk/measure.py` `broken`'s (STATED by the text tools builder, its docstring): the dot is U+2022 or U+00B7 with one space each side. Where the whole text holds one line of the room it is left untouched, dot and all. Else the parts between dots are set like words: a line takes each next part, with its dot, while the line still holds the room; where the next part does not hold, the dot and its two spaces become a line end, and the dot is not drawn. A part wider than the room breaks by the breaker. No dot: the breaker's lines. The words in the measures and the check against the text file stay the key's own words, dot and all. As for the other two values: `lines` must allow the lines, nothing happens on words that do not wrap, and it is not made beside an `icon` (note `break not made`). Any other value stops the tool (exit 2), and its sentence now names the three words |
| The separator dot at a line's end, every string (P2C-61 (g), 4:11 AM MT, Dec 1, 2026; the contract agreed with the text tools builder, 4:16 AM MT): `rules.json` `separator_dot_rule`, in the tool since 4:52 AM MT, Dec 1, 2026. Proof: `proof/check_break.py` section 6, `out/proof/BREAK.md` | A line never begins or ends with the separator dot (U+2022 or U+00B7 with a space or a no-break space each side): where the wrap falls at it, the dot is not drawn. No key in the layout: with `separator_dot_rule` `true` the tool gives the browser the words of `dk/measure.py` `broken` (with no `"break"` named too) for every text that may wrap (`lines` over 1, or a text that grows with the Text size), whose room the tool knows, and that holds the sign. A line feed stands where the dot gave way. A dot that starts or ends the whole text is not a separator; a text on one line is never touched. The measures keep the whole words of the text file, and the element gets the note `separator dot not drawn`. `wrap`, `lines`, `fit` and the lint of `dk/measure.py` count the same lines. Two details STATED by the text tools builder (its mail of 4:16 AM MT): a centred text with a separator dot that holds one line is given back without the last pair's glue (`pair_last_word`); with `"break": "sentence"`, where a separator dot follows the sentence end, the line ends there and the dot is not drawn. A text with neither sign takes the path it took before. `"break": "dot"` is the stronger form: off one line, the break is at the dot. Where the tool does not know the room of the words (the same places where `"break"` gives the note `break not made`) the browser breaks them as they fall and a dot may stand at a line's end. The proofs' frozen rules (`proof/rules_proof.json`) do not have the switch, so their pictures are drawn as before |
| The two-layer tile part, `"kind": "tile"` in `parts.json`, and `"layer"` on an element (RULINGS-G2 P2C-67 (b), the lead's ruling of 4:57 AM MT, Dec 1, 2026), in the tool, `parts.template.json` and `parts/parts.json` since 6:17 AM MT, Dec 1, 2026. Proof: `proof/check_tile.py`, `out/proof/TILE.md` | For a picture tile that is not the well's own shape (the wide, tall and low tiles of the Store, the Stable and the Outfitter). The well of its own shape (`well.art`, 564 to 540) stays one fixed piece scaled whole. A part of this kind has two pictures: the rim (`"file"`, with `"slice"` in px and `"slice_pt"`), a nine-slice with a clear middle, laid as a frame is laid (corners at their own shape, the edges cropped from the runs, a run shorter than the use mirrored and repeated, nothing stretched); and the face (`"face"`: the picture's file), never cut, scaled whole to the rim's inside. PROPOSAL of the tool builder, how "scaled whole to the rim's inside" is read: the whole face is laid from one side of the rim's inside to the other on both axes, so on a wide tile it is drawn wider than it is high in another proportion than it was painted in (why: laid to cover and cropped, a face loses its two shaded edges on the long axis; the lead rules if it is to be the other way). The rim's inside is read from the rim as it is laid at that size: its clear middle (alpha under 128, closed in by the rim), and 2 px of the drawn picture further under the rim (PROPOSAL: the rim's soft inner edge then has the face behind it); the face is cut to that shape, so it follows a cut corner and never shows outside the rim. A rim that is not clear at its middle, or whose clear middle runs out to the picture's edge, cannot be read: the tool does not stop, it lays the face as a plain rectangle inside the four slices and writes the note `rim of the tile not read` in the measures (PROPOSAL of the tool builder: a note, not a stop, so a painted rim with a gap still draws). In a layout: `{"part": "tile.art", "box": [x, y, w, h]}` at any shape; `"state"`: `normal` (also with no state), `chosen`, `locked`: three painted states, each with its own rim and face (`tile.art.normal`, `tile.art.chosen`, `tile.art.locked`). As for every painted state, the state's word is taken by the part: `locked` on this part lays no grey by code, no padlock and no dead label; `selected` beside it still gives the gold glow by code. `"slice_pt"` on the element gives another band, as on a frame; `"amount"` cuts it from the right, as on a frame; `"floor"` is not read (the face is the floor). New key, additive: `"layer": "face"` or `"layer": "rim"` draws that layer alone at the same place (PROPOSAL of the tool builder: so a painting can lie over the face and under the rim: the face as one element, the painting, then the rim as an element over it; the two laid so are the tile, MEASURED in the proof's line 4). Left out: both. Any other word, or the key on a part that is no tile, stops the tool (exit 2). The name `tile.art` and its three pictures are the tool builder's (PROPOSAL): a made-up test pair drawn by code (`proof/make_tile_test.py`: a plain rim with cut corners, 240 by 200 px, a band of 12 px, `slice` 30 px, `slice_pt` 7.5 so the band draws 3 pt and the cut 3.5 pt; the face a ramp of colour, 200 by 160 px). They judge nothing of the kit's art; every draw says `STAND-IN` in the measures and the part is listed as a placeholder. The painted layers come with a redraw landing; how `load_kit.py` takes two pictures for one part is not built (UNKNOWN: the names the layers land under). Until then `dk/tiles.py` stays as it is. In the measures the part has its row in `parts` as any part; in the pieces drawn larger than their pixels the rim counts by its band and the face by the larger of its two factors (axis `face`), the larger of the two kept |
| `"own_words": true` (RULINGS-G2 P2C-71, 5:10 AM MT, Dec 1, 2026; asked by the text tools builder, 5:12 AM MT), let through by the tool since 6:17 AM MT, Dec 1, 2026. Proof: `proof/check_tile.py` line 7 | A mark for the lint of `dk/measure.py`, on a text element whose box a ruling sizes to its own words (today the computer's land plaques, P2C-50 (b)), with a `"note"` that names the ruling: `--longest` then checks the box against the words the layout gives it, not against the longest value of its key. STATED by the text tools builder: `measure.OWN_WORDS`, proof `python3 -B -m dk.tests.test_own_words`. This tool draws nothing for it and checks nothing by it: a layout with the mark is drawn px for px as without. A value that is not `true` or `false` stops the tool (exit 2) |
