# dk: the layout library

Owner: `/root/layout_library_builder`. Read this, then read `screens/_example_pause.py` and
`screens/_example_store.py` top to bottom. That is the ten minutes. `screens/_example_parts.py` is a test bed, not
a screen: copy from it the calls for settings rows, choice cards, the Resume panel, nodes, the caption ribbon,
chips, unequal tabs, the lock line and the tooltip. The tables of section 4 and the lists of sections 9 and 10
are for looking things up, not for learning.

You write one file, `screens/<module>.py`. It says what is on the screen and in which room. The library knows the
sizes, the type, the header, the dock and the panels, so two writers' screens look like one game. The tool
(`compose.py`, `SCHEMA.md`) draws the layout and checks it.

## 1. The contract of a screen module

```python
from dk import art, chrome, widgets as w
from dk.chrome import Screen
from dk.el import K, N, F, num

ID = 'UI40'                 # the screen's id
TITLE = 'Store'
SHEETS = ['UI40']           # the Round 6 sheets this module replaces

def moments():              # one entry per picture to make: a state of the screen worth seeing
    return [{'id': 'buy',                       # small letters, digits and _ ; it names the files
             'entry': 'Main menu, Store, Armour tab',     # how the player gets here
             'state': {'tab': 1, 'selected': 0},          # what build() needs; your own keys
             'note': 'Tourney Champion selected: Buy is shown'}]   # optional: 'ref': a reference picture for the board

def build(S, m):            # S: the shape (dk.shapes). m: one moment. Returns the layout.
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    scr.add(w.backdrop(S))
    head = scr.add(chrome.header(S, K('menu.store.title'), coins=4825))
    ...                     # cut head.body into rooms, add widgets
    return scr.layout()
```

`build` is called once per moment, shape and Text size (`S.text_scale` is 1, 1.25 or 1.5). Branch on `S.is_upright`, `S.is_phone`, `S.is_touch`, `S.is_wide`
where the plan gives a shape its own arrangement; share the rest.

## 2. Run it

```
python3 make.py <module> [--shape upright_phone] [--moment buy] [--text-scale all] [--touch] [--no-render] [--no-board]
```

Run from `dk_compose/`. It writes `layouts/<module>/<moment>_<shape>.json`, runs the layout lint and the tool,
writes the pictures and the measures to `out/<module>/` (`<moment>_<shape>.webp`, `_measures.md`; `_t125` and
`_t150` in the name at the larger Text sizes), and one board per moment (`<moment>_board.webp`, the four shapes
side by side). `--text-scale` takes `1`, `1.25`, `1.5` or `all`; `all` runs the three and exits with the worst
code. A screen is done when `--text-scale all` exits 0 and its pictures look right. It prints:

- `ERROR`: the library stopped the build (the line of your module is named), or the tool itself stopped. Exit 2.
- `WARN`: the library measured words that do not fit their box. Fix these first; the tool will MISS on them.
- `lint ... PASS` or `MISS`, with up to 12 `LINT` lines. Exit 1 on a miss. The lint is
  `python3 -m dk.measure --fit-layout <files>` (owner: text tools builder; `list/FIT-LAYOUT.md`): every text in its
  own box, in the real typeface, with no browser. Each layout file carries `"text_scale"`, so it is checked at the
  size it was laid for. Its `LOOK` lines (the longest values of a blank against a box sized for the words drawn) do
  not change the exit code: the library sizes rows and cards from their words, so read them and judge.
- `PASS` or `MISS` per picture, with the tool's MISS lines. Exit 0 all pass, 1 a MISS.

Open the WebP at phone size and look. A PASS is not the bar; the bar is that it looks right.

## 3. Words, names, numbers

Nothing on a screen is typed. Every widget takes words as one of:

| write | for | source |
|---|---|---|
| `K('menu.store.buy')`, `K('run.pause.item_rank', rank=3)` | words by their key, blanks filled | `game-plan/GAME-PLAN-text.md` |
| `N('greatsword')` | a name by its id (also as a blank's value: `K('menu.store.lock_lord', lord=N('enemy_la1_castellan_vane'))`) | `game-plan/GAME-PLAN-catalogue.md` |
| `F('07:42', 'run clock')` | a clock or a count that has no key; you say what it is | the moment's state |
| `num(4825)` | `4,825`: an amount, with thousands commas, to fill a blank or an `F` | STATED GAME-PLAN-text.md line 42 |

A plain string is read as a key. `F` refuses words that are in the text file or the catalogue. A number that the
plan owns (a price) is read from its row: `strings.names.get('armour_old_legion')['row']['price (gold)']`.
Find keys and ids with `dk.strings`: `strings.find('Buy')`, `strings.names.find('Vane')`.

## 4. The shape: named sizes and the one type scale

`S` carries every size. Use the name wherever one exists; a bare number in a module must be the plan's own number,
named at the top of the file with its source (see `PREVIEW_H` in the Store example). `S.pt(v)` turns a pt value
into the shape's unit (times 1.40 on the computer). `python3 -m dk.shapes` prints the full table.

Rooms: `S.box` (the design box: every control and word stays inside), `S.page` (the box less the page margin),
`S.screen` (art only), `S.pause_box`.

| name | upright | sideways | iPad | computer px | what |
|---|---|---|---|---|---|
| `main_h`, `main_min_w` | 56, 120 | 52, 120 | 56, 120 | 78, 168 | the one main button |
| `second_h` | 52 | 52 | 52 | 73 | second, warn, danger button |
| `small_h`, `small_min_w` | 40, 64 | 40, 64 | 40, 64 | 56, 90 | small button (touch space `S.tap` 48) |
| `tab_h`, `tab_min_w`, `tab_pad` | 52, 88, 16 | 52, 88, 16 | 52, 88, 16 | 73, 123, 23 | a tab; from its left and right edges to its label, at least (RULINGS-5 L15) |
| `row_h` | 52 | 52 | 52 | 73 | a tapped row or card, at least |
| `iconbox`, `icon` | 48, 40 | 48, 40 | 48, 40 | 67, 56 | Back, gear, Pause; Close, info |
| `chip_h`, `field_h`, `stepper_h` | 32, 52, 40 | 32, 52, 40 | 36, 52, 44 | 45, 73, 56 | chip, text box, stepper |
| `gap` | 8 | 8 | 8 | 11 | between two controls, at least |
| `pad`, `pad_s` | 12, 8 | 10, 8 | 14, 8 | 20, 11 | between groups; inside a plate |
| `panel_in`, `card_in` | 18, 8 | 16, 8 | 20, 10 | 28, 14 | from a panel's or card's edge to its content |
| `header_h`, `dock_pad` | 48, 16 | 48, 0 | 48, 0 | 67, 0 | header row; under the dock |
| `pill_h`, `badge_h`, `strip_h`, `stat_h` | 28, 20, 32, 56 | 28, 20, 28, 48 | 32, 24, 36, 60 | 40, 28, 40, 84 | plates |
| `seal`, `node_max`, `node_badge` | 52, 56, 20 | 52, 56, 20 | 52, 64, 24 | 73, 90, 28 | a level node: least, most, its mark (RULINGS-3 F12) |
| `ribbon_h`, `ribbon_pad` | 36, 8 | 36, 8 | 36, 8 | 50, 11 | the caption ribbon: least height, room above and below its words (F12) |
| `pad_min`, `art_min` | 8, 48 | 8, 48 | 8, 48 | 11, 67 | what a choice screen may give up to (T1 (3)) |
| `scroll_w` | 6 | 6 | 8 | 12 | the scroll bar (RULINGS-3 I11) |

Control sizes are read from `rules.json` (the tool's own source). The rest are set in `dk/shapes.py` with their
source beside each.

Type: a text takes a role, never a size. `w.text(S, box, K(...), 'small')`; widgets pick their own roles.

| role | upright | sideways | iPad | computer px | grows | face | for | source |
|---|---|---|---|---|---|---|---|---|
| `display` | 48 | 32 | 40 | 56 | no | Vollkorn Bold | the big gold word (PAUSED) | STATED LR232 48 to 49; MEASURED by the pilot 31, 40, 56 |
| `title` | 28 | 28 | 28 | 39 | no | Vollkorn Bold | a screen's title | STATED SCREENS-menus.md line 515; text room 300/28/1 |
| `head` | 22 | 22 | 22 | 31 | no | Vollkorn Bold | panel and prompt title, in capitals | STATED line 515 |
| `heading` | 22 | 22 | 22 | 31 | yes | Vollkorn Bold | a heading in mixed case inside a view | STATED line 515 (the same 22) |
| `name` | 18 | 18 | 18 | 25 | yes | Vollkorn Bold | the name of a thing | plan 16, pilot 18: larger taken |
| `label` | 16 | 16 | 16 | 22 | yes | Vollkorn Bold | a setting's label, a section strip | STATED line 515 |
| `body` | 16 | 16 | 16 | 22 | yes | Noto Sans | prompts, notes | STATED line 515 |
| `small` | 14 | 14 | 14 | 20 | yes | Noto Sans | card lines, effect lines | plan 13 and 14: larger taken |
| `fine` | 12 | 12 | 12 | 18 | yes | Noto Sans | captions, legends | plan 11 and 12: larger taken; computer floor 18 |
| `count` | 16 | 16 | 16 | 22 | yes | Vollkorn Bold | a number in a pill or at a row's end | plan 16 (`menu.store.price`) |
| `number` | 18 | 18 | 18 | 25 | yes | Vollkorn Bold | a number read as a value | pilot 19 and 17, plan 16 |
| `value` | 15 | 15 | 15 | 21 | yes | Vollkorn Bold | the value shown in a stepper | STATED LR-K3 (4): 15 or more |
| `chip` | 15 | 15 | 15 | 21 | yes | Vollkorn Bold | a chip's word (mixed case) | STATED LR-K3 (4) |
| `button` | 19 | 19 | 19 | 27 | no | Vollkorn Bold | main button | MEASURED by the pilot 19; plan 13 and 16 |
| `button2` | 17 | 17 | 17 | 24 | no | Vollkorn Bold | second, warn, danger button | pilot 17 |
| `button_s`, `tab` | 15 | 15 | 15 | 21 | no | Vollkorn Bold | small button, tab (a whole row at 14 or 13 by L15 (3)(c), set by `tabs`) | STATED LR-K3 (4), RULINGS-3 F1: 15 |
| `badge` | 12 | 12 | 12 | 18 | yes | Noto Sans Bold | a badge's word; its plate grows with it | plan 11 and 12: larger taken; RULINGS-5 L2 |
| `mark` | 16 | 16 | 16 | 22 | no | Vollkorn Bold | the number on a node | PROPOSAL |
| `hud` | 16 | 16 | 16 | 22 | no | Vollkorn Bold | HUD text, a stand-in until `dk/hud.py` | PROPOSAL |

The scale is ruled: RULINGS-5 L1 (sizes) and L2 (what grows). Under 12 pt is always Noto Sans (LR232); the library stops
a display face under that. `python3 -m dk.shapes` prints this table from the code.

Text size 125% and 150% (RULINGS-3 T1). Reading text grows; capitals labels on controls, titles and HUD text do
not (the `grows` column; the library writes `"scales"` on every text, so you never set it). Type is never made
smaller, nothing is cut with an ellipsis, nothing overlaps, no touch rectangle goes under 48 by 48. So a box must
hold its words at the size in hand. Never give a row, a card or a plate a height of your own: ask.

| ask | for |
|---|---|
| `S.line_h(role, lines)` | the height of that many lines of a role, at this Text size |
| `w.tabs_h`, `w.chips_h`, `w.strip_h`, `w.caption_h`, `w.badge_h` | a tab group, chips (they wrap), a section strip, the caption ribbon, a badge |
| `w.setting_row_h(S, label, width, kind, shown=, help=)` | a settings row; it stacks label over control when the label needs it |
| `w.stat_plate_h(S, stats, width)` | a stat plate; it goes to two rows when its numbers do not fit side by side |
| `w.row_plate_h(S, width, rows)` | the rows of a list, one height for all; the price goes under the words when a word is too wide |
| `w.card_h(S, width, cols, cards=)`, `w.grid_cols(S, width, least, most, cards=)` | a grid of cards; it gives up a column only when a word needs it |
| `w.choice_fit(S, room, cards, across=)` | a screen that offers a choice (T1 (3)): every card in view, no scrolling. It gives up the gap down to `S.pad_min` (8 pt), then the picture down to `S.art_min` (48 pt); if they still do not fit it stops and you report the screen to the lead |

What the widgets do by themselves: a row or card grows, a side-by-side pair stacks, a line wraps (a growing line
may take one line more than you gave it). What you must do: let a list scroll (`w.Scroll`), and where two columns
no longer fit, give the shape another arrangement (see the actions of the Pause example at 150%). A room that
holds one word must be as wide as that word at 150%: `list/text_fit.md` names the nine keys.

## 5. Boxes

`from dk.box import Box, Fr`. A Box is `x, y, w, h` in pt, rounded to half a pt.

```python
strip, rest = box.cut_top(52, S.gap)        # also cut_bottom, cut_left, cut_right: (the strip, what is left)
a, b = box.across([272, None], S.pad)       # 272 pt, then the rest. None is one share, Fr(2) two shares
cells = box.grid(cols=3, rows=2, gap=S.gap) # or cell_h=..., n=...
box.inset(8), box.top(40), box.bottom(40), box.left(40), box.right(40), box.centre(300, 200), box.down(3, S.gap)
```

Every widget and chrome piece gives back the room that is left: `.body` (under a header), `.rest` (above a dock),
`.inner` (inside a panel, a card, a row), `.b` (its own box), `.cells`. Lay the next thing in that room.

## 6. Chrome (`dk/chrome.py`): the same on every screen

| call | gives |
|---|---|
| `Screen(S, name, ID)` | `.add(...)`, `.propose('What. Why: one line.')`, `.layout()` |
| `chrome.header(S, title, coins=None, back=True)` | Back arrow box, title, wallet pill. `.body` |
| `chrome.dock(S, within, actions)` | the actions at the foot of `within`. `actions`: `(words, kind)` or `(words, kind, {'icon', 'state', 'focus'})`. `.rest` |
| `chrome.dock_room(S, within)` | the dock's room with no action in it (an owned thing shows no Buy; nothing moves) |
| `chrome.lock_line(S, within, K(...))` | RULINGS-3 F3: a locked level, land or item shows a padlock and its lock line in the detail area, in the action's place. `.rest` |
| `chrome.modal(S, width, height, title)` or `box=` | dim layer and a panel with the X at its top right on every shape (LR-K5; the Resume panel, F7). `close_x=False` only where the panel has its own way out. `.inner` |
| `chrome.prompt(S, title, body, confirm, cancel, kind='main')` | a question: two worded buttons, cancel left, no X. `kind`: `main`, `warn`, `danger` |
| `chrome.hud(S, state)` | the run's HUD; a marked placeholder and the Pause box until `dk/hud.py` exists |

## 7. Widgets (`dk/widgets.py`)

Each takes `S` and a box and returns an element for `scr.add`. Part ids are the kit's.

- Buttons: `button(S, box, words, kind)` with kind `main`, `second`, `small`, `warn`, `danger`, and `icon=`,
  `state=`, `focus=`. `icon_box` (`back`, gear), `icon_control` (`close`, info), `pause_box`.
- Choosing: `tabs(S, box, items, selected)`; cut its box with `tabs_h(S, items, width)`. The widget lays the
  tabs itself, by the first step of RULINGS-5 L15 (3) that gives every label 16 pt from each plate edge: (a) one
  row, equal widths, 15 pt; (b) one row, each tab its label plus the same padding, none under `S.tab_min_w`, the
  row filling its box; (c) as (b) with every label of the row at 14 pt, then 13 pt (the Codex on the upright
  phone); (d) rows of fewer tabs at 15 pt, each row filling the width (six are three by two, five are three over
  two). A module does not pick the step, a size or a width; `layout='rail'` (one under the other) is the one
  choice, where the plan gives a shape a rail. `.step` says the step taken, and the first tab carries it as a
  `note`. Selecting a tab never changes its width or moves its label. `chips(S, box, items, selected)`.
- Settings (RULINGS-3 F8), one row each: on and off is `toggle_row`; a stepped range is `slider_row`; a choice
  among listed values is `stepper_row`; a row that opens its own view, or shows a value with no control, is
  `value_row`. `text_box` for typed text.
- A land view: `node(S, box, state, number, mark=)` (states `cleared`, `current`, `open`, `locked`; square,
  `S.seal` to `S.node_max`), `caption(S, box, words)` (the ribbon).
- Plates: `pill`, `coin_pill`, `badge`, `section_strip`, `stat_plate`, `divider`, `rule`, `bar`, `pips`.
- Things: `card(S, box, frame=, art=, name=, lines=, badges=, art_size=)`, `slot`, `row_plate(S, box, name, art=,
  effect=, right=, marks=)`.
- Words: `text(S, box, words, role)`, `lines(S, box, [L(...), ...])`; `L(words, role, tone=, icon=, lines=)` is
  one line of words for a card, a row or `lines`.
- Over the screen: `panel`, `dim`, `tooltip(S, anchor_box, words)` (the pointer faces the anchor): only for a
  locked thing with no detail area (F3); where there is one, use `chrome.lock_line`.
- Lists: `lst = w.Scroll(S, box)`; lay rows in the list's own space with `lst.rows(n, h)` or `lst.grid(cols, n,
  cell_h)`, `lst.add(...)`, then `scr.add(lst)`. The scroll bar's width is kept free.
- Run and computer: `stick` (LR-K8), `cap`, `legend`, `backdrop`, `placeholder`.
- Art: `art.path('greatsword')` gives the picture's path by its id in `art/art_index.json`. The cache keeps 640 px
  on the long side, which is 213 pt on a phone. Art drawn larger (a preview, a backdrop) must ask for more:
  `art.path(id, S=S, box=the_box_it_is_drawn_in)`. The tool prints a LOOK line for a picture drawn above its own
  pixels (RULINGS-5 L14).

Three rules hold for all of them:

1. For a control drawn smaller than its touch space (small button, chip, Close) the box you give is the touch
   space; the plate is centred in it. Two of them can then never be too close.
2. A pill, a badge and a chip are as wide as their words; the box is their room and `align` sets them in it.
3. Rows and cards of a list take the height their words need, and the list scrolls. Do not squeeze rows into the
   room that is left.

## 8. What the library stops

It raises `LayoutError` (make.py prints your line) when: a control or a word leaves the design box (LR-K4); a
thing is laid over a control added before it; a control is under its named size; a text is given a size, not a
role; a display face is under 12 pt; a key or a name id is unknown or a blank is unfilled; `F` is given words that
have a key; the actions of a dock do not fit their pane; rows are too low for their words. If you find a way to do
the wrong thing with a helper, tell the owner; the helper should change.

## 9. Ruled (RULINGS-5 Part 6, L1 to L17)

All of these were this library's PROPOSALS; the lead ruled them at 3:02 AM MT, Nov 30, 2026. Do not reopen them in
a screen; if one hurts your screen, report it to the lead.

- L1, L2, L2a: the type scale of section 4 and its `grows` column. Every badge grows, and its plate with it,
  whatever case its text key sets its word in.
- L3, L4, L5: page margins (iPad 24 pt, computer 48 px); the header; the dock (side by side when the words fit,
  else stacked with the main action on top; 16 pt under it on the upright phone).
- L6: a prompt has cancel on the left and confirm on the right on every shape. Pause draws no X.
- L7 to L13: columns and stat plate give way only when a word needs it; the lock line; badges over the name on a
  row card; the ribbon's extra line; the tooltip pointer and coded colours; file names `<moment>_<shape>.json`.
- L10: nodes as drawn. The land view's writer looks at the number on the painted faces at phone size and reports.
- L14: the art cache, with the guard of section 7.
- L15 (amended 3:12 AM MT): tabs in the order of section 7, taken by the widget. The selected plate is drawn
  without rivets by the tool (a stand-in until the kit's plate lands); a module writes nothing for it.
- Still stand-ins: `mark` (the land view's writer) and `hud` (the owner of `dk/hud.py`).

## 10. Not done

- `dk/hud.py`: not this library's; `chrome.hud` draws a marked placeholder until its owner writes it.
- Not yet proved by a render in a screen: text box, bar, stick, cap, legend, rail tabs, divider. The
  first writer to use one should look hard at its picture and report.
- An icon beside centred words that wrap to two lines is not drawn as one centred group (owed by the tool,
  RULINGS-5 L17); a one-line icon line is.
- No reference picture is set for the boards (`'ref'` in a moment); the board says `MISSING: reference`.
