# dk: the layout library

Owner: `/root/layout_library_builder`. Version: Dec 1, 6:31 AM MT (RULINGS-G2 G2R-13 Part 1, its corrections and G2R-13a are in: section 0. Part 2: sections 0a and 0b. G2R-5 to G2R-7, G2R-9, G2R-10: section 7a).
Read this, then read `screens/_example_pause.py` and
`screens/_example_store.py` top to bottom. That is the ten minutes. `screens/_example_parts.py` is a test bed, not
a screen: copy from it the calls for settings rows, choice cards, the Resume panel, nodes, the caption ribbon,
chips, unequal tabs, the lock line and the tooltip. The tables of section 4 and the lists of sections 9 and 10
are for looking things up, not for learning.

You write one file, `screens/<module>.py`. It says what is on the screen and in which room. The library knows the
sizes, the type, the header, the dock and the panels, so two writers' screens look like one game. The tool
(`compose.py`, `SCHEMA.md`) draws the layout and checks it.

## 0. The look: RULINGS-G2 G2R-13 Part 1, its corrections and G2R-13a (last stamped Dec 1, 6:31 AM MT)

Read this section before any other. Where an older section below says another number or another form, this
section stands; the older lines are being brought in line. Every number here is the lead's (`g2/RULINGS-G2.md`,
G2R-13 Part 1 at its points 7 to 45, the four lists of corrections under it (the third: points 17 to 20,
lines 366 to 396; the fourth: points 21 to 25, from line 398, with the lead's mails of 11:54 and 11:58 PM MT), G2R-13a) unless it says PROPOSAL.
`python3 -m dk.shapes` prints every named size from the code.

Type (pt; the computer in px). A text takes a role, never a size. Every word is Vollkorn (point 6); the faces
are the tool's (`styles.json`), not the library's.

| type role | upright phone | sideways phone | iPad | computer (px) | grows with Text size |
|---|---|---|---|---|---|
| `display` | 46 | 34 | 60 | 82 | no |
| `display2` | 32 | 32 | 44 | 56 | no |
| `title` | 28 | 28 | 52 | 72 | no |
| `head` | 24 | 24 | 40 | 55 | no |
| `section` | 16 | 16 | 26 | 39 | yes |
| `name_l` | 21 | 21 | 30 | 42 | yes |
| `call` | 21 | 21 | 30 | 55 | yes |
| `name` | 16 | 16 | 22 | 42 | yes |
| `label` | 20 | 20 | 26 | 32 | yes |
| `body` | 16 | 16 | 20 | 30 | yes |
| `lock` | 16 | 16 | 20 | 30 | yes |
| `small` | 14 | 14 | 18 | 26 | yes |
| `fine` | 12 | 12 | 16 | 26 | yes |
| `number` | 18 | 18 | 24 | 38 | yes |
| `value` | 16 | 16 | 22 | 34 | yes |
| `number_l` | 28 | 28 | 38 | 56 | no |
| `section_pill` | 16 | 16 | 26 | 32 | yes |
| `wallet` | 18 | 18 | 30 | 46 | yes |
| `count` | 16 | 16 | 22 | 34 | yes |
| `heading` | 22 | 22 | 36 | 50 | yes |
| `badge` | 12 | 12 | 16 | 26 | yes |
| `mark` | 16 | 16 | 22 | 34 | no |
| `button` | 19 | 19 | 27 | 38 | no |
| `button2` | 17 | 17 | 24 | 34 | no |
| `button_s` | 15 | 15 | 18 | 26 | no |
| `tab` | 18 | 18 | 26 | 38 | no |
| `chip` | 18 | 18 | 26 | 28 | yes |
| `tool` | 22 | 22 | 28 | 31 | no |
| `hud` | 14 | 14 | 18 | 26 | no |
| `hud_clock` | 22 | 22 | 28 | 40 | no |
| `hud_name` | 14 | 14 | 16 | 26 | no |
| `boss_name` | 16 | 16 | 22 | 34 | no |
| `boss_tag` | 16 | 16 | 26 | 32 | no |
| `hud_tag` | 12 | 12 | 12 | 26 | no |

- `name_s` is gone: a name is `name`, on up to two lines (G2R-13a). `section` and `section_pill` are the section
  heads' roles; `wallet` the wallet's figure.
- `display`, `display2` and `title` are set by fit, by the library: `display` at the largest of four steps (1.0,
  0.87, 0.74, 0.65) that holds on one line; a head of three words or more, or one that holds at none, goes to
  `display2` (1.0, 0.87, 0.75) on one line, else on two lines; `title` by 1.0, 0.86, 0.72, then a row of its own.
  The heads of one screen's moments share one size: give `among=` the other moments' words.
- Text size 125% and 150%: a role that grows gains a quarter and a half of its own size, capped by what `body`
  gains (point 11; `rules.json` `text_grow_max`, in the tool since 11:17 PM MT, Nov 30: 4 and 8 pt on the phones,
  5 and 10 on the iPad; the computer is ruled 7.5 and 15 px, third list 17 (b), the tool's key). `S.grow()` asks
  the tool (`measure.grow_cap()`), so a shape and the lint always agree. A centred paragraph keeps no last word alone (point 41): the tool breaks it so.
- The tool's floors (in the tool since 11:14 PM MT, Nov 30): on the computer every text is 26 px or more; on the
  phones and the iPad a text of 11 pt is a MISS (`capital height`), 12 passes. Every role of the table holds both
  (the computer's `hud`, `hud_name` and `hud_tag` are 26: third list, 17 (e)).
- On the iPad and the computer the type is larger than a phone's by more than the page is. A box cut at a phone
  number times `S.pt()` does not hold it: ask the part its height and width (`_h`, `_w`, `chrome.panel_width`).
- A plate with a number on it grows with the number at a larger Text size: `w.stepper_h(S)` (the stepper),
  `w.counter_h(S)` (a head's counter pill); third list, 17 (c). The setting rows and the head part use them;
  nothing to pass. The minus and plus keep their size: the tool's drawing, asked of the tool builder.
- A row is `S.row_h`: 52 on the phones, 62 on the iPad (third list, 17 (a); `rules.json` keeps 52 as the
  floor), 72 px on the computer.
- Single lines stacked as a list stand at 1.1 times their size (`shapes.LIST_PITCH`; point 10).

Buttons (plate height / word size). No writer passes a size.

| kind | upright phone | sideways phone | iPad | computer (px) |
|---|---|---|---|---|
| `hero` | 64 / 44 | 56 / 38 | 88 / 50 | 140 / 90 |
| `hero_title` | 86 / 54 | 64 / 44 | 100 / 64 | 162 / 80 |
| `main` | 56 / 32 | 52 / 30 | 80 / 38 | 102 / 56 |
| `second` | 52 / 28 | 52 / 28 | 68 / 30 | 90 / 45 |
| `second2` | 72 / 28 | 60 / 28 | 84 / 30 | 118 / 45 |
| `small` | 40 / 18 | 40 / 18 | 48 / 24 | 72 / 34 |
| `dock` | 56 / 18 | 52 / 18 | 80 / 28 | 96 / 36 |
| `tool` | 52 / 22 | 52 / 22 | 64 / 28 | 76 / 31 |
| `tab` | 52 / 18 | 52 / 18 | 64 / 26 | 75 / 38 |
| `chip` | 40 / 18 | 40 / 18 | 52 / 26 | 52 / 28 |

- `w.button(S, box, words, kind, icon=, state=, focus=, gold=, helper=)`. `warn` and `danger` are `second`'s plate
  and word. `second2` takes `helper=` (a line in `fine` under the word) and `gold=True` (section 0a); its word is `second`'s size (third list, 17 (d)).
- `tool` (fourth list, 23 (a)): the kit's `button.small` at `S.tool_h`, with no rivets: iron, `gold=True` while a
  charge is left, `state='spent'` when none is (STAND-IN and PROPOSAL: `button.small` in iron, disabled, so no
  rivet comes with the last charge). Its run is read from band to band: `w.button_room(S, 'tool', width)` is the
  width less `w.frame_in(S, 'button.small')` at each end (8 pt; 11 px on the computer), icon or not. No tool has
  a seat: `w.plate_seat` and its two helpers answer None for it (G2R-10 points 5 and 7 fell). 23 (b), (c): a
  tool is planned for its widest state and laid for the state it is in (touch: icon, word, count on one line;
  a cap shown: the cap at the trailing end, the icon first to go, then the word's step). The cap and the count
  are the screen's own, so that laying is the Level up writer's until a second screen needs it.
- A word is set at its kind's size, scaled with the plate where its height is another, and steps down 1.0, 0.85,
  0.72, 0.61, never under `S.label_floor` (15, 15, 18 pt; 26 px on the computer). Its room is from rivet to rivet,
  half of `S.pad_s` clear of each; an icon keeps the whole `S.pad_s` (point 15). `small` and `tool` have no rivets.
- One group, one size (point 16): `w.buttons_step(S, rows)` gives the step ('icons', 'words', 'stack') and `.i`,
  the step of the ladder the group stands at. The words step down to 0.72 with the icons on; the icons go only
  after that (correction 15). Equal widths come first where that costs one step or less
  (`w.buttons_widths`). A pair side by side has one height, the taller kind's: `w.row_h(S, acts)` (a row of more than two keeps each
  kind's height, P2-6: section 0b, the fifth stamp);
  `w.button_w(..., h=)` and `chrome.dock` use it. Never test a width of your own: ask `w.buttons_step`.
- `w.icon_box`: Back is `S.iconbox` square, the gear `S.gearbox` (`w.icon_box_side(S, icon)`).

Sizes that moved or are new:

| name | upright phone | sideways phone | iPad | computer (px) |
|---|---|---|---|---|
| `iconbox` | 48 | 48 | 56 | 76 |
| `gearbox` | 48 | 48 | 64 | 76 |
| `header_h` | 72 | 52 | 96 | 128 |
| `header_seal` | 30 | 42 | 62 | 100 |
| `wallet_h` | 34 | 34 | 52 | 78 |
| `crest_h` | 57 | 43 | 80 | 112 |
| `crest_plate_h` | 51 | 43 | 80 | 112 |
| `crest_s_h` | 41 | 42 | 56 | 78 |
| `title_plate_w` | 340 | 305 | 500 | 800 |
| `title_plate_h` | 80 | 64 | 104 | 140 |
| `title_plate_s_h` | 56 | 56 | 76 | 96 |
| `strip_h` | 32 | 28 | 40 | 48 |
| `gold_strip_h` | 36 | 36 | 60 | 82 |
| `section_pill_h` | 24 | 22 | 40 | 47 |
| `counter_h` | 24 | 24 | 38 | 56 |
| `badge_h` | 20 | 20 | 24 | 36 |
| `pill_h` | 28 | 28 | 36 | 52 |
| `pip_l` | 14 | 14 | 21 | 30 |
| `pip_pitch` | 19 | 19 | 28 | 40 |
| `slot_l` | 42 | 36 | 50 | 72 |
| `slot_s` | 36 | 32 | 40 | 50 |
| `slot_min` | 24 | 24 | 32 | 40 |
| `card_well` | 64 | 56 | 88 | 104 |
| `card_band` | 6 | 6 | 8 | 12 |
| `badge_air` | 8 | 8 | 8 | 11 |
| `badge_air_min` | 2 | 2 | 2 | 3 |
| `foot_art` | 16 | 16 | 22 | 30 |
| `row_h` | 52 | 52 | 62 | 73 |
| `label_floor` | 15 | 15 | 18 | 26 |

Ruled as named values by the third list, 17 (d): `title_plate_s_h`, `gold_strip_h`, `badge_h` on the computer,
`card_well`. `card_band` is point 20 (a) (the iPad's and the computer's are the lead's working numbers).
`badge_air` and `badge_air_min` are the fourth list's 24 (c) (the lead's mail of 11:54 PM MT, Nov 30); the
computer's 3 px is a PROPOSAL.

Ink (fourth list, 24 (a)): on parchment every word is the one near-black ink, Bold, with no letter spacing
(`ink_text`): the tones `bold`, `tag` and `dim` are kept as names and give that ink; `danger` and `good` keep
theirs. The brown `ink_tag` is left to the word on a gold-faced badge. The ink's colour is the tool's key
(`styles.json`, treatment `ink`).

Badges (24 (b)): `w.badge(S, box, words, gold=, icon=)`. `gold=False`: the dark plate with a cream word (a
kind). `gold='word'`: the dark plate with the word in gold, an icon before it where it has one (a state on
parchment: Mutation, Evolve Ready, New). `gold=True`: the gold face with a dark word (`Evolution`; a mark on a
dark ground, as the Store's and a tab's New). In a choice card's `badges=` a state is `(words, True)` or
`(words, True, icon)` and is drawn the first way; `(words, 'face')` is the gold face. PROPOSAL: the look
follows the ground, so `w.card` on its dark frames and a direct `w.badge(gold=True)` are unchanged.
PROPOSALS of mine (the ruling is silent): `foot_art`, `slot_min`.

The one head part (points 8, 17 to 22): `w.head(S, box, words, form=, small=, seal=, rule=, counter=, among=,
tone=, word2=)`; ask `w.head_h(S, width, words, ...)` first (`.h` under the top edge, `.over` above it, `.size`,
`.lines`).

- `form='panel'`: the seal with its sprigs astride the panel's top edge (it laps 0.40 of its height over it), the
  word in gold capitals, a rule with a diamond. `w.panel(S, box, head=words, small=, counter=, rule=, seal=,
  among=, word2=)` and `chrome.modal(..., head=)` lay it; `.inner` starts under it.
- `form='plate'`: a head that stands free of any panel, on an iron plate of its own: `chrome.title_banner(S,
  title, within, crest=, counter=, small=, short=, among=)`; the counter is a pill at the plate's right end.
  `chrome.title_banner_h(S, title=, width=, small=, counter=, among=)`.
- `form='bare'`: the word on its line, the seal alone at its left, the counter at its right (a band).
  `seal='fit'`: the seal only where the width holds it beside the word at the word's best size; `counter_at=
  'under'`: the counter pill under the word (the sideways Level up's rail, third list 20 (g)). `head_h` gives
  `.seal` (whether it stands). A word on two lines takes the whole room of the head: its box is not shrunk to
  the wrapped word (MEASURED by me, 12:06 AM MT, Dec 1: a rail 144 wide, `run.card.pick_hold`, two lines at 24).
- `small=True`: the small seal and `display2`. `word2=True`: `display2` under the full seal (a prompt's title).
- `chrome.panel_width(S, head, small=, word2=, among=, least=)`: the width a centred panel takes for its head (the
  first of 361, 420, 480, 560, 640 pt at which the word stands at the best size the design box gives it;
  third list, 17 (d): at least as wide as lets its head stand at full `display2` on two lines). `w.lettering` sets its word by the same fit.
- MEASURED by me in memory, the Level up word with its counter: a small panel head is 59, 59.5, 79.5, 105 pt
  high (49.5, 50.5, 69.5, 96.5 with `rule=False`); a full one 80.5, 62, 108, 148; a plate 80, 64, 104, 140.

The header (points 23 to 26): `chrome.header(S, title, coins=, back=, bar=, within=)`, `chrome.header_h(S, bar=)`.
An iron plate across the page, Back in its box at the left, the title in gold capitals by fit, the wallet as a
small plate (`w.wallet`, `w.wallet_h`) at the right. Upright phone: the seal astride the plate's top edge and a
rule with a diamond under the word. Sideways phone, iPad, computer: the seal at the word's left inside the bar,
the pair centred, no rule (third list, 17 (d)). `bar=False`: no plate, no seal, no rule (a view
painted without a bar). Read `.body` for where the view starts, never `S.header_h`. MEASURED by me: `.body`
starts at y 152 on the upright phone, 72 sideways, 150 on the iPad, 187 on the computer.

The dim layer (points 34, 35, correction 16), no blur anywhere: `w.dim(S, over, box=)` with `over` `'menu'`
(black 60%), `'play'` (75%, over live play), `'panel'` (45%, a prompt's own layer over a run panel). `'victory'`: section 0a.
`chrome.hud(S, state, dim='play')` lays the field, the dim, then the HUD's readouts above it: lay no dim of your
own then. `chrome.modal(..., over=)`, `chrome.prompt(..., over=)`; `chrome.side_panel(dim='full')` is the play dim.

Prompts (point 20, G2R-13a point 7): `chrome.prompt(..., over='menu', among=(), within=None)`. The head part with
the title in `display2`, the lines in `body` Bold, the pair at one height. The panel is first as wide as lets
the title stand at its full size on two lines or fewer (third list, 17 (d)). `within=`: a box the prompt is centred on (the Banish
confirm on the cards' block, correction 15 (7)); it is moved as little as keeps it in the design box.

Section heads (point 33): `w.section_head(S, box, words, form='rules'|'pill'|'lead'|'side', rail=False)` (`row='line'`: section 0b, the seventh stamp) (the forms `lead` and
`side`: section 0b, the fourth stamp); `w.section_strip(S,
box, words, gold=False)` with `w.strip_h(S, gold=)`. Rules form: gold capitals in `section` between two short
rules. Pill form: a cream word in `section_pill` on an iron pill (STAND-IN: `pill.dark`); `rail=True` sets it
astride its box's top rail. The gold strip's word is `head` on a strip `S.gold_strip_h` high.

Tabs (correction 13, the line "Rows"; built by the tab row helper, `dk/tabs2.py`): `w.tabs(S, box, items,
selected, layout=, focus=, locked=, new=, rows=)`, `w.tabs_h(S, items, width, layout=, new=, rows=)`,
`w.tab_plan`, `w.tab_sizes`. Every tab of a set wears one size. The first that holds: (a) equal widths at the
kind's size; (b) widths as the words ask, side room from `S.tab_pad` down to `S.pad_s`; (c) the same at
`S.label_floor`; (d) two lines. A set takes more rows, up to `rows=`, before its letters step down. The rows a
view does not name: ONE (third list, point 18); a set that does not hold in one row then stops and tells you to
pass `rows=` to both `tabs_h()` and `tabs()`. Named so far by the lead: the upright Store two rows, Settings two
rows of three, the Outfitter two rows on every shape, the upright Codex one. `.step`, `.mode`, `.size`,
`.lines`, `.cells`.

Picture tiles (point 29, the third list's point 19, the fourth list's points 21 and 25; built by the tile form
helper, `dk/tiles.py`): `w.tile_grid(S, width, n, cols= or least=/most=, names=, lines=, name_at='under'|'right',
tall=, high=, foot=, foot_w=, ground=, tapped=)` gives a grid: cut the room with its `.height`, lay with `.cells(box)` and
`.tile(cell, art, name=, lines=, selected=, focus=, locked=)`. `w.tile` for one. Every name in `name` on up to
two lines, one room for all. `name_at` is yours to say, once for the grid, and is needed with words; the library
does not guess it.
- `'under'`: the words under the picture, inside the rim; the picture keeps half the room or more, else the grid
  gives up a column (19 (d)).
- `'right'`: the wide tile (point 21): the picture a square as high as the tile inside its rim, at the leading
  edge; the words centred in the rest. As high as its words and never under `S.row_min` where it is tapped: at
  that floor 52 high with a 47 pt picture on the phones and the iPad, 73 with 66 on the computer (MEASURED by
  the helper). STAND-IN: rim and ground drawn by code in the colours MEASURED on `well.art` (#585051, #272221),
  the chosen tile's gold line 2 pt; `card.frame.dark` is not used for a tile.
- `'under'` with `tall=True`: the tall tile (point 25): picture over name over a line, all inside the rim, the
  wide tile's rim and ground; the picture's room is set by the tile's width and the well's proportion; one
  height for the grid, the tallest tile's (`high=` raises it, never lowers it); `foot=` keeps room under the
  words for a thing of the screen's own (the tile's `.foot`). A tall grid never takes fewer columns: where a
  single word of a name or a line does not hold in the tile's width the plan comes back as wide tiles in two
  columns, or one (`plan.tall` False, `plan.fell` says why); with `foot=` it falls to ONE column of wide tiles
  and needs `foot_w=` for that. Where every word holds and a name or a line needs more lines than it may take,
  the grid stops with a sentence (25 (f)).
- A button on the one-column wide tile (25 (e)): `name_at='right'`, `cols=1`, `foot=`, `foot_w=`: along the
  tile the picture, the name, every other line (the price) in a column of its own, then a room `foot_w` wide at
  the trailing end, as high as the tile inside its rim and never under `S.row_min`; the tile's `.foot` is that
  room and the screen lays its button in it. In two columns a wide tile takes no button (it stops). The plan
  gives `.foot_h`, `.foot_w` and `.side_w` (the width of the lines' column, one for the grid); a single
  `tiles.tile(...)` takes `foot_w=` and `side_w=` the same way (`side_w` left out: what its own lines need).
- The code-drawn tiles (wide and tall), the chosen tile's gold line and the ground dim have a cut corner of 3 pt
  (`cut`, `corner(S)` in `dk/tiles.py`, version 7; 25 (d)); none carries `radius`. The tile on `well.art` (a
  part) keeps its focus ring as it was. `radius` and `cut` on one element is a MISS of the tool: write one.
- The padlock stands at the centre of the foot on every tile, 0.18 of the tile's short side high, never under
  12 pt. `ground='dim'`: black 25% over a locked tile's ground, never on the picture; off unless your painting
  shows it. `w.tile_cell` is gone.

The choice card of a run (point 28, correction 14, the third list's point 20, the fourth's points 22 and 24):
`w.choice_card(S, box, name=, art=, kind=, rank=, rank_words=, stats=, desc=, foot=, badges=, form=, open=,
badge_air=, frame=, among=, corner_w=)`, `w.choice_card_h` (`.h`, `.over`, `.top_h`), `w.choice_in`.
One form for every card of every hand of a shape, `w.choice_form(S)`:
- `'across'`, the upright phone (20 (b)): two columns with a hairline between. Left, as wide as the well, the
  rank words and the pips ask (78 pt at 100%): the well, the rank words, the pips. Right: the name in `name_l` on
  one line with the kind pill at that line's right end (on two where it must, the pill at the end of the last),
  the stat lines in `small` Bold at a pitch of 1.1, each on one line where it holds, and under a hairline the
  foot line or lines in `fine`.
- `'columns'`, the sideways phone (20 (g)): a row: the well | the name with its pill, the foot under it | the rank
  words over the pips | a hairline | the stat lines. PROPOSAL: the well is `S.card_well` (56, the third list's
  17 (d)) where 20 (g) says 64.
- `'tall'`, asked for (cards side by side on the iPad and the computer, as painted).
- `open=` (22 (c), (d)): a hand shown ONE OPEN. Which shape and Text size that is, the screen fixes by a count of
  its heaviest hand, never per hand (the two phones at 125% and 150%, the iPad at 150%, the computer never).
  `open=False`: closed: the well at the left, the name with its pill, under it the rank words and the pips on
  one line. `open=True`: the same top, standing where the closed one's does (`.top`, `.top_h`), then a hairline,
  the stat lines and the foot lines over the card's whole inner width. Upright: give each card's dict its
  `open` and lay the hand with `w.choice_fit`; each card then has its own height. A wide shape is two halves:
  the choices closed and stacked at the left, the choice in focus at the right: on the iPad the tall card
  whole, on the sideways phone `w.choice_pane(S, box, stats=, desc=, foot=)` (`w.choice_pane_h`), a pane with
  the lines only; the row in focus wears `state='selected'` and the pane wears the same rim by itself.
  `w.choice_card_w(S, c, art=)` is the width a closed row asks with its name on one line; `least=True` the
  least it can take (the name on two lines). `w.choice_fit(across=True)` with `open` stops with a sentence.
- A tapped card is never under `S.row_min`.
- Badges ride the top edge, half above it (`.over`); wider than the edge, they go inside as a row over the name.
  `badge_air` (24 (c)): from the riding badges' feet to the name: `S.badge_air` (8) where the hand holds with
  it, else `S.badge_air_min` (2); one value for all the cards of a hand and the first thing a hand gives up.
  `w.choice_fit` tries both and gives `fit.badge_air`; a card laid alone takes 8 unless told. PROPOSAL: it is
  counted to the capitals of the name's first line (what the eye sees), and to the kind pill's top where the
  pill stands under the badges. It costs height only where the name's column rules the card: MEASURED by me,
  upright phone 335 wide at 100%, a card of four stat lines and one foot line 125.5 at 2 and 131.5 at 8.
Every Card Frame on a choice card is drawn with a band of `S.card_band` (6 pt on the phones, 8 on the iPad,
12 px on the computer; 20 (a)): the library writes the element's `slice_pt`, the piece's own slice scaled, so a
bought frame never changes a card's size. The words stand `choice_in` inside the edge: on the phones 10 at the
sides, 8 at top and foot. STAND-IN: the kit frame for the painted bevel.
A hand: `fit = w.choice_fit(S, room, cards, face='choice', across=)`, then `w.choice_card(S, cell, **fit.kw, **c)`
for each: one name size for the hand, the room over a card for its riding badges kept (`fit.over`); side by
side the cards are `'tall'`. What a hand gives up, in order: the air under the badges, the padding between the
cards down to `S.pad_min` (8), the pictures down to `S.art_min` (48; pass `art=` for less). The helper lines
under the tools and the strip are the screen's (22 (a), (b)).
`corner_w=` (on the card, on `choice_card_h`, in a card's dict): room kept free at the right end of the top edge
for a thing of the screen's own (a key cap): the badges stay centred where the corner then holds it, else move
left, else go inside; `.corner` is that box. With no `corner_w`, `.corner` is the free edge at the badges'
right, or the whole edge. Example: `_example_parts.py`, `choice` (the phones at 125% and 150% one open).
`w.build_strip(...)`, `w.strip_panel(...)` (the strip in an iron panel of its own), `w.kind_pill`.

Lists: `w.damage_rows` sets the weapon's name in `name`; where a name's longest word does not stand beside the
numbers, every row sets its numbers on one line under its name.

What a writer's module must change, call by call: `chrome.header` (new form; read `.body`); `chrome.title_banner`
(the counter is a pill on the plate; another height); `chrome.prompt` and `chrome.modal` (the head part:
`head=`; other heights); `w.dim(S, over)`; `w.tabs(rows=)`; `w.section_strip` and `w.section_head` (roles; the
gold strip's height); `w.icon_box` for the gear (`S.gearbox`); `name_s` (use `name`); every size and type cell
above. A box cut with a number of your own for any of these stops the build by name: ask the `_h` call.

## 0a. G2R-13 Part 2 (`g2/part2/PART2-RULING.md`, P2-55): the early release (Dec 1, 1:35 AM MT)

What is live of Part 2. The rest of P2-55 comes with the next stamp and is listed at the foot of this section.
Where this section and section 0 differ, this one stands.

Roles (the type table above has their cells):
- `lock` (P2-3): 16, 16, 20, 30, Bold: the pair of lines that says how a locked thing is won, wherever it stands
  (a pane, a foot bar, a card, under a button). `chrome.lock_line` sets both lines in it: the deed bright, the
  place in the second ink (PROPOSAL: tone `dim`).
- `call` (P2-7): 21, 21, 30, 55: a short call to the player on the field (`Hold to ride`, the boss warning's
  name). Gold; tone `plain` is cream. PROPOSAL: it grows with Text size, as `name_l` does.
- `boss_name` (16, 16, 22, 34) and `boss_tag` (16, 16, 26, 32): the cells of `value` and `section_pill`, fixed
  (SHARED S5, P2-32; LR327 (1): they do not grow). PROPOSAL: roles of their own, so no module passes a flag.
- `hud_clock` with `tone='outline'` (P2-15, `hud 3`): the bare clock's outlined numerals; the tool's style
  `hud_clock_outline` where `styles.json` holds it, `number` until then.

The fact row (P2-4): a label in `body` Bold, a value in `value` Bold, gold or cream, on one line.
`w.fact_rows(S, box, rows, form=None|'plate'|'cells', gold=True, lined=False, pitch=None, name=)`,
`w.fact_rows_h(S, width, rows, form=, ...)`; one row: `w.fact_row`, `w.fact_row_h`. `rows` is a list of
`(label, value)`.
- `form=None`: bare lines at a pitch of 1.1, the label at the left, the value at the right; `lined=True` draws
  a hair line between the rows (a stats block).
- `form='plate'`: each row on its riveted plate, label left, value at the right end (the wide form of
  `remap_keys 4`).
- `form='cells'`: the narrow form: a label cell, an upright gold line, the value centred, two lines where needed.
- The gold lines of Victory and Defeat are fact rows (`victory Q5`): `w.R(label, amount)` now sets the coin
  before the label, the label in `body` Bold, the amount in `value` Bold; the total in `head` with its figure in
  `number_l`; a note in `small`. Where one label's longest word does not stand beside the amounts, every row sets
  its amount under its label. The rows are taller than before: ask `w.result_rows_h`.

The notice plate (P2-5): one plate for every sentence the game says over the field or over a panel (a teach
caption, the found banner, `got away`, a lesson): `w.notice(S, box, words, lines=2, gold=(), lead=None, name=)`,
`w.notice_h(S, words, width, lines=2, lead=)`, `w.notice_w(S, words, most=, lead=)` (as wide as its words ask on one
line, no wider than `most`), `w.notice_in(S, words, width)` (from each end of the plate to its words at that width). The
words are `body` Bold in cream, centred, with 6 pt of air over and under (`w.NOTICE_AIR`). `words` may be a
list of two lessons: they stand side by side with an upright line between where both hold on one line each,
else one under the other with a hair line (P2-41: the first hand on a phone). `gold=[N(...)]` sets those words
of the sentence in gold (a found weapon's name). `lead=` is a picture or an icon before the words.
STAND-IN: the kit's `plate.pointed`. MEASURED by me (1:18 AM MT, Dec 1, in memory): one line is 31.5 high on
the phones, 36 on the iPad at 100%; the ends are 12 upright, 10 sideways, 14 on the iPad, 22 px on the computer.
`w.caption` and `w.caption_h` are the same plate now (they call it): a caption is taller than it was.

The parchment strip (P2-5): `w.parchment_strip(S, box, words, name=)`, `w.parchment_strip_h(S, words, width)`,
`w.parchment_strip_w(S, words, most=)`: a line on parchment in `small`, near-black ink (the evolution's recipe).
STAND-IN: drawn by code, fill #e6b06a (MEASURED by me: the mean of `floor.parchment`), line #4a3018, corner cut 3.

The gold block (P2-55, `chest 9`), one block for the chest, Victory and Defeat: `w.gold_block(S, box, amount,
war=None, align=)`, `w.gold_block_h(S, war=False)`. A dark pill `S.gold_block_h` high (48, 45, 69, 88) with
the coin, an upright line and the figure in `number_l`, gold. The war chest's line stands UNDER the pill in
`small` Bold (count rules, P2-55: `number_l` and a `small` line do not hold inside 48 and 45): with it the
block is 69, 66, 95, 125 high at 100% (MEASURED by me). `.plate` is the pill's box. STAND-IN: `pill.dark` and
`icon.coin` for the rimmed pill and the coin stack (K). `S.gold_strip_h` stays (P2-29).

Buttons: `w.button(S, box, words, 'second2', gold=True, helper=)` is the gold face of `second2` (P2-26: the
one thing to do next on the Main menu): `button.gold`, dark word, the helper in near-black ink. `chrome.skip`
is `tool` and iron now (SHARED S6, P2-37): `S.tool_h` high; ask `chrome.skip_w(S)`.

Pips in a row (P2-55, `upgrades UQ2`): `w.pips(S, box, filled, total, kind=, row=True)`, `w.pips_w(S, total,
row=True)`: `S.pip_row` (10, 10, 14, 20) at a pitch of `S.pip_row_pitch` (14, 14, 20, 28).

The dim: `w.dim(S, 'victory')` (P2-14: black 50%, `shapes.VICTORY_DIM`): the tool's layer `"dim": "victory"` (in the
tool since 1:27 AM MT, Dec 1).

`w.equip_w(S, word)`: the width of `EQUIP` at a foot bar's trailing end (P2C-29, which changed P2-22): on every
shape what the word at the plate's full word size and the plate's ends ask at `main` (157, 147, 195, 274 at 100%,
MEASURED by me). `S.equip_w` is not read.

Named values of Part 2 and of SHARED.md (S1, S2, S4, S7), `S.<name>`; 0: the shape has none:

| name | upright phone | sideways phone | iPad | computer (px) |
|---|---|---|---|---|
| `hud_slot` | 24 | 28 | 44 | 72 |
| `resume_tile` | 48 | 58 | 72 | 108 |
| `side_lost_w` | 0 | 269 | 348 | 668 |
| `side_fallen_w` | 0 | 309 | 400 | 718 |
| `equip_w` (not read since P2C-29) | 139 | 0 | 0 | 0 |
| `boss_bar_h` | 16 | 16 | 24 | 38 |
| `boss_bar_w` | 0 | 296 | 400 | 625 |
| `boss_bar_x1` | 377 | 0 | 0 | 0 |
| `supplies_well` | 96 | 84 | 132 | 156 |
| `loadout_preview_min` | 120 | 120 | 120 | 120 |
| `loadout_preview` | 150 | 150 | 150 | 150 |
| `gold_block_h` | 48 | 45 | 69 | 88 |
| `cap_slot_h` | 29 | 29 | 29 | 43 |
| `pip_row` | 10 | 10 | 14 | 20 |
| `pip_row_pitch` | 14 | 14 | 20 | 28 |
| `hero_start_w` | 308 | 235 | 311 | 530 |
| `hero_continue_w` | 353 | 318 | 457 | 713 |
| `hero_title_w` | 331 | 303 | 0 | 0 |
| `lettering_title_w` | 335 | 305 | 630 | 720 |
| `lettering_main_w` | 312 | 256 | 466 | 573 |
| `lettering_main_card_w` | 0 | 218 | 0 | 0 |
| `action_col_w` | 343 | 306 | 456 | 796 |
| `knight_marker_h` | 68 | 68 | 100 | 116 |
| `knight_land_h` | 68 | 68 | 100 | 168 |
| `node_seal` | 52 | 56 | 92 | 128 |
| `buy_tile` | 94 | 94 | 120 | 160 |
| `prompt_plain_w` | 0 | 530 | 770 | 1016 |
| `prompt_buy_w` | 0 | 470 | 635 | 1060 |
| `prompt_refund_w` | 0 | 0 | 467 | 1000 |
| `pause_w` | 0 | 0 | 788 | 1180 |
| `pause_h` | 0 | 0 | 0 | 820 |
| `outfitter_preview_h` | 190 | 0 | 0 | 0 |
| `notice_w` | 348 | 357 | 500 | 934 |
| `map_panel_w` | 0 | 216 | 0 | 440 |
| `level_panel_w` | 0 | 277 | 360 | 633 |
| `chest_card_pic` | 85 | 62 | 125 | 186 |
| `knight_l` | 32.1 | 32.1 | 49.3 | 80 |

`shapes.SEAL_LAP` 0.40 (P2-9). `shapes.PAUSE_LEFT` 0.40 (S7: Pause's left column). `loadout_preview_min` and `loadout_preview`: the ruling gives one number each
(PROPOSAL: taken for all four shapes). `cap_slot_h` on the iPad: the phones' (PROPOSAL).

The Pause box is the tool's (`rules.json`, since 1:27 AM MT, Dec 1): 48, 48, 64, 76 (`hud 7`); `S.pause_box` reads it.

Sizes read off a painting (P2-31): `S.painted(name)`. The screen's writer reads the size with the measurer's
table, writes it in its `DIFF.md` with the sheet, and asks me for the row; a module never types it. Named so far:

| name | upright phone | sideways phone | iPad | computer (px) |
|---|---|---|---|---|
| `boss_plate_h` | 25 | 25 | 36 | 53 |
| `stat_plate_w` | 106 | 164 | 235.5 | 361 |
| `stat_plate_h` | 49 | 33 | 56 | 88 |
| `defeat_stat_w` | 0 | 0 | 0 | 466 |
| `defeat_stat_h` | 0 | 0 | 0 | 62 |
| `victory_ribbon_w` | 232 | 135 | 194.5 | 233 |
| `victory_ribbon_h` | 55 | 33 | 75 | 86 |
| `evolve_part_w` | 148 | 154 | 227 | 379 |
| `evolve_part_well` | 108 | 120 | 190 | 310 |
| `evolve_reveal_w` | 298 | 215 | 370 | 600 |
| `evolve_reveal_well` | 196 | 130 | 215 | 320 |
| `evolve_rest_w` | 311 | 520 | 329 | 525 |
| `evolve_rest_well` | 150 | 0 | 140 | 180 |
| `evolve_part_seal` | 20 | 21 | 28 | 39 |
| `evolve_choice_w` | 361 | 520 | 413 | 612 |
| `evolve_choice_w2` | 361 | 363 | 361 | 563 |
| `evolve_tilt` | 8 | 8 | 8 | 8 |
| `evolve_tilt_new` | 5 | 5 | 5 | 5 |
| `chest_card_w` | 130.5 | 122 | 194 | 314 |
| `chest_card_gap` | 12 | 17 | 32 | 43 |
| `chest_cards_top` | 229 | 137 | 248 | 390 |
| `chest_w` | 174.5 | 172 | 214 | 430 |
| `chest_foot` | 724 | 375 | 682 | 942 |
| `chest_lock_tile` | 90 | 80 | 131 | 200 |
| `chest_lock_gap` | 14 | 30 | 42 | 85 |
| `chest_lock_rise` | 14 | 10 | 10 | 10 |
| `chest_lock_foot` | 543 | 239 | 438 | 634 |
| `mount_name_plate_w` | 0 | 0 | 720 | 1008 |
| `mount_name_plate_h` | 0 | 0 | 78 | 109 |
| `chest_fan_turn` | 8 | 8 | 8 | 8 |
| `chest_fan_item` | 149 | 93 | 150 | 248 |
| `chest_peak_w` | 129 | 122 | 194 | 314 |
| `chest_peak_w3` | 120.5 | 111 | 193 | 290 |
| `chest_peak_w5` | 100 | 100 | 153 | 280 |
| `resume_card_art_w` | 118 | 88 | 150 | 210 |
| `resume_card_art_h` | 97 | 56 | 106 | 154 |
| `stat_plate_gap` | 4 | 4 | 6 | 16.5 |
| `damage_row_h` | 28 | 28 | 37 | 49 |
| `gold_strip_share` | 0.6 | 0.6 | 0.6 | 0.6 |
| `fallen_ring_l` | 3 | 3 | 3 | 3 |
| `credits_w` | 0 | 562 | 736 | 1094 |
| `credits_top` | 54 | 27 | 70 | 74 |
| `credits_foot` | 802 | 353 | 686 | 1014 |
| `credits_map_w` | 0 | 245 | 389 | 566 |
| `forge_panel_share` | 0 | 0 | 0 | 0.72 |
| `upgrade_card_share` | 0 | 0.46 | 0.46 | 0 |
| `resume_land_w` | 0 | 110 | 136 | 205 |
| `resume_land_pic_min` | 0 | 100 | 124 | 186 |
| `codex_emblem` | 56 | 0 | 0 | 0 |
| `codex_armoury_well` | 103 | 70 | 0 | 0 |
| `codex_cell_w` | 112 | 0 | 0 | 0 |
| `codex_cell_h` | 115 | 0 | 0 | 0 |
| `codex_cell_pitch` | 0 | 0 | 186 | 349 |
| `lost_w_large` | 0 | 309 | 0 | 0 |

The rest of P2-55 is live since the stamp: section 0b.

## 0b. G2R-13 Part 2: the stamp (Dec 1, 2:29 AM MT; the writers' asks after it: Dec 1, 3:23 AM MT, 4:05 AM MT, 4:49 AM MT and Dec 1, 6:31 AM MT)

The rest of P2-55 and what the writers asked for by Dec 1, 6:31 AM MT. Where this section and an older one differ, this one
stands. Every call below is in `screens/_example_parts.py`, moments `part2b`, `buy2` and `restart2`.

Changes to calls that were in use (tell me where one bites):
- A button and a notice are laid for their key's widest fill (G2R-1), as the lint reads them with `--longest`:
  `Redraw (99)` holds where `Redraw (3)` is drawn; a notice with a blank plans its lines for the longest value.
- `w.notice` breaks a sentence by P2-57 itself where `measure.sentence_break` says `by_width` (`.cut` says where);
  it keeps 1 pt of room back, so a plate the lint would count a point short takes the next line.
- `w.notice_w` is never wider than `S.notice_w` (348, 357, 500, 934: P2C-31).
- `chrome.banner` is SHARED S3: its words are `label`; `Take over` is gold, `Retry save` and `Export code` iron;
  one row where the words stand on one or two lines beside the buttons, else the buttons take a second row, two
  as equal halves, one at the full width. MEASURED by me at 100%: `cannot_save` is 89 high on the upright phone.
- `chrome.prompt` with `kind='warn'` makes Cancel the gold `main` (SHARED S8). A width given to a prompt is where
  it starts: where its words do not hold the box's height there, it widens by the ladder (it stopped before).
- `w.Scroll` writes `"clip": "y"` (a list that scrolls down) or `"x"` (across): P2-52, the sides are not cut.
- `Screen` groups buttons for one size per group only inside one dim layer (a dimmed parent's buttons are not
  grouped with the prompt's).
- `w.head_fit` says 3 lines where a word takes 3 at its last size (it said 2).
- `w.section_head(form='rules')`: the rules never end past the box (a box of no whole width).

Buttons:
- `w.button(S, box, words, kind, price=6000)` (SHARED N11; kinds `w.PRICE_KINDS`: hero, main, second, dock,
  small; no icon of its own): the word, the coin and the figure as one group on the plate, `BUY (coin) 400`.
  With `state='disabled'` the plate is dead and still reads its price. `w.button_w`, `w.button_holds` and
  `w.button_step` take `price=`; in `w.buttons_step` and `w.buttons_widths` an act may be
  `(words, kind, {'price': 6000})`. `.word`, `.figure` are its two children. PROPOSAL: the gap from word to
  coin 0.30 of the word's size, the coin 0.95 high, coin to figure 0.20 (`PRICE_GAP`, `PRICE_COIN`, `PRICE_AIR`).
- `w.price_pill(S, box, price)`, `w.price_pill_w(S, price)`: the Buy prompt's price on the gold block's pill,
  `{price}` with no plus sign (`w.gold_block` reads `+{amount}`, gold won). Height: `w.gold_block_h(S)`.
- `w.foot_bar(S, box, action=K(...))` or `(..., lines=[w.L(...), ...])`, `w.foot_bar_h(S, width, sets)` (P2-22,
  P2-48, P2-49): `plate.row`; its one button is `main` at the trailing end, `w.equip_w` wide; or words in its
  place, centred. `sets`: every list of lines that may stand there, so the bar has one height (P2C-11 below:
  64, 60, 88, 113 with the button alone). `.button`, `.inner`.

Text:
- `text(S, box, words, role, scales=False)`: a role that grows, held at its 100% size (a name in `call` that
  must not grow). `w.fits(..., fixed=)` the same.
- `w.section_head(..., tone='plain')`: cream words (the form `rules`).
- `w.text_box(S, box, hint=K(...))`: the hint of an empty box, the dim ink (`small_dim`) at `body` size (P2C-42,
  Dec 1, 2:47 AM MT: not read as text already entered; MEASURED by me: `#d9d0bd` on the box's floor `#0d0b09` is
  12.8 to 1). It was cream in the second stamp.
- `w.sheet_caption(..., shade=False)`: no dark band under the caption.
- `w.lettering(S, box, words, width=S.lettering_title_w)` (P2-8, P2-29, P2-45): the word is set at the
  size that makes it that wide (P2C-62 (b): section 0b, the fifth stamp; cut the box with `w.lettering_h(S,
  compact, alone, w=, width=)`); crest and rule are laid to the word. `alone=True`: the word alone (the
  sideways Main with a Resume card); `w.lettering_h(S, compact, alone)`. `.word_w`.

The notice plate, more: `role='body'|'call'` on `w.notice`, `w.notice_h`, `w.notice_in`, `w.notice_w` (`Hold to
ride` is a `call`); `lead=` may be a function that takes the lead's box and gives the element (a lead drawn by
code).

The note: `w.note(S, box, words, icon=True, plate=True, lines=3, valign='top')`, `w.note_h(S, words, width,
icon=, plate=, lines=)`: a warning triangle, an upright line and the words in `body` on a dark plate; or bare
(`plate=False`). `role='small'` and `w.note_w`: section 0b, the fifth stamp. PROPOSAL: its colours (`w.NOTE_INK`), drawn by code (K).

Prompts: `chrome.prompt(..., width='plain'|'buy'|'refund', stack=False, icon=None, cancel_kind=None, note=None,
note_icon=True, step=0, coins=None)`.
- `width` (SHARED S7): the family by name. `'plain'`: as wide as its longest line asks on one line, up to
  `S.prompt_plain_w`; the upright phone keeps the full column. `'buy'`, `'refund'`: `S.prompt_buy_w`,
  `S.prompt_refund_w` where the shape names one (0: leave `width` out).
- `stack=True` (`pause 6`): the action above, Cancel at the foot, at the panel's width. `icon=`: an icon on the
  action. `cancel_kind=`: Cancel's kind where S8 does not say it (PROPOSAL: Delete's first step, `'second'`).
- `note=`: the note part under the body. `step=1`: the head one step down (SHARED N5).
- `coins=` (SHARED N2): give what `chrome.parent()` returned; the parent's wallet is drawn again above the dim
  layer at its own place. `.wallet`. `chrome.wallet_above(under)` is the same for a panel of your own.
- `chrome.modal(..., step=, back=, foot=)` passes these to its panel.

Panels: `w.panel(..., back=True, foot=<height>, step=)`: Back inside the head at its left (`.back`); a foot band
under a hair line (`.foot`, `.foot_in`; `campaign_ending 7`); `.inner` is the room between. `w.panel_head_w(S,
width, back=False)`: the head's room for `w.head_h`. `w.tall_panel_box(S, over=None)`: the box of a panel that
takes the page's height. `w.panel(S, box, crest='small')`: the small seal alone on the top edge (`store 8`).
`w.head`, `w.head_h`, `w.head_fit` take `step=`.

Settings: `w.lined_well(S, box)` (`.inner`) and `lined=True` (or `'last'` for the last row) on `w.toggle_row`,
`w.slider_row`, `w.stepper_row`, `w.value_row` (`settings 5`): rows with no plate of their own, a hair line
under each but the last. PROPOSAL: the well's colours (`w.WELL_INK`), drawn by code (K).

Keys and maps:
- `w.cap(S, box, glyph, slot=True)` (`remap_keys 12`): the small cap, `S.cap_slot_h` (29, 29, 29, 43), its
  letters in `small`, centred in a slot (the box).
- `w.node(S, box, state, number, under='tick'|'padlock')` (P2-46): the seal up to `S.node_seal`, the number in
  `number_l`, the mark under the number. PROPOSAL: the mark 0.27 of the seal, a badge 0.48.

A thing in the round:
- `w.turn_box(S)`: the side of a turn arrow's box. Read it, never `S.iconbox`, where you lay a thing beside the
  arrows. It is `S.tool_h` (52, 52, 64, 76: `loadout 7`, P2C-28).
- `w.turn_arrows(..., plain=True)`, `w.turning(..., plain=True)` (P2-48): bare arrows with no plate, free at the
  two sides at mid height, the figure between them.

Chrome:
- `chrome.header(..., lap=True)` (P2-44, `store 2`: Store, Land view, Codex, Stable, Upgrades): on the upright
  phone the seal laps above the page's top and the plate starts at the page's top; nothing changes on the other
  shapes. `.lap` is how far (12 pt). How it reads under the Dynamic Island is UNKNOWN (P2-44).
- `chrome.side_panel(S, 'lost'|'fallen', height, ...)`: the width by name (`S.side_lost_w`, `S.side_fallen_w`).

Tiles (`dk/tiles.py`, the tile form helper's version 9): `plan = tiles.tile_grid(..., name_at='under',
high=<pt>)` the low tile; `divider=True`; `name_role='name'|'small'`; two pictures in one tile:
`plan.tile(cell, body, back=<path>, stand=<share>, back_anchor=[fx, fy])` (`codex_bestiary Q7`). See P2C-25
below for the low tile's height, the names' colour and the padlock.

Named values added, `S.<name>`: `notice_w` 348, 357, 500, 934 (P2C-31); `map_panel_w` 0, 216, 0, 440; `level_panel_w`
0, 277, 360, 633; `chest_card_pic` 85, 62, 125, 186; `knight_l` 32.1, 32.1, 49.3, 80 (1 L, STATED
BALANCE-feel.md lines 57 to 60). New rows of `S.painted()` are in the table of section 0a.

Not in the library (each stays in its writer's module until the end read, when I lift what two screens share):
the stat plates and the damage rows (`screens/victory.py`); a row with name, pips and price on one line
(Upgrades); the World map's header of three plates (it uses `within=`); `second2` with two helper lines, an
icon seat or a taller plate (Title); a chip on two lines, a gold plate that is read, a laurel (Codex).

### The first corrections of Part 2 (`g2/part2/PART2-CORRECTIONS-1.md`, P2C-1 to P2C-34), in the same stamp

Where a line here and a line above differ, this one stands.
- P2C-4, the notice plate's two skins: `w.notice(..., skin='lesson'|'notice')`, the same on `w.notice_h`,
  `w.notice_in`, `w.notice_w`. `'lesson'` (left out: this one) is `plate.lesson`, the bevelled plate, for a
  lesson that waits for the player; `plate.pointed` stands in (K). `'notice'` is `plate.notice`, for a notice
  that passes (the found weapon, a land's rule, the got-away line): a flat dark face, a thin gold rim, one small
  flat stud at each end, drawn by code until the kit paints it (PROPOSAL: its colours `w.NOTICE_FLAT`, its cut
  corners 4 pt). The flat skin's ends are shorter, so its words have more room. `.skin` says which.
- P2C-31: `S.notice_w` is 348, 357, 500, 934. At 125% and 150% a notice may take one line more (three with
  `lines=2`), on every shape as before: the ruling names the two phones, and MEASURED by my count one lesson on
  the iPad at 150% needs the third line in 333 pt (the lead rules). A picture given as `lead` (no `lead_w`) gives way to one line's height before a line is added (PROPOSAL: that
  size). The found line's break before the weapon's name is the lessons writer's (`screens/found_banner.py`).
- P2C-10, the gold block: the coin, the line and the figure, nothing else, 48, 45, 69, 88 high. `war=`: the war
  chest's line stands on a dark pill centred just over the block, in `small` Bold (`.war`); the pair is 69, 66,
  95, 125 high at 100% (`w.gold_block_h(S, True)`). PROPOSAL: the pill's colours (`w.WAR_PILL`), drawn by code
  (K). `amount` may be words (`F('—', ...)`: Defeat's total with nothing to count), drawn as they are.
- P2C-11, the foot bar: `w.foot_bar_h` is the larger of the `main` plate plus `S.pad_s` and the fullest lines
  with the row plate's inset. MEASURED by me with the button alone: 64, 60, 88, 113 (it was 56, 52, 80, 102).
- P2C-29: `w.equip_w(S, word)` is on every shape as wide as the word at the plate's full word size and the
  plate's ends ask. MEASURED by me for `EQUIP`: 157, 147, 195, 274 (the ruling's "about 148" is the sideways
  phone's). `S.equip_w` (139) is not read any more.
- P2C-28: `w.turn_box(S)` is `S.tool_h`: 52, 52, 64, 76 (it was `S.iconbox`: 48, 48, 56, 76). `w.turn_arrows`
  and `w.turning` draw their arrows at that size: a screen that laid a thing beside them with `S.iconbox` reads
  `w.turn_box(S)`.
- P2C-33: `w.choice_card(..., head_h=, foot_h=)` on the tall card: cards read across share the height of their
  head (picture, name, rank) and of their foot, so the two rules of every card stand level.
  `w.choice_fit(S, room, cards, across=True, face='choice')` gives both in `fit.kw` (and `.head_h`, `.foot_h`):
  a screen that passes `**fit.kw` changes nothing.
- P2C-23 (g), one line that carries two sizes: `w.line2(S, box, [w.L(K(...), 'label'), w.L(F(...), 'value')],
  align=, valign=, gap=)`, `w.line2_w(S, parts)`, `w.line2_h(S, parts)`: the parts stand side by side on one
  baseline (read on each font), a word space between (PROPOSAL: 0.25 of the smaller size, `w.LINE2_GAP`); each
  part is an element of its own in its own role. `.parts`, `.b`.
- P2C-25, P2C-8, the tiles (`dk/tiles.py` version 9, the tile form helper's): the low tile is 110 high with its
  rule at 5.5 pt (7.5 px on the computer: the helper's working value); a lord-locked tile carries the padlock
  alone; the padlock stands on the picture, centred at its foot, on every form; a tile's name is cream, and
  gold on the tile laid with `selected=True` or `focus=True`. A grid or tile with no tone had gold names: now
  cream. `tone='plain'` is still taken; any other tone on a tile's name stops.
- P2C-32, the focus ring under a lapping badge or key cap: the compose tool's, live in `compose.py` since
  2:24:56 AM MT (STATED by its builder, Dec 1, 2:25 AM MT). Nothing changes in `w.choice_card`.
- P2C-9, the names: `damage_row_h`, `fallen_ring_l` (with `S.knight_l`), `map_panel_w`, `outfitter_preview_h`,
  `loadout_preview` are named above; the second key cap is `S.cap_slot_h` (0.6 of its slot: 29 of 48, 43 of 72).
  `S.painted('mount_name_plate_w')` 0, 0, 720, 1008 and `('mount_name_plate_h')` 0, 0, 78, 109 (the Stable
  writer's; the computer's is its PROPOSAL).

### After the second stamp: the writers' asks (the third stamp)

- `chrome.header(S, title, ..., among=(), coins_most=None, drop_seal=False)`: one form whatever the header carries. The title's
  step, its box and its row are laid for the title's key at its widest fill (G2R-1: `menu.map.land_name` is laid
  for the widest land name, with no call), for every title in `among=` (a list of words: the other titles the
  same header carries) and for the wallet at `coins_most=` (a number, or `True` for the text file's longest
  `{gold}`, `9,999,999`). The title's box is as wide as the widest. `drop_seal=True`: on the sideways phone, the
  iPad and the computer the seal beside the word gives way (not drawn, `.seal` False) before the title takes a
  row of its own; left out, the seal is kept and the title takes its row, as before (the Codex probes the header's
  least width by that row).
  A header whose title is plain words and that gives no `coins_most=` is laid as before, but for the row of
  its own. PROPOSAL (mine): every header that shows a wallet gives `coins_most=True`, so nothing under it moves
  when the gold grows.
- A title on a row of its own stands between the plate's corner rivets: the row is the plate's width less, at
  each end, the rivets' reach and `S.pad_s` (`w.plate_ends('header.plate', h, whole=True)`: 0.31 of the plate's
  height, MEASURED by me on the kit's piece; the word's rows alone are 0.12), and the title takes the first step
  that holds there. It was the plate's width less `S.pad` at each end (MEASURED by the Land view writer's
  picture, Dec 1, 3:00 AM MT: a title 294.4 pt wide in 337 stood on the two rivets). On the upright phone the
  widest land name stands at 24, not 28, on every land.
- `w.Scroll`: a list cut over and under only (`"clip": "y"`) warns of a cut focus ring only over and under; a
  row (`across=True`, `"clip": "x"`) only at its two ends.
- Lined rows keep the rule's least gap themselves. `w.setting_row_h(..., lined=True)`: a row in a lined well has
  no plate (no band to keep clear of) and no gap to the next row, so its height is its control's touch height
  and `S.gap` (a stepper's, a slider's row), or the rule's least tapped row (`S.toggle_row_min`: 52, 52, 52, 73)
  and `S.gap` (a toggle's row, a value's row), and never under `S.row_h`. At 100%, MEASURED by me: toggle 60,
  60, 62, 84; stepper 56, 56, 62, 73 (on a plate: 61, 61, 65, 79); slider 56, 56, 62, 73. The row's own box
  (what is tapped, what wears the plate in focus) is half of `S.gap` short of its room over and under, so two
  tapped rows stand 8 pt apart (11 px on the computer); the line stays at the room's foot. Why: two lined rows
  that are whole-row controls touched (MEASURED by the Saves writer's render, Dec 1, 2:59 AM MT: gap 0 of 8).
  A row cut without `lined=True` still holds and is drawn as it was, with a WARN where it is too short.
- `w.node(..., under=<an icon's name>)`: any icon (`'tick'`, `'padlock'`, `'crown'`, the lord's flag when it is
  drawn). The mark is gold (`gold_plain` of `styles.json`, `#f6c95a`), dark ink on the current seal's gold face
  (as painted on UI71: STATED by the Land view writer, Dec 1, 2:37 AM MT). No `icon_color` on the child is needed.
- `w.badge(S, box, None, icon='padlock')`: a badge that carries an icon alone (a locked door's tab): `badge_h(S)`
  high, as wide as the icon and `S.pad_s` at each side, never under its height.
- P2C-42 (the lead, Dec 1, 2:47 AM MT) rules the second stamp's PROPOSALS: they stand as built, but the hint
  of an empty text box, which is now the dim ink (above). `S.rail_w` (0, 158, 0, 0) names the sideways phone's
  rail of a run panel (P2C-5, P2C-40: one width at every Text size); the chest's rail is as wide as its gold block.
- `dk/tiles.py` version 10 (the tile form helper's, P2C-44): the low tile only. `LOW_PIC_LEAST` 0.48 (the square
  tile's `PIC_LEAST` stays 0.5) and no gap of its own between the picture and the name's line box. No call
  changed. MEASURED by the helper on a frozen copy: 81 layouts changed, all the Store's; 0 outside the low tile.
- `break` on a text element was not in at this stamp; it is since the fourth (below).

### After the third stamp: the fourth stamp

- P2C-45 (j), `w.section_head` has four forms. `form='lead'`: the word in `section`, gold, at the box's leading
  edge, one rule with its diamond from the word to the box's right end (`UI73-3_m1 take 2`: MOUNT, STARTER). It
  takes the box's top, one line of `section` high; `.foot` is `S.pad_s / 2` under it; `w.section_head_h(S, 'lead')`
  is the whole. `form='side'`: the word alone at the box's left side, centred on the box's height (Round 5
  `UI38-4`: RIDER, MOUNT, STARTER); the box is the group's row; `width=` is the word's column, and
  `w.section_head_w(S, [heads])` gives the widest of the heads, so every group's content starts on one line;
  `.rest` is the row right of the head (`S.pad` after it). `tone='plain'` holds on both. A group's frame is
  `plate.row` (STATED: `parts/parts.json`, kind `frame`, a nine-slice with `slice_pt` 8.5: it holds at any size
  of 17 pt or more each way, so at 350 by 150 pt).
- `w.notice(..., lead_h=, trail=, trail_w=, trail_h=)`, the same on `w.notice_h`, `w.notice_in`, `w.notice_w`.
  `lead_h`: the lead's height where it is not square (key caps in a row), centred on the plate's middle line.
  `trail`: a part's id or a function that takes its box; `trail_w` by `trail_h` (left out: one line of the words
  high, square); it stands `S.pad_s` after the words: straight after them on one line, else at the plate's right
  end. `.trail` is its box. A `lead` or `trail` function may give one element or a list. The ride lesson (P2C-41
  (i)): `w.notice(S, room, K('run.teach.ride'), role='call', lines=1, lead=caps_fn, lead_w=iw, lead_h=ih,
  trail='timer.flourish', trail_w=fw, trail_h=fh)`.
- `w.notice(..., follow=True)` (P2C-51 (b), the got-away plate: "as high as the lines of the string it shows"),
  the same on `w.notice_w`, `w.notice_h`, `w.notice_in`: the plate's width, lines, height and ends are planned
  for the words given, not for the key's widest fill. `w.notice(..., follow=<a width>)`: the same, and the words'
  own box is laid as wide and as high as the widest fill needs on a plate that wide (the `most` you gave
  `notice_w`), centred on the plate, so the lint's `--longest` still holds. One sentence, no lead, no trail.
  Left out: as before, the widest fill (G2R-1).
- The tool's `"break"` (live Dec 1, 3:36 AM MT; STATED by its builder and `SCHEMA.md` line 134) is a key of
  `el()`. `w.notice` sets `"break": "sentence"` on a sentence laid on two lines or more (P2-57): the break at
  the sentence end no longer waits on a width that makes it. `"break": "hl"` (the found line, P2C-31) is passed
  by the module that plans its lines (`screens/found_banner.py`), as `text(..., **{'break': 'hl'})`.
- `w.part_size(pid, w= or h=)`: a kit piece's (width, height) in its own proportions, so no module reads the
  kit's table by a private name: `fw, fh = w.part_size('timer.flourish', h=S.drawn('call') / 2)`.
- A locked button counts its padlock: `w.button_w(..., state='locked')` and `w.button_holds(..., state='locked')`
  count the padlock the tool draws before the word; `w.button(state='locked')` picks its step with it where
  it holds; where only the word alone holds the button is drawn as before and carries a WARN. `w.button(...,
  padlock=False)`: no padlock is drawn in the line, the screen places the lock itself (the Main menu's doors). (MEASURED
  by the Ending writer's render: CODEX locked, 187.5 px of content in 165.6 between the rivets when it was not
  counted.) A priced plate's padlock stands at its corner and is not counted.
- `w.backdrop(S, plain=True)`: a proof sheet's plain dark ground (the kit swatch, the icon sheet; no screen of
  the game), `SHEET_GROUND` `#150f0f`, drawn by code. PROPOSAL: the swatch board's ground (MEASURED by me on
  Round 5 `UI47-1`: `#150f0f`; Round 6 `UI55-1_c` is `#29282d`).
- `S.evolve_choice_art` (128, 96, 136, 192): P2C-49 (b), the ceiling of the new weapon's picture, square, where
  the Evolve or Fuse choice shows one card alone (STATED by the lead). Its floor is `S.card_well`.
- `chrome.header`: at an end of the plate with no control on it (no Back at the left, no wallet at the right)
  the title stands between the plate's corner rivets (0.31 of the plate's height in from its end). MEASURED by
  the Codex writer's pictures (Dec 1, 3:28 AM MT): at the least width the title's last letter lay on the two right
  rivets. No call changed; a title that reached that end steps down, moves, or takes its own row. The upright
  phone's plate with the seal over it is left as it was: not measured there (UNKNOWN).

### After the fourth stamp: the fifth stamp

- P2C-57, the rank marks in a slot are one drawing: `w.slot(S, box, art, rank=<0 to 5>)`. Five places along the
  slot's foot, the held ranks filled gold diamonds, the rest empty, each a quarter of the slot wide, set closer
  where five do not stand side by side; no star. They are children of the slot. `w.slot_ranks(S, box, rank)`
  gives the same marks as a list for a thing that is not a `w.slot` (a tile). MEASURED by my test: the same
  boxes and states as `dk/hud.py` `_pips` drew, on every shape, Text size, slot size and rank. `w.build_strip`
  uses it in both forms: the plain strip no longer sets pips under its slots (its cells are that much lower:
  `build_strip_h` says so; `build_strip_w` no longer reads `of`), the painted strip no longer draws the held
  ranks only. `of=None`: no marks. A slot that is `empty=True` takes no `rank`.
- P2C-56 (b), a choice card's foot lines follow the card's lines. `w.card_foot(..., align='left'|'center')`;
  `w.choice_card` passes it by its form, no call changed. `'left'` (the phones' forms, the open card, the pane):
  each line starts on the foot box's left edge, its picture first. `'center'` (the tall card): each line with
  its pictures is one group, centred by the width its words take as they are laid; the words are a centred
  paragraph in the whole room right of the pictures, so the key's longest value has that room. A foot line on
  two lines does not leave its last word alone (G2R-13 point 41): centred, the tool pairs it; set left, the
  words' box is cut to the width at which the browser breaks so (only where the measure says it does and the
  longest value still holds its lines). No height changed. MEASURED by me on the Level up's `hand_standard`
  at 100%: upright phone, every foot line's picture at x 144, the stat lines' edge. P2C-56 (c), one picture
  size a hand, is in `screens/level_up.py` (its writer's).
- P2-6 (`RULINGS-G2.md` line 482), a row of more than two buttons keeps each kind's height: `w.buttons_step`
  and `w.buttons_widths` count each word at its own plate there; a pair still takes the taller kind's height
  (`w.row_h`). Before, every plate of a row was counted at the taller height (MEASURED by the Results writer:
  the iPad's words at 23 and 18 where the plates hold 32 and 25.5).
- P2C-60 (e), a note in `small`: `w.note(..., role='small')`, the same on `w.note_h`; `w.note_w(S, words,
  most=, icon=, plate=, role=)` is the width a note asks to hold its words on one line (the key's widest fill).
- P2C-64 (d), a body of two sentences breaks at the sentence end: `chrome.prompt`'s body lines and `w.note`'s
  words carry `"break": "sentence"` where they take two lines or more (the notice plate has it since the fourth
  stamp). `w.L(..., brk='sentence'|'hl'|'dot')` sets the key on any line of yours. `w.note(plate=False)` hugs
  the lines the break gives.
- P2C-62 (b), the lettering is a mark laid by its width: with `width=` the word of `w.lettering` is set at the
  size that makes it that wide, down to the half point (`w.mark_size(S, words, width)`), its line follows the
  size and it does not grow with Text size. Cut its box with `w.lettering_h(S, compact, alone, w=<the words>,
  width=<the same width>)`. A box cut the old way (`w.lettering_h(S, compact)`) that is lower than the mark asks
  gets the word at `display`'s step as before and a WARN, so nothing stops; `.mark` says which form was drawn.
  MEASURED by my test at the Title's widths (335, 305, 630, 720): the word's size 48, 43.5, 90, 103 (`display`
  is 46, 34, 60, 82); the lettering's height 113.5, 98.5, 216, 271 (was 111, 87, 180, 245.5).

### After the fifth stamp: the sixth stamp (the Stable's asks, P2C-65)

- P2C-65 (d), a row plate down to the tool's floor: `w.row_plate(..., low=True)` and `w.row_plate_h(..., low=True)`
  take `S.row_min` (52, 52, 52, 73: `rules.json` `row.h`) as the least height in place of `S.row_h` (the iPad's
  62). Only where a ruling asks a count of rows whole in view. The words are never cut: a row whose words need
  more is that much higher. MEASURED by my test with the Stable's eighteen rows on the iPad, 430 pt wide: 52
  at 100% (62 without), 86 and 98 at 125% and 150% (the same with and without).
- P2C-65 (f), a turning thing with no plinth: `w.turning(S, inner, pid, plinth=False)`: the boxed arrows at the
  lower corners, the figure between them, its lowest painted point level with the arrows' foot; no plinth is
  drawn and no room is kept for one. `.feet` is that level, `.plinth` is None. `w.on_floor(S, room, pid)` is the
  figure alone. MEASURED by my test: the same picture box as the Stable's own `stand()` on four shapes, three
  Text sizes, four rooms, three mounts. `plain=True` with `plinth=False` stops.
- P2C-65 (a), the tick badge of a tile with no words: `w.tick_badge(S, cell)`, lifted from `screens/loadout.py`
  (the Loadout, the Outfitter and the Stable take it). MEASURED by my test: the same element as the Loadout's
  on every shape and Text size; a cell that does not hold the badge and its inset stops. STAND-IN (K): the
  badge plate's gold face with `icon.tick`; the kit has no tick badge.

- The compose tool's release of 4:51 AM MT (`as_label`, `icon_filter`; both now in `el.KEYS`). A priced button's
  word and figure carry `"as_label": true` (`w.button(price=)`, no call changed): on a dead plate they are drawn
  as the dead label is, the coin keeps the grey (P2C-47, P2C-55 (a)). A dim gold line's coin is the grey stack:
  `w.R(label, amount, tone='dim')` sets `"icon_filter": "dim"` on its coin (P2C-47 (d), P2C-55 (b)); on a line
  of your own, `w.L(..., icon='coin', icon_filter='dim')`. Not rendered by me: the contrast is the writers' to
  measure on their pictures.
- P2C-67 (f), the kit's names owed: `w.KIT_OWED` holds each hook and the piece drawn until the named piece
  lands; `w.kit_piece(hook)` gives it. `'slot.hud'` (today `slot`): `w.slot(..., hud=True)`. `'pause.box'`
  (today `button.iconbox`; the kit id is the reference chat's to give): `w.pause_box`. `'seal.star.pale'` and
  `'button.disabled'`: None today (nothing of their own is drawn; a dead button keeps its state by code).
  When a piece lands, the one line in `KIT_OWED` changes and no call does.
- P2C-64 (c): on the sideways phone a prompt with no named width goes on from the ladder's 640 pt to the design
  box (734 pt) before it stops (a prompt with a named width did so already). `chrome.PROMPT_W` is the ladder by
  a public name and `chrome.prompt_widths(S)` the widths to try on a shape, for a panel of a screen's own.

### After the sixth stamp: the seventh stamp (the Close X's room, P2C-71, P2C-72)

- The Close X's room in a panel's head (RULINGS-G2, owed since the fourth stamp). `w.panel(close_x=True, head=)`
  and `chrome.modal(head=)` lay the head in the room the X leaves it: the X's box (`S.icon`) and `S.pad_s` off
  each side, the word still centred, so the word steps down its ladder and never lies under the X. Only where
  the word's line meets the X's band and the word reaches the X; a head under the band or short of the X keeps
  its size. Ask the height with `w.head_h(..., close_x=True)` (`.x_side`: what the head gives up at each side,
  else 0). MEASURED by my test with `menu.resume.title`, the word's size without and with the X: upright phone,
  panel 361 wide: 46 and 34; iPad 361: 44.5 and 33; iPad 480: 60 and 52; computer 505.5 px: 60.5 and 42; 672 px:
  82 and 71.5; no change on the sideways phone and at 640 pt and wider. A `step=` of your own for the X can go.
  PROPOSAL: the word steps down, as a plain title beside the X does; it is not moved under the X.
- P2C-71, a box a ruling sizes to its own words: `text(S, box, words, role, own_words=True, note='P2C-50 (b):
  why')` and `w.L(words, role, own_words=True, note=...)`. The lint then checks the box with the words it holds
  and leaves the longest values out. It stops without the note, and with any value but `True`. `own_words` is in
  `el.KEYS` since 6:23 AM MT, Dec 1 (the compose tool's `EL_KEYS` has it since 6:17 AM MT, STATED by its builder):
  the key is written into the layout and the tool draws nothing for it. In `el.KEYS` since then too: `layer`
  (`face` or `rim`, P2C-67 (b), on an element of the two-layer part `tile.art`); `el.lint` stops on another value.
- P2C-72 (d), the header's title on the upright phone: before the header takes a second row, a title of two
  words or more that holds one line at no step stands on two lines at its smallest step (20) in the one row of
  72, centred between Back and the wallet, which keep `S.pad_min` to it at the least. The rule with its diamond
  stays under the second line where the row holds it. One form for the set: it is taken only where every title
  of `among=` and each key's widest fill holds so (a name that holds one line at that step stands on one, in
  the same box). `.title_lines` is 1 or 2. The second row stays for where two lines do not hold. No call
  changes. MEASURED by my test on the Land view's header with the fullest wallet: the room between Back and
  the wallet is 144 pt, both lands' names stand on two lines at 20, and `.body` starts at the same place for both.
- P2C-72 (c), a section head as high as its own line: `w.section_head(S, box, words, row='line')` (the rules
  form) takes `S.line_h('section')` in place of the strip's height; where the words ask two lines in the box
  at a larger Text size they stand alone on those lines. `w.section_head_h(S, 'rules', row='line', w=, width=)`
  is that height. MEASURED by my test: the same elements and heights as the Land view's own `_shead` in 144
  cases (3 keys, 4 widths, 4 shapes, 3 Text sizes).
- P2C-75: `S.knight_land_h` (68, 68, 100 pt, 168 px), the knight on the Land view; `S.knight_marker_h` (68, 68,
  100 pt, 116 px) is the World map's.

- After the seventh stamp, P2C-85 (a), the Stable's mount as high as its stall on the computer:
  `w.turning(S, inner, pid, caps=False, plinth=False, plate=<the name plate's box>)`. `inner` is then the
  stall's whole room (the plate stands at its upper left, inside it), not the room under the plate. The figure's
  box runs from the room's top to the arrows' foot, and its left edge stands at the plate's right end less
  `w.PLATE_LAP` (a quarter) of the box's width, so the plate lies over the box's upper left corner: draw the
  plate after what `turning` returns. The box keeps `S.gap` to each arrow; where it cannot at that height it is
  as large as holds (`.full` is False), and under `S.art_min` it stops and says to lay the figure under the
  plate. Without `plate=` nothing changes. MEASURED by my test in the Stable's built stall on the computer at
  100% (room 1,058 by 364 px, plate 546 by 77): the Giant Boar's box 464.5 by 364 at x 505 (281.5 high under
  the plate); the War Wolf 514 by 358 (its picture's own pixels); the Wingless Drake 566.5 wide where the full
  height asks 574 (`.full` False: the right arrow). `w.on_floor(..., lap_x=)` is the figure alone.

- After the seventh stamp, the fact rows on a plate (`w.fact_rows`, `w.fact_row`, forms None and `'plate'`):
  the value's column is half the row at most, as before, but it passes half where every label and every value
  of the set then hold on one line (the Stable's ask, Dec 1, 6:05 AM MT). No call changes.
- After the seventh stamp, the header's two-line title (P2C-72 (d)): under two lines the rule with its diamond
  is left out where it would lie on the plate's lower rim (it does on the plate of 72: MEASURED on the Land
  view's picture, the rim's gold line stands about 7 pt over the plate's foot), and the two lines stand centred
  between the seal's foot and the rim. PROPOSAL.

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

A moment may carry `'shapes': ['ipad', 'computer']` where the list gives it fewer shapes (its `only_shapes`): the
others are not built and get no picture. A sheet that is not a device screen (the kit swatch, the app icon) is laid
once: `'shapes': ['computer']`.

The device last used and a standing banner ride on the shape: `S = S.using(device='pad')` (`'touch'`, `'keys'`,
`'pad'`; touch shapes start as `'touch'`, the computer as `'keys'`) and `S = S.using(banner='cannot_save')`, at the
top of `build`. `S.shows_focus` is True when the device is not touch: draw focus rings, key caps and the legend
only then (RULINGS-6 M25).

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
- `MISS  <module> <moment> <shape>: button ...`: a button's word (and icon) does not stand between the plate's
  rivets (RULINGS-G2 G2R-5; section 7a has the cure). Exit 1, with `--no-render` too.
- `lint ... PASS` or `MISS`, with up to 12 `LINT` lines. Exit 1 on a miss. The lint is
  `python3 -m dk.measure --fit-layout <files>` (owner: text tools builder; `list/FIT-LAYOUT.md`): every text in its
  own box, in the real typeface, with no browser. Each layout file carries `"text_scale"`, so it is checked at the
  size it was laid for. Its `LOOK` lines (the longest values of a blank against a box sized for the words drawn) do
  not change the exit code. Since 1:15 PM MT (Nov 30) a `w.L` (every line of a card, a row, the results and the chest) whose
  words are a key with blanks is laid for the key's widest fill as well as the words drawn, so a LOOK line that
  names a library part is a library fault: send it. Your own `text(...)` boxes are yours to size.
- `PASS` or `MISS` per picture, with the tool's MISS lines. Exit 0 all pass, 1 a MISS.
- `OWED`: a prompt's parent screen (`chrome.parent`) is not written yet or does not build. A marked placeholder is
  drawn so the prompt can be looked at; the exit code is 1 or more until the parent builds.

Open the WebP at phone size and look. A PASS is not the bar; the bar is that it looks right.

`python3 -m dk.uses` (KG24) reads every `out/**/*_measures.json` and writes `out/USES.md` and `out/uses.json`: for
every kit part, on each of the four shapes, the narrowest and the widest size it is drawn at in pt and px with the
screen and moment of each, the count of uses, which axis its run is cut along, where the run was mirrored and
repeated, and for a plate the longest run any use asks of the painting. It draws nothing and needs no slot.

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

The table of named sizes is printed from the code: `python3 -m dk.shapes`. The ones the look ruling moved are in section 0.

Control sizes are read from `rules.json` (the tool's own source). The rest are set in `dk/shapes.py` with their
source beside each.

Type: a text takes a role, never a size. `w.text(S, box, K(...), 'small')`; widgets pick their own roles.

The type table is in section 0 (RULINGS-G2 G2R-13 point 7 as G2R-13a left it).

The scale is ruled: RULINGS-G2 G2R-13 point 7 (sizes; it re-rules RULINGS-5 L1) and RULINGS-5 L2 (what grows). `python3 -m dk.shapes` prints this table from the code.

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
| `w.row_plate_h(S, width, rows)` | the rows of a list, one height for all (`low=True`: section 0b, the sixth stamp); the price goes under the words when a word is too wide |
| `w.card_h(S, width, cols, cards=)`, `w.grid_cols(S, width, least, most, cards=)`, `w.card_words_h(S, cards, width, cols)` | a grid of cards; it gives up a column only when a word needs it; the words' height to give each card as `words_h=` |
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
| `chrome.header(S, title, coins=None, back=True, bar=True, within=None, lap=False, among=(), coins_most=None, drop_seal=False)` | The header of section 0 (plate, Back box, title, seal, wallet plate); `among=`, `coins_most=`: section 0b, the third stamp. `coins`: a whole number, or words (`F('\u2013', 'wallet: not modelled')`) where it is not a number. `within=`: a part of the page the header stands over, when a side panel takes the page's whole height beside it; it must start at the page's top. Where it stops inside the page the bar stops with it, and Back, the title and the wallet keep `S.pad` from that end of the bar (PROPOSAL; `.row` is that much shorter, `.body` is not). A title that fits no role (`title`, `head`, `name`) on one line beside Back and the wallet takes a row of its own under them, inside the bar (a long land name at a large Text size on a phone; PROPOSAL): the bar grows and `.title_row` is the title's box. Read `.body` for where the view starts, never `S.header_h`; `.b` is all the header takes |
| `chrome.dock(S, within, actions, lone=False, step=None)` | the actions at the foot of `within`. `actions`: `(words, kind)` or `(words, kind, {'icon', 'state', 'focus'})`. `lone=True`: one action that stands alone on a wide view is `S.main_max_w` wide at most, centred (PROPOSAL). The dock follows the cure order of G2R-5 (section 7a): side by side with the icons, each button the width its content needs; then the words alone; then stacked at the pane's width, the main action first (the pane must have the height, or it stops). `.step` says which (`icons`, `words`, `stack`). `step=`: the step a group of several docks takes together (`w.buttons_step`). `.rest` |
| `chrome.dock_room(S, within)` | the dock's room with no action in it (an owned thing shows no Buy; nothing moves) |
| `chrome.lock_line(S, within, line, second=None, dock=True)` | RULINGS-3 F3: a locked level, land or item shows a padlock and its lock line in the detail area, in the action's place. Two lines (RULINGS-6 M65): `second=`, or `[first, second]`; the second starts where the first's words start. `dock=False`: the words' height only (a pinned line). `lock_line_h(S, width, line, second, dock=)`. `.rest` |
| `chrome.modal(S, width, height, title)` or `box=`; `head=`, `over=` (section 0) | dim layer and a panel with the X at its top right on every shape (LR-K5; the Resume panel, F7). `close_x=False` only where the panel has its own way out. `.inner` |
| `chrome.prompt(S, title, body, confirm, cancel, kind='main', price=None, focus=None, more=(), facts=(), art=None)` | a question: two worded buttons, cancel left, no X. `kind`: `main`, `warn`, `danger`. See 6a |
| `chrome.parent(S, module, moment, state=None, banner=None, device=None)` | the screen under a prompt or a panel, built by its own module. See 6a |
| `chrome.banner(S, kind=None, within=None)` | the standing banner of rule BN. See 6a. `.rest`, `.b`; `banner_h(S, kind, width)` |
| `chrome.hud(S, state, dim=None)` | `dim='play'`: section 0. The run's HUD, drawn by `dk/hud.py` (owner: the HUD's writer). It lays its own field: add no `w.backdrop` under it. The state dict, its fixtures and the room names of `hud.rooms(S, state)` are in `dk/HUD-STATE.md`; an unknown state key stops the build |
| `chrome.title_banner(S, title, within=None, crest=True, counter=None, short=False, tone=None, small=False, among=())` | the head of a reveal or a hand that stands free of any panel: the one head part on a plate of its own (section 0). `.b`, `.plate`, `.rest`, `.head`; ask `chrome.title_banner_h()` |
| `chrome.skip(S, within=None, focus=None)` | the Skip button of a reveal (RULINGS-6 R25): `button.iron`, the skip icon and `run.chest.skip`, `S.second_h` high and 2.4 times as wide (`SKIP_ASPECT`, STATED by the Evolve writer from the plan), at the bottom left of the design box or of `within`; it holds the focus where `S.shows_focus`. `.b`, `.rest` |
| `chrome.legend(S, items, within=None, align='left')` | the key legend at the foot of a view. Drawn only where keys or a controller were used last (`S.shows_focus`); on touch it draws nothing and takes no room. `items`: `(glyph, words)` or `(glyph, words, cap kind)`; a glyph may be a dict by device, `{'keys': 'Esc', 'pad': ('B', 'cap.round')}`. Rows wrap. `.rest`, `.b` |
| `chrome.side_panel(S, width, height, rider=None, title=None, dim='local', close_x=False, crest=False, within=None, side=None)` | a panel over the run beside the rider (FALLEN, R36; CONTROLLER LOST; Pause where the field stays in view): it takes the side of the page (`S.page`: the iPad and the computer keep the page's margin from the screen's edge) farther from `rider` (`hud.rooms(S, state)['rider']`), and starts under the Pause box where it would cover it. `crest=True`: the crest of `w.panel` on its top edge, its rise kept inside the page; with no title `.inner` starts under the crest's foot. `within=`: a box the panel and its crest's rise stay inside (the open field under the HUD, `hud.rooms(S, state)['field']`; the part of it inside `S.page`; default `S.page`); the height is cut to it, so read `.b.h`. `side='left'` or `'right'` on the wide shapes, `'top'` or `'bottom'` on the upright phone: the side said plainly; it goes before `rider`, and a side the shape does not have is not read. `dim='local'` (`w.local_dim`) or `'full'` (the dim layer). `.b`, `.inner`, `.panel` |

### 6a. Prompts, the screen under them, the banner (RULINGS-6)

```python
scr = Screen(S, f'{TITLE}, {m["id"]}', ID)                      # no backdrop of your own: the parent brings it
scr.add(chrome.parent(S, 'store', 'tab_weapons'))               # screens/store.py, its moment 'tab_weapons'
scr.add(chrome.prompt(S, K('menu.upgrades.buy_title', item_caps=caps(N('pyre_nova'))),
                      [K('menu.store.found_note'), K('menu.upgrades.buy_final')],        # body: words, or a list
                      K('menu.store.buy'), K('menu.common.cancel'), price=400, focus='cancel'))
```

- Prompt (M58, M56, M15, M30, M23). `body` is one words or a list; each is a paragraph at `body`. The title is laid for
  its key's widest fill, as the body's lines are (two lines at most; ruled G2R-1, `g2/RULINGS-G2.md`): a Buy prompt
  has the title room of its longest item name, one panel size whatever the item, so `--longest` reads the box the
  panel was laid with. A title, or a body paragraph, with fewer lines than its room stands centred in the room,
  top to bottom (SCHEMA.md `valign`, default `center`; MEASURED on `_example_parts` buy, upright phone: one
  line in a room of two, 13.3 pt over it and 13.3 pt under it). `price=` puts
  the coin and the price on their own line under the title. `facts=[(label, value), ...]` is one centred row
  between the price and the body, each label in `fine` with its value in `number` (Now 10%, Next 20%). `more=` are
  lines under the body in `small`, dim. `art=art.path(id)` shows the thing the question is about (the Banish
  confirm's item): a slot `S.art_min` across at the left of the body, the body set left beside it; centred over
  the body where the words would not fit beside it.
  `focus='cancel'` or `'confirm'` names the button that holds the focus when the prompt opens; the ring is drawn
  where `S.shows_focus` (not on touch), or as `ring=True/False` says. `confirm=None` is a notice with one button.
  The panel is as tall as its words; on a shape where they would not fit its height it is wider (361, 420, 480,
  560, 640 pt), and it stops with an ERROR if they still do not fit. `caps(N(id))` (from `dk.el`) fills a blank
  that asks for a name in capitals.
- Parent. A prompt or a panel over a menu screen shows that screen under the dim layer; a flat colour is not
  accepted. Name the parent by its file in `screens/` (no `.py`) and the id of one of its `moments()`. For a state
  its list does not hold, give a moment of your own: `chrome.parent(S, 'upgrades', {'id': 'save_b', 'state':
  {...}})`. `state={...}` is laid over the moment's state (another thing selected). `banner=` and `device=` are
  handed to the parent as `S.using()` does. The parent is built for the same shape and Text size, so keep `build(S,
  m)` working from `m['state']` alone. Add it before the prompt; the prompt and `chrome.modal` bring the dim layer.
  A parent over a parent (Abandon over the Resume panel over Main): the middle module calls `chrome.parent` itself.
  A parent that is not written yet prints `OWED` and exits 1 (section 2).
- Banner (rule BN). `kind` is `'cannot_save'` (`Progress cannot be saved`, `Retry save`, `Export code`) or
  `'other_tab'` (`Dusk Knight is open in another tab`, `Take over`). The library holds the keys. A view with a
  header never calls it: with `S = S.using(banner='cannot_save')`, `chrome.header` lays it under its row and
  `.body` starts under it. A view with no bar (Title, Main) calls `chrome.banner(S)` first and lays its content in
  `.rest`; it draws nothing when the shape carries none. Over a prompt in a run (R32): `chrome.banner(S,
  'cannot_save')` after the prompt. Words above the buttons on the upright phone, one row on the others.

## 7. Widgets (`dk/widgets.py`)

Each takes `S` and a box and returns an element for `scr.add`. Part ids are the kit's.

- Buttons: `button(S, box, words, kind)`; the kinds, their plates and words are in section 0. `icon=`, `state=`,
  `focus=`. `icon_box` (`back`, gear), `icon_control` (`close`, info), `pause_box`.
- Choosing: `tabs(S, box, items, selected, rows=)`; cut its box with `tabs_h(S, items, width, rows=)`. The widget
  lays the tabs itself by correction 13 (section 0); a module picks no step, size or width; `layout='rail'` (one
  under the other) is the one choice. `tabs(..., new=(1,))` sets the gold NEW badge above the top right corner of
  those tabs; give `tabs_h(..., new=)` the same. `chips(S, box, items, selected)` wraps onto rows; `chips(..., wrap=False)` is
  one row that scrolls sideways (G19), the chosen chip in view and the next one cut at the edge; `chips_h(S, items,
  width, wrap=False)`.
- Settings (RULINGS-3 F8), one row each: on and off is `toggle_row` (the toggle is `S.toggle_h` high and as wide as
  its painted track at that height, `w.toggle_w(S)`: 60 pt on the phones with the stand-in track, 64 with the
  kit's, a fixed piece of 395 by 198; PROPOSAL, LR-K3 (1) says 60); a stepped range is `slider_row` (the groove
  and its number stay inside the row: where a long number leaves no room the groove is shortened beside it, down
  to `SLIDER_MIN` 120 pt, PROPOSAL; shorter than that, the number stands on its own line over the groove and
  `setting_row_h` is that much higher; `.over` says so); a choice
  among listed values is `stepper_row`; a row that opens its own view, or shows a value with no control, is
  `value_row` (its value wraps in its half of the row and the row is as high as that takes). `text_box(S, box,
  w=None, lines=1, hint=None)` for typed text: `lines=3` for a pasted save code, `hint=` the dimmed words it shows
  while empty; `text_box_h(S, lines)`. Every row takes `help=` (a line in `fine`), `reason=` (why it is dimmed,
  a line in `small`: M19, M22) and `state='disabled'`. `stepper_row(..., values=[every listed value])` makes the
  stepper as wide as its widest value (M20); give `setting_row_h(..., values=, reason=)` the same. A row stacks
  (label over control) when its label would take three lines or one of its words is wider than the room.
- A land view: `node(S, box, state, number, mark=)` (states `cleared`, `current`, `open`, `locked`; square,
  `S.seal` to `S.node_max`), `caption(S, box, words)` (the ribbon). `caption(..., lead=, lead_w=)` sets a picture
  or an icon at the ribbon's left end before the words (a lesson's cap or gesture, a found weapon's art); give
  `caption_h(S, words, width, lead=, lead_w=)` the same. `.lead` is its box. A caption whose words are a key
  with blanks is laid for the key's widest fill too (height and lines), as every `w.L` is.
- Plates: `pill`, `coin_pill`, `badge`, `section_strip`, `stat_plate`, `divider`, `rule`, `bar`.
- Marks that count: `pips(S, box, filled, total, kind=)`, kind `diamond` (an item's ranks in a run), `square`
  (ranks bought with gold: K15, M60), `star`, `dot`. `large=True` draws them at `S.pip_l` (a detail area);
  `pips_w(S, total, large=False)`. On a row: `row_plate(..., marks=(1, 5, 'square'))`.
- Results (R38 to R40, R44), one style for Victory, Defeat and the chest:
  `result_rows(S, box, rows)` with `rows = [w.R(label, amount, kind=, tone=), ...]`; kinds `line` (label in
  `small`, amount in `count`), `total` (rule above, `name` and `number` in gold, the coin), `head`, `note` (`fine`,
  dim), `detail` (`small`, wraps, no amount: an achievement's count). An amount is words or a whole number.
  `damage_rows(S, box, [(art path, name, damage words, DPS words or None), ...], top=0)`: a small slot
  (`S.slot_s`), the name on up to two lines, the damage in `count` with the DPS under it; the `top` row's damage is
  gold. The amounts, the damage and the DPS end at the row's right edge: each is set right in a box as wide as its key's widest fill. `won_strip(S, box, items)`: the things won, items `words` or `(words, price line)`, each one line in
  `name` (gold) on one plate; never in the rows that scroll. Cut every box with `result_rows_h`, `damage_rows_h`,
  `won_strip_h` `(S, width, ...)`; rows and damage rows may be laid in a `w.Scroll`.
  `gold_block(S, box, amount, war=None, align=, valign=)`: the chest's gold, one plate as wide as its words, the
  number as the results' total, the war chest's line inside it; `gold_block_h(S, war=False)`, `gold_block_w(S,
  amount, war=None)`. The stat plate (TIME, KILLS, LEVEL) stays `stat_plate`.
- Things: `card(S, box, frame=, art=, name=, lines=, badges=, art_size=, words_h=)`. In a grid of tall cards whose
  words differ in lines, give every card `words_h=w.card_words_h(S, cards, width, cols)`: the pictures are then
  one size and stand at one height (without it each picture takes what its own words leave). A tall card's
  words stand at its foot, and a name drawn on fewer lines than its box stands at the foot of that box, on the
  line under it. `well=True` lays the art well at its own painted shape (a fixed piece). `w.own_shape(part_id, box)` gives
  the largest box of a kit part's own shape centred in yours, for a fixed piece you lay yourself (the art well,
  564 by 540; a box more than 2% off a fixed piece's shape is a MISS, G2R-2). (The words' colours follow the frame's
  floor as `parts/parts.json` gives it: `evolved` is a dark frame), `slot` (`empty=True`: a slot nothing
  is carried in, at opacity 0.35, G14; PROPOSAL for the number), `row_plate(S, box, name, art=, effect=, right=,
  marks=)`. A card, slot or row that is `selected` and `locked` (or `disabled`, `empty`) keeps the selection's
  gold glow (`glow_gold_soft` set on the element; PROPOSAL): styles.json takes the glow off a locked thing.
- The build: `build_strip(S, box, items, cols=6, names=False, of=5, ready=())`: one small slot (`S.slot_s`) for
  each item, `cols` across, as many rows as that takes. An item is a catalogue id, `(id, rank)` (the five rank
  marks in the slot's foot, the held filled: P2C-57, section 0b, the fifth stamp) or `None` (an empty slot). `names=True`: the name under it in
  `fine` (M2). `ready=`: the indexes that carry `frame.ready`. Weapons beside relics are two strips with a `w.rule`
  between. `build_strip_h(S, width, items, cols, names, of)`, `build_strip_w(S, cols, of)`; `.cells`, `.slots`.
- The turning plinth of Store, Outfitter, Loadout and Stable (SCREENS-menus.md line 509), one part for the four:
  `w.turning(S, inner, art_id, caps=True, owed=None)` (`plinth=False`, no plinth: section 0b, the sixth stamp; `plate=`: after the seventh stamp) lays the turn arrows at the lower corners of a preview's
  room, each with its cap under it where `S.shows_focus` (`caps=False`: the arrows alone, the legend names their
  keys), and the figure on its plinth in the room that draws its picture larger, between the arrows or over them (between them where it comes out the same size in both). Ask
  `w.turning_fits(S, inner, caps)` where the room may be low; `w.turn_arrows_h(S, caps)` is the least height,
  `w.turn_cap_room(S, caps)` a cap's room. `w.on_plinth(S, rooms, art_id, owed=, figure=)` is the figure and
  plinth alone: the figure's box is `PLINTH_FIGURE` (3 by 2) and is sized by the room, not by the picture, so
  every look stands the same size; the picture is drawn whole, never above its own pixels (L14), its lowest
  painted point on the plinth; no picture, or `owed='TURNED'`, gives the placeholder. `.figure`, `.plinth`,
  `.art`, `.arrows`. The numbers (`PLINTH`, `PLINTH_STAND`, `PLINTH_FIGURE`, `PLINTH_MARK`) are the Loadout and
  Store writers' PROPOSALS, lifted.
- A thing in the round: `turn_arrows(S, box, caps=True, at='middle')`: an arrow box at each end at mid height
  (`at='foot'`: at the foot, the cap's room under them); where `S.shows_focus` each
  has its cap under it (`[` and `]`, or LT and RT), so the box is `w.turn_box(S)` (`S.tool_h`, P2C-28) plus twice the cap and `S.pad_s / 2`
  high. `.left`, `.right`, `.room` (the box between them).
- The game's name: `lettering(S, box, words, compact=False)`: crest, the word in `display`, the divider.
  `compact=True` (the phones, where the rider needs the height): the crest's foot lies behind the top of the
  word's line (`LETTER_LAP` 0.35, PROPOSAL) and the divider follows the word. `lettering_h(S, compact)`.
- Words: `text(S, box, words, role)`, `lines(S, box, [L(...), ...])`; `L(words, role, tone=, icon=, lines=)` is
  one line of words for a card, a row or `lines`. An `L` is measured in the styles it may be drawn in (dark and
  parchment, with its tone) and, when its words are a key with blanks, for the key's widest fill too. Centred or set right
  with an icon it keeps its whole box and the tool places icon and words as one group. `ln.need(S, width)`: the
  lines its words need at a width, with no cap; more than `ln.cap(S)` means the room is too narrow.
- Over the screen: `panel` (`crest=True`: the crest stands on the top edge; a title starts under the crest's
  foot; `.crest_foot` is the y under the seal, `.crest_over` how far the crest stands above the edge; with no title
  `.inner` still starts at the panel's inset, so start your first thing at `.crest_foot`), `dim`, `local_dim(S,
  box)` (the shade behind one panel while the field stays in view, R36; it is art and takes nothing out of play),
  `tooltip(S, anchor_box, words)` (the pointer faces the anchor): only for a
  locked thing with no detail area (F3); where there is one, use `chrome.lock_line`.
- Lists: `lst = w.Scroll(S, box)`; lay rows in the list's own space with `lst.rows(n, h)` or `lst.grid(cols, n,
  cell_h)`, `lst.add(...)`, then `scr.add(lst)`. The scroll bar's width is kept free. `w.fitted(S, box, fill, ring=, name=)` keeps the bar's room free only where the list scrolls: `fill(lst)` lays the rows from `lst.content.w` and is run again with the bar's room free where the content is higher than the window (PROPOSAL, lifted from the Pause and Loadout modules). `w.Scroll(S, box,
  across=True)` scrolls sideways (a reveal's cards on a narrow shape): `lst.cols(n, w)` lays the cells,
  `lst.reveal(cell)` brings one into view with the next one cut at the edge.
  `w.Scroll(S, box, ring=True)`: a list whose cells or rows can hold the focus. The window cuts all that lies
  outside it and may not leave the design box, so the list keeps the ring's reach (`w.ring_reach()`, 7 pt from
  styles.json) free inside the window on every side: `.content` is that much smaller, you lay from (0, 0) as
  before, and the list moves its things in when it is made. At the right, where the scroll bar stands, the ring
  stays `S.pad_s / 2` clear of the bar itself (PROPOSAL; `.content` is 5 pt narrower than before on the phones, 3
  on the iPad, 0.5 on the computer). `ring=S.pad_s`: more room, for a glow. A list
  without it that holds a focused thing whose ring the window would cut prints a `WARN` (exit code unchanged).
- Run and computer: `stick` (LR-K8), `cap` (its width is rounded up to a half point. A kit `piece` is drawn whole at
  its own shape and cannot grow, so a `cap.small` with a word on it, Menu or Options, or any word wider than its
  piece, is drawn on `key.wide`, the plate that grows: STAND-IN and PROPOSAL until the kit paints `cap.small` as a
  plate with a run), `legend` (use `chrome.legend` at a view's foot), `backdrop` (`backdrop(S, owed='the forge')`: the floor
  and a wordless placeholder wash where a painting is owed), `placeholder(S, box, what, words=True)` (`words=False`:
  the marked box alone, for a thing too small to hold words).
- The sheet's own words: `sheet_caption(S, box, said, align='left')`: a line of the reference sheet, never a word
  of the game (a painting at its own shape, a step of a sequence). The shade is as wide as its words;
  `sheet_caption_w(S, said)`; `fill=True` fills the box.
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

### 7a. The kit's real pieces (loaded Nov 30, 5:48 PM MT; RULINGS-G2 G2R-2)

The real plates carry rivets and points in their ends, and the real frames have broader bands than the stand-ins
had (`proof/REAL-PIECES.md`). What the library does about it, all PROPOSALS until the lead rules:

- A word on a plate with rivets or points keeps to the run between them (G2R-5). The run is read on the piece
  where the rivets end in the rows the word stands in (40% to 60% of its height), not from the slice `caps`:
  `button.gold` 84 and 83 px of 202 high, `button.iron` 76 and 74 of 179, the small buttons 22 of 221 (no
  rivets). When the tool writes them in `parts/parts.json` (field `clear_from`, STATED by the compose tool
  builder, not in yet) the library reads them from there. `w.plate_ends(pid,
  h, state=None)` gives the two ends in pt at that height (a main button 56 pt high: 23.3 and 23.0; a second
  button 52 pt high: 22.1 and 21.5); `w.plate_pad(S, pid, h, least, state)` is the longer end and `S.pad_s` of
  air. Used for the buttons, the section strip and the title plate. A pill, a chip and a badge have plain ends
  and keep `S.pad` or `S.pad_s`.
- Buttons (G2R-5). A button keeps its rivets. Its word and icon stand between them, `S.pad_s` clear of each (the
  gap the icon keeps from the word). `w.button_room(S, kind, width)` is that room (a main button 158.5 pt wide
  holds 96.2 pt); `w.button_w(S, words, kind='small', gold=False, icon=None)` the width the content needs on one
  line; `w.button_holds(S, width, words, kind, gold, icon)` says if a width will do. A button whose content does
  not stand in its room is a `MISS` line of make.py and exit 1, with or without pictures. Never a smaller word,
  never two lines. The cure for a group of buttons, in this order, the same step for every button of the group:
  1. `icons`: side by side, each button the width its content needs where the row has it
     (`w.buttons_widths(S, width, acts)`: equal widths where they hold, else by need).
  2. `words`: the same without the icons, on every button of the group.
  3. `stack`: one under the other at the group's width, the main action first (a prompt: confirm above
     `Cancel`); with their icons where every button then holds one (`w.buttons_stack_icons(S, width, acts)`).
  `w.buttons_step(S, rows)` gives the step: `rows` is `[(width, [action, ...]), ...]`, one entry per row of
  buttons that stand side by side. `chrome.dock` and `chrome.prompt` do all of this for their own buttons. Where
  one group is several docks (Pause: two rows of two), ask `w.buttons_step` once and give each dock `step=`
  (`screens/_example_pause.py`, part 5). A button you place yourself: cut its box with `w.button_w()`.
  Before a group gives up its icons, try step 1 in earnest (G2R-9 (4)): on a wide shape make the column that
  holds the buttons as wide as its widest row asks with the icons (the sum of `w.button_w(..., icon=)` and the
  gaps), where the screen has the room; only where it has not does the whole group show words alone
  (`screens/_example_pause.py`, part 3: 329 pt on the sideways phone, all four with icons). One group, one
  step: a lone row does not keep its icon when another row of its group cannot hold one.
  `chrome.skip_w(S)` is the Skip button's width (132 pt; computer 185): cut its room with it.
- A cap in the trailing rivet's seat (RULINGS-G2 G2R-10, the lead, 8:08 PM MT): the one exception to the two
  rules above, for a level up tool only, at its steps (ii) and (iv). `w.button()` takes no cap and no other button
  may use the seat. The numbers are read on the piece, so the writer types none:
  `w.plate_seat(pid, h, state=None)` is where the trailing rivet's outer edge stands, pt in from the plate's
  trailing end (`button.iron` 52 pt high: 10.75; 73 pt high: 15.09; `None` for a plate with no rivet, the small
  buttons); `w.plate_rivets(pid, h)` gives both rivets, each as (outer, inner) pt in from its end (52 pt high:
  11.3 to 22.1 leading, 10.7 to 21.5 trailing; MEASURED by me, the same as the lead's 37 to 73 and 39 to 75 px
  of 179); `w.plate_seat_w(S, pid, h, content_w, cap_w)` is the width the plate needs (leading rivet and
  `S.pad_s`, content, `S.pad_s`, cap, seat); `w.plate_seat_boxes(S, box, pid, cap_w, cap_h)` gives `(room, cap)`:
  the cap's box with its trailing edge at the seat, centred on the plate's height, and the room the icon and the
  word are centred in (`None` where the plate is too narrow). The cap never passes the rivet's outer edge: its
  box is laid on the half point grid toward the word (at most 0.25 pt short of the edge). The paint of the seat
  and its lint are the compose tool's (G2R-10 (7)), not in yet. STATED by the compose tool builder (8:19 PM MT):
  the plate is asked with `seat=True` (`w.part(box, 'button.iron', seat=True)`, `button.iron` only) and is then
  drawn without its trailing rivet; `parts/parts.json` will carry `seat` on `button.iron` ([37, 75, 71, 113] px)
  and the library reads the trailing rivet from there when it is in; its check of a button's content will read
  a tool's word and a cap's letter too, so a cap over a rivet that is still drawn is a MISS.
- `w.section_strip`: the words start clear of the left rivet (`plate_pad`) and end clear of the right one where
  they fit so on one line; a heading too long for that keeps `S.pad` at the right end (the strip cannot grow).
- `w.bar`: the fill lies in the track's well, `w.bar_well(S, box, track)`: inside the caps, which are pointed or
  cut on the real tracks, and inside the band over and under it (`w.BAR_BAND`, measured on the pieces). A full
  bar leaves the two points dark: the tool has no fill cut to the well's shape. `inset=` as before for a track
  that is not in the kit.
- Frames (G2R-6): one rule for every framed piece. `w.band_pt(pid)` is how far a frame's band reaches in from
  its edge, read on the piece (dark 8.6 pt, gold 10, default 11.7, evolved 22.3, the cosmetic frames 15 to 17.5,
  panel.frame 11, plate.row 8.5, tooltip 8.8, ribbon 11, field.text 5.5). `w.frame_in(S, pid, least=None)` is
  the room from the piece's edge to what it holds: the band and a quarter of `S.pad_s` (2 pt on the phones), up
  to the half point, never less than `least` (left out: `S.pad_s`). The cards, the row plate, the ribbon, the
  tooltip, the text field and the parchment keep it.
- The rule is a floor (G2R-9 (1)): a piece never holds its content nearer its edge than the shape did before
  the real pieces. So the computer's cards keep 14 pt (`S.card_floor`: 8, 8, 10, 14).
- Cards, one room in every state and for every card of a set (G2R-9 (2)): `w.card_in(S, frame='dark',
  among=None)` is the room from a card's edge to what it holds, that of the broadest frame among `frame` and
  `among`. No word moves or wraps again when a card changes its frame. Dark and gold are one pair unless you say
  otherwise: a dark card keeps the gold card's 12 pt (computer 14), and `S.card_in` is that number. Default 14,
  evolved 24.5 (computer 14.5, 25).
  - A card that can wear another frame in another state, or stands in a hand, a grid or a list with cards of
    another frame: give `w.card(..., among=[the set's frames])`, and the same list as `frame=` to `w.card_h`,
    `w.card_words_h`, `w.grid_cols`, `w.choice_fit` (a hand of `default` cards where one may be `evolved`:
    `['default', 'evolved']`, 24.5 pt for all three).
  - A dark card that is never gold and stands in no set with a gold one may take the dark room, 11 pt:
    `among='dark'` on the card and `w.card_in(S, 'dark', 'dark')` in your sums.
  - Cards of one size on one screen that hold their content at unlike rooms are a `MISS` of make.py (exit 1).
  - A module that lays its own card asks `w.card_in(S, frame, among)`; no module keeps a sum of its own for it.
    The give-ups of RULINGS-3 T1 (3), as amended: spare padding goes down to that room, never to 8 pt.
- `w.section_strip` keeps one room for its words in both its states, iron and gold.
- `w.card_h`, `w.card_words_h`, `w.grid_cols` and `w.choice_fit` measure the words for the cell that
  `Box.across()` draws (on the half point grid it may be up to a point narrower than the plain share).
- Panels (G2R-7): `S.panel_in` is 19 pt on both phones (band 11, the focus ring's reach 7, and 1), so a focus
  ring at the panel's inner edge does not touch the band. 2 pt less width inside a panel on the upright phone,
  6 pt less on the sideways phone.
- Row plates: `w.row_in(S)` is that room on `plate.row`: 10.5 pt (computer 11.5). Every library part on
  `plate.row` keeps it over and under what it holds: the setting rows (a stepper row is at least the stepper and
  twice the room: 61 pt on the phones, was 52), `w.row_plate` (also left and right; a row with a picture is at
  least the picture's 44 pt and twice the room, 65 pt on the phones, so the picture keeps its size; the pips over
  the price count in the height), `w.won_strip`, `w.gold_block`, `chrome.banner`. The banner's height is a whole
  number of points, so a fixed piece under it (a toggle) is not drawn a pixel short. The `_h` calls give the new
  heights; cut with them as before. A module that lays its own `plate.row` (`part='plate.row'`) keeps
  `w.row_in(S)` inside it too. A control a module puts in `row.right` (`right_w=`): give the row at least the
  control's drawn height and twice `w.row_in(S)`.
- The caption ribbon (G2R-6 (4)): `w.ribbon_in(S)` (13 pt; computer 14; `S.ribbon_pad` is the same number) is
  kept on all four sides of what the ribbon holds, a picture included: over and under the words and the lead,
  and at the two ends where `S.pad` is less. `w.caption_h` at 100%: one line 40.5 pt (was 36), two lines or a
  lead 55 (was 45); computer 50 and 71.5. A module that lays its own `ribbon.caption` asks `w.ribbon_in(S)`.
- The tooltip: its words keep `w.frame_in(S, 'tooltip')` (11 pt; computer 12) over and under them, so it is 2
  pt higher on the computer.
- `w.text_box` with `lines` over 1: the words stand in a child box, `S.pad` in from the sides and
  `w.frame_in(S, 'field.text')` from the top (the tool's `pad` is left and right only).
- Waiting on the tool: a fill cut to the well's shape for `w.bar`, so a full bar reads full, points included
  (G2R-8). Until then a picture with a full bar carries the tool's note.

## 8. What the library stops

A button whose content does not stand between its rivets is a `MISS` (section 7a), not an error: the layout is
written, make.py prints the line and ends with exit 1.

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
- Still a stand-in: `mark` (the land view's writer). The HUD's four roles are its writer's PROPOSAL.

## 10. Not done

- Not yet proved by a render in a screen: bar, stick, rail tabs; the header's title on its own row. The
  first writer to use one should look hard at its picture and report.
- A row that opens a choice on a tap (`value_row` with an arrow that says so) is not built: PROPOSAL of the
  Settings writer, with the lead.
- The hand's build strip in one row at the HUD's slot size is the Level up writer's stand-in, not a library part:
  PROPOSAL, with the lead.
- `w.panel(crest=True)` with no title: `.inner` still starts under the seal's top; PROPOSAL to start it at
  `.crest_foot` once the screens that add their own room are in.
- No reference picture is set for the boards (`'ref'` in a moment); the board says `MISSING: reference`.

Last change: Dec 1, 6:31 AM MT (a fact row's value may pass half the row where label and value then hold on one line; no rule under the header's two-line title where it would lie on the plate's rim: section 0b, after the seventh stamp. Before it, at 6:23 AM MT, `own_words` and `layer` joined `el.KEYS`; at 6:08 AM MT, `w.turning(plinth=False, plate=)`, P2C-85 (a), and at 5:50 AM MT, the seventh stamp: the Close X's room in a panel's head (`w.head_h(close_x=True)`); `own_words` and `note` through `text()` and `w.L` (P2C-71; `own_words` is in `el.KEYS` since 6:23 AM MT, with `layer`); the header's two-line title on the upright phone (P2C-72 (d)); `w.section_head(row='line')` (P2C-72 (c)); section 0b, the seventh stamp. Before it, at 5:25 AM MT, `S.knight_land_h` (P2C-75), and at 5:23 AM MT the sixth stamp: the Stable's asks of P2C-65 (`w.row_plate(low=True)`, `w.row_plate_h(low=True)`, `w.turning(plinth=False)`, `w.on_floor`, `w.tick_badge`); `as_label` on a priced button's words and the dim coin of `w.R(tone='dim')` (`w.L(icon_filter=)`); the kit's names owed (`w.KIT_OWED`, `w.kit_piece`, `w.slot(hud=True)`, P2C-67 (f)); `chrome.PROMPT_W`, `chrome.prompt_widths` and the sideways phone's prompt up to the design box (P2C-64 (c)): section 0b. Dec 1, 4:49 AM MT, the fifth stamp: `w.slot(rank=)` and `w.slot_ranks` (P2C-57: one drawing of the rank marks; `w.build_strip` uses it), `w.card_foot(align=)` (P2C-56 (b)), a row of more than two buttons counted at each kind's height (P2-6), `w.note(role='small')` and `w.note_w` (P2C-60 (e)), `"break": "sentence"` on a prompt's body and a note (P2C-64 (d)), `w.L(brk=)`, the lettering as a mark by its width with `w.lettering_h(w=, width=)` and `w.mark_size` (P2C-62 (b)): section 0b. Dec 1, 4:05 AM MT, the fourth stamp: `w.section_head(form='lead'|'side')` with `section_head_h` and `section_head_w` (P2C-45 (j)), `w.notice(lead_h=, trail=, trail_w=, trail_h=)`, `w.notice(follow=)` (P2C-51 (b)), the tool's `break` key in `el.KEYS` and `"break": "sentence"` in `w.notice`, `S.evolve_choice_art` (P2C-49 (b)), `w.part_size`, a locked button counts its padlock (`button_w(state=)`), `w.backdrop(plain=True)`, a header's title between the plate's corner rivets at an end with no control; before it, at 3:23 AM MT, the third stamp, the writers' asks after the second: `chrome.header(among=, coins_most=, drop_seal=)`, the cut ring check by the window's axis, lined rows that keep the least gap (`setting_row_h(lined=True)`), `w.node(under=)` any icon in gold, a badge with an icon alone, a title on its own row between the plate's corner rivets, tiles version 10 (the low tile, P2C-44), the hint of an empty text box in the dim ink (P2C-42), `S.rail_w`; before it, at 2:29 AM MT, G2R-13 Part 2, the stamp: section 0b: `price=` on a button, the price pill, the foot bar, the note, the prompt's family widths, stack, note and wallet above the dim, Back and a foot band in a panel, the lined well, the small key cap, the node's mark, plain turn arrows, the header's lap, the banner as S3, tiles version 9, named values; and the first corrections of Part 2: the notice plate's two skins and widths, the gold block's war pill, the foot bar's height, `equip_w`, the turn arrows at `tool_h`, the cards' shared head and foot, `w.line2`. Before it, Dec 1, 1:35 AM MT: the early release of P2-55: section 0a: the roles `lock`, `call`, `boss_name`, `boss_tag`; the fact row; the notice plate and the parchment strip; the gold block; the gold `second2`; row pips; `w.dim(S, 'victory')`; `chrome.skip` as `tool`; the named values and `S.painted()`. Before it: RULINGS-G2 G2R-13 Part 1, its four lists of corrections, G2R-13a: section 0. The type and button tables; the one head part; the header; the dim layers; one height and equal widths in a pair; section heads; the wallet plate; tabs with one size per set (`dk/tabs2.py`); picture tiles (`dk/tiles.py`); the choice card, the strip, the kind pill; `name_s` gone; the damage rows' name in `name`. The third list of corrections, points 17 to 20 (a): the iPad's row 62, the stepper and the counter pill grow, the computer's HUD roles 26, tabs one row where none is named, the tiles' `name_at`, the choice card's band `S.card_band`. The fourth list, points 21 to 25, and 20 (b) to (g): the wide and the tall tile; the choice card's forms, `open=`, `w.choice_card_w`, `w.choice_pane`, `badge_air`; the bare head's `seal='fit'` and `counter_at='under'`; the `tool` on `button.small`; one ink on parchment; the state badge as a gold word on the dark plate). Before it: Nov 30, 9:25 PM MT (a fault of the library cured, no call changed: `w.button_room` gave the room to a tenth of a point, so a button cut by `w.button_w` could read as a MISS by a few hundredths after the kit was loaded again at 9:16 PM with the tool's `clear_from` numbers; MEASURED 48 such misses in abandon_confirm, buy_confirm, loadout and remap_keys, 0 after. 8:30 PM: `padlock`, `touch_pad` are element keys (`dk/el.py` KEYS). 8:25 PM: the trailing rivet is read from `seat` of parts.json when the tool writes it; `seat=True` on the plate. 8:11 PM: RULINGS-G2 G2R-10: `w.plate_seat`, `w.plate_rivets`, `w.plate_seat_w`, `w.plate_seat_boxes`: where a level up tool's cap stands in the trailing rivet's seat, read on the piece; nothing else changed. 7:39 PM: RULINGS-G2 G2R-9: the frame rule is a floor, the computer's cards keep 14 pt (`S.card_floor`); one room for a card in all its states and for the cards of a set: `w.card_in(S, frame, among)`, `w.card(among=)`, dark and gold are one pair at 12 pt, `S.card_in` is 12; cards of one size at unlike rooms are a MISS; `w.section_strip` keeps one room in both states; a cleared node's number is cream (the seal is red wax now); the Pause example widens its column before it gives up icons. 7:19 PM: RULINGS-G2 G2R-5 to G2R-7, section 7a: a button's content stands between its rivets, read on the piece, or it is a MISS; the cure order `icons`, `words`, `stack` (`w.buttons_step`, `w.buttons_widths`, `chrome.dock(step=)`, `chrome.skip_w`); `S.card_in` and `S.ribbon_pad` are no numbers of their own (`w.frame_in`: dark card 11 pt, gold 12, ribbon 13); `S.panel_in` 19 on both phones; the tooltip keeps its band; the card helpers measure for the cell that is drawn. 6:48 PM: `w.ribbon_in`: the caption ribbon keeps its words and lead inside the band, so `w.caption_h` is higher; `w.section_strip` keeps `S.pad` at the right end where a long heading would not fit between both rivets. 6:38 PM: `chrome.banner_h` is a whole number of points, so the view under a banner stands on the same points as without one. 6:36 PM: the kit's real pieces, section 7a: `w.frame_in` and `w.row_in`: every part on `plate.row` keeps what it holds inside the band, so rows are higher; `w.text_box` of several lines; words keep to the run between a plate's rivets (`w.plate_ends`, `w.button_room`, `w.button_w`, the prompt's side test, `w.section_strip`); `w.bar` fills the track's well (`w.bar_well`); `w.band_pt`, `w.card_in(S, frame)` and `frame=` on the card helpers. 5:46 PM: `chrome.side_panel(within=, side=)`; `w.on_plinth` takes the first room where the picture comes out the same size in both. 5:04 PM: `w.fitted`: a list that keeps the scroll bar's room only where it scrolls; the plinth looked at in a picture on an upright phone and a computer. 4:55 PM: the turning plinth: `w.turning`, `w.on_plinth`, `w.turn_arrows(caps=, at=)`. 4:47 PM: `w.card(words_h=)` and `w.card_words_h`; a tall card's name stands at the foot of its box; `w.toggle_w`; the art well at its own shape. 4:35 PM: `chrome.header(within=)`: the wallet keeps `S.pad` from a bar end inside the page. 3:39 PM: prompt title ruled G2R-1; centred in its room, checked in a picture. 3:17 PM: `w.Scroll(ring=)` keeps the ring clear of the scroll bar. 3:01 PM: `w.slider_row` keeps the groove and a long number inside the row. 2:50 PM: `chrome.prompt`: the title is laid for its key's widest fill. 2:33 PM: `w.Scroll(ring=True)` and the cut-ring `WARN`; `chrome.side_panel` inside `S.page`, with `crest=`; `chrome.prompt(art=)`; `w.caption` laid for its key's widest fill; a selected locked card keeps its glow. Before it, 1:56 PM: a cap that carries a word is drawn on `key.wide`. 1:48 PM: header title on a row of its own, read `.body`; right-set amounts in the result and damage rows; `title_banner(short=True)` in `head` or `name`; `ln.need`; `placeholder(words=False)`; `card` reads the frame's floor. 1:23 PM: the second wave of LIBRARY-2 and `python3 -m dk.uses`).
