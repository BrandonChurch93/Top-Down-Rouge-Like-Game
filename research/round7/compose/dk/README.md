# dk: the layout library

Owner: `/root/layout_library_builder`. Read this, then read `screens/_example_pause.py` and
`screens/_example_store.py` top to bottom. That is the ten minutes.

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

`build` is called once per moment and shape. Branch on `S.is_upright`, `S.is_phone`, `S.is_touch`, `S.is_wide`
where the plan gives a shape its own arrangement; share the rest.

## 2. Run it

```
python3 make.py <module> [--shape upright_phone] [--moment buy] [--text-scale 1.25] [--touch] [--no-render] [--no-board]
```

Run from `dk_compose/`. It writes `layouts/<module>/<moment>_<shape>.json`, runs the tool, writes the pictures and
the measures to `out/<module>/` (`<moment>_<shape>.webp`, `_measures.md`), and one board per moment
(`<moment>_board.webp`, the four shapes side by side). It prints:

- `ERROR`: the library stopped the build (the line of your module is named). Exit 2.
- `WARN`: the library measured words that do not fit their box. Fix these first; the tool will MISS on them.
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
| `tab_h`, `tab_min_w` | 52, 88 | 52, 88 | 52, 88 | 73, 123 | a tab |
| `row_h` | 52 | 52 | 52 | 73 | a tapped row or card, at least |
| `iconbox`, `icon` | 48, 40 | 48, 40 | 48, 40 | 67, 56 | Back, gear, Pause; Close, info |
| `chip_h`, `field_h`, `stepper_h` | 32, 52, 40 | 32, 52, 40 | 36, 52, 44 | 45, 73, 56 | chip, text box, stepper |
| `gap` | 8 | 8 | 8 | 11 | between two controls, at least |
| `pad`, `pad_s` | 12, 8 | 10, 8 | 14, 8 | 20, 11 | between groups; inside a plate |
| `panel_in`, `card_in` | 18, 8 | 16, 8 | 20, 10 | 28, 14 | from a panel's or card's edge to its content |
| `header_h`, `dock_pad` | 48, 16 | 48, 0 | 48, 0 | 67, 0 | header row; under the dock |
| `pill_h`, `badge_h`, `strip_h`, `stat_h` | 28, 20, 32, 56 | 28, 20, 28, 48 | 32, 24, 36, 60 | 40, 28, 40, 84 | plates |

Control sizes are read from `rules.json` (the tool's own source). The rest are set in `dk/shapes.py` with their
source beside each.

Type: a text takes a role, never a size. `w.text(S, box, K(...), 'small')`; widgets pick their own roles.

| role | upright | sideways | iPad | computer px | face | for | source |
|---|---|---|---|---|---|---|---|
| `display` | 48 | 32 | 40 | 56 | Vollkorn Bold | the big gold word (PAUSED) | STATED LR232 48 to 49; MEASURED by the pilot 31, 40, 56 |
| `title` | 28 | 28 | 28 | 39 | Vollkorn Bold | a screen's title | STATED SCREENS-menus.md line 515; text room 300/28/1 |
| `head` | 22 | 22 | 22 | 31 | Vollkorn Bold | panel and prompt title, section head | STATED line 515 |
| `name` | 18 | 18 | 18 | 25 | Vollkorn Bold | the name of a thing | plan 16, pilot 18: larger taken |
| `label` | 16 | 16 | 16 | 22 | Vollkorn Bold | a setting's label | STATED line 515 |
| `body` | 16 | 16 | 16 | 22 | Noto Sans | prompts, notes | STATED line 515 |
| `small` | 14 | 14 | 14 | 20 | Noto Sans | card lines, effect lines | plan 13 and 14: larger taken |
| `fine` | 12 | 12 | 12 | 18 | Noto Sans | captions, badges, legends | plan 11 and 12: larger taken; computer floor 18 |
| `count` | 16 | 16 | 16 | 22 | Vollkorn Bold | a number in a pill or at a row's end | plan 16 (`menu.store.price`) |
| `number` | 18 | 18 | 18 | 25 | Vollkorn Bold | a number read as a value | pilot 19 and 17, plan 16 |
| `button` | 19 | 19 | 19 | 27 | Vollkorn Bold | main button | MEASURED by the pilot 19; plan 13 and 16 |
| `button2` | 17 | 17 | 17 | 24 | Vollkorn Bold | second, warn, danger button | pilot 17 |
| `button_s`, `tab`, `chip` | 15 | 15 | 15 | 21 | Vollkorn Bold | small button, tab, chip | STATED LR-K3 (4), LR-K7 (2): 15 or more |

The whole scale is a PROPOSAL built from those sources. Under 12 pt is always Noto Sans (LR232); the library stops
a display face under that.

Text size 125% and 150%: `--text-scale`. Layout sizes stay at 100%; the tool enlarges the words. So ask a widget
for the height it needs and cut the box with that: `w.tabs_h`, `w.stat_plate_h`, `w.row_plate_h`, `w.card_h`,
`w.setting_row_h`, `w.grid_cols`, `S.line_h(role, lines)`, `S.grown(named_h, role)`. They grow with the text.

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
| `chrome.modal(S, width, height, title)` or `box=` | dim layer and a panel with the X of LR-K5. `close_x=False` where the panel has its own way out. `.inner` |
| `chrome.prompt(S, title, body, confirm, cancel, kind='main')` | a question: two worded buttons, cancel left, no X. `kind`: `main`, `warn`, `danger` |
| `chrome.hud(S, state)` | the run's HUD; a marked placeholder and the Pause box until `dk/hud.py` exists |

## 7. Widgets (`dk/widgets.py`)

Each takes `S` and a box and returns an element for `scr.add`. Part ids are the kit's.

- Buttons: `button(S, box, words, kind)` with kind `main`, `second`, `small`, `warn`, `danger`, and `icon=`,
  `state=`, `focus=`. `icon_box` (`back`, gear), `icon_control` (`close`, info), `pause_box`.
- Choosing: `tabs(S, box, items, selected, layout='row'|'grid'|'rail')`, `chips`, `toggle_row`, `slider_row`,
  `stepper_row`, `text_box`.
- Plates: `pill`, `coin_pill`, `badge`, `section_strip`, `stat_plate`, `divider`, `rule`, `bar`, `pips`.
- Things: `card(S, box, frame=, art=, name=, lines=, badges=)`, `slot`, `row_plate(S, box, name, art=, effect=,
  right=, marks=)`.
- Words: `text(S, box, words, role)`, `lines(S, box, [L(...), ...])`; `L(words, role, tone=, icon=, lines=)` is
  one line of words for a card, a row or `lines`.
- Over the screen: `panel`, `tooltip(S, anchor_box, words)` (the pointer faces the anchor), `dim`.
- Lists: `lst = w.Scroll(S, box)`; lay rows in the list's own space with `lst.rows(n, h)` or `lst.grid(cols, n,
  cell_h)`, `lst.add(...)`, then `scr.add(lst)`. The scroll bar's width is kept free.
- Run and computer: `stick` (LR-K8), `cap`, `legend`, `backdrop`, `placeholder`.
- Art: `art.path('greatsword')` gives the picture's path by its id in `art/art_index.json`.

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

## 9. PROPOSALS in this library (for the lead to rule)

1. The type scale of section 4, and the larger of two plan sizes taken for `name`, `small`, `fine`.
2. Tab labels at 15 pt (computer 21), so a word stays clear of the plate's ends on the 115 pt tab of the Store.
3. Page margins: iPad 24 pt from the screen's edge, computer 48 px.
4. Header: its row is as high as the Back box; the title is left aligned after Back; the bar runs from the
   screen's top. Why: LR-K5's room of 207 pt for a title beside Back and the wallet.
5. Dock: actions side by side when their words fit, else stacked with the main one on top; where a pane has no
   height for a stack the icons are left out. 16 pt under the dock on the upright phone only.
6. Prompt: cancel left, confirm right. Pause draws no X (RESUME is its way out).
7. A grid of cards drops a column, and a tab group takes more rows, at a larger text size.
8. Tooltip pointer 16 by 8 pt; colours of the rules and the stick drawn by code (`widgets.INK`).
9. Layout files are named `<moment>_<shape>.json` (SCHEMA's rule), not `<moment>.<shape>.json`.
10. Art is cut once into `art/cache/<id>.webp` (640 px on the long side) and pointed at.

## 10. Not done

- `dk/hud.py` (the stub draws a placeholder).
- Text size 150%: the Store example passes; the Pause example does not fit on sideways phone, iPad and computer
  (its two columns need their own arrangement at 150%).
- The widgets the two examples do not use are built and import, but are not yet proved by a render in a screen:
  chips, toggle, slider and stepper rows, text box, badge, section strip, bar, tooltip, stick, cap, legend, rail
  tabs. The first writer to use one should look hard at its picture and report.
