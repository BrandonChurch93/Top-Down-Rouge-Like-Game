# Forms for the look ruling (G2R-13): what is built, what each costs

Layout library builder. Part 3 of the lead's 9:12 PM mail. Nothing here is live: the code is in my private copy
(`/tmp/dkx/dk/`), the live `dk/` is as stamped at 9:25 PM. Counts are MEASURED by me in memory: every module in
`screens/`, every moment, four shapes, Text size 100, 125, 150% (3513 layouts). The base before these forms:
3513 layouts, 0 stops, 0 misses (live tree, 9:34 PM, after the kit reload).

Numbers marked WORKING are mine, read on one reference with the lead's `ruler.py` (to about 1.5 pt, or 2 to 3 pt
where I read a half-scale view). The measurers' tables rule; mine are there so the forms could be tried.

## (a) A button's word sized from its plate; a `hero` kind

What is built.
- `shapes.BTN_SHARE` (kind: capitals as a share of the plate's height) and `shapes.BTN_LADDER` (1.0, 0.85, 0.72,
  0.61 of that size, then the type role's size: `button` 19, `button2` 17, `button_s` 15). `shapes.CAP_H` 0.676.
- `w.button()` sets its word at the largest step its own plate holds. No writer passes a size.
- One size in a group, with no edit in any screen: when the screen is put together, buttons side by side (up to two
  gaps apart) and rows of them stacked at one width are found, and all take the smallest step any of them needs. A
  lone button and a single stack keep their full share (lead's point 3).
- `w.buttons_step()` tries each size step before it gives up the icons, and each again before it stacks; its answer
  is still 'icons', 'words' or 'stack' (a string, as now) and carries `.i`, the size step. `chrome.dock()` and
  `chrome.prompt()` follow it.
- `w.button_w()` keeps its meaning for main, second, danger, warn: the narrowest plate that holds the word at the
  type role's size. A plate that is given more draws its word larger. For `small` it gives the width at the full
  share (a small plate is cut to its word, so a list's small buttons are one size).
- `hero` kind: gold, `S.hero_h` (WORKING 86, 64, 86, 120), `S.hero_min_w`, the same ladder.

Cost, with WORKING shares hero 0.43, main 0.40, second, danger and warn 0.38, small 0.36:
- 0 misses. 37 stops, all from `small` at 21 pt in place of 15: `main_menu` 36 (its three small doors need 408.5 pt,
  the upright column gives 361) and `loadout` 1.
- With `small` left at 15 pt and the rest as above: MEASURED by me in memory at 9:53 PM, 3513 layouts,
  0 stops, 0 misses. Upright phone at 100%: gold 119 of 142 at 33 pt, 19 at 20; iron 73 of 149 at 29, 63 at
  17 to 17.5; small all at 15 (21 on the computer). So form (a) breaks no screen of today when `small` keeps
  its size; the 37 stops come only from giving `small` a share.
- Sizes drawn at 100% on the upright phone: gold 119 of 142 at the full 33 pt, 23 lower (19 of them at 20 pt);
  iron 70 of 146 at the full 29 pt, 63 at 17 to 17.5 pt. The low ones are pairs on half-width plates and plates a
  writer cut with `w.button_w()`. Sideways phone: iron 49 of 143 at full size.
- Tool: a word at a size that is not the role's own is plain `size` in the layout file. No new key.

Open, for the ruling:
1. Side by side at unequal widths with large words, or equal widths one step smaller? Built: size first, so a pair
   may be unequal (BUY 133.5, CANCEL 181.5 at the full size). PROPOSAL: equal first, when it costs one step or less.
2. `small`: a share, or 15 pt as now. A share moves every row with a small button at its end.
3. Buttons of unlike kinds in one group step together but keep their own ladders (RESUME 20, ABANDON 17.5).

## (b) The title banner as measured

MEASURED by me (WORKING):
- Level up, upright (`UI58-3_m1 take 2`, 852 px for 393 pt): there is no title plate. The word stands in the panel's
  own head. Panel 336 pt wide. Crest (leaves and seal) 169 pt wide, seal 41 pt, the seal's centre 5 pt over the
  panel's top edge. Word LEVEL UP: capitals 20 pt high, 149.5 pt wide: Vollkorn Bold at about 30 pt (not 39; today's
  `display` is 48). Counter `1 of 3` on a gold-rimmed pill 68 by 23.5 pt, 20 pt right of the word; word and pill are
  centred as one. Diamond divider 202 pt wide, its middle 10 pt under the word's baseline. From the panel's top edge
  to the build strip: 60 pt.
- Level up, iPad (`UI58-2_m1`, 1448 px for 1024 pt): a title plate 332 by 60 pt (today 480 by 72). Crest 173 pt wide,
  seal 46 pt, on the plate's top edge. Capitals 24.8 pt: about 37 pt (today 40). Counter pill 97 by 37.6 pt, chained
  to the plate's right end.

What is built.
- The plate form (`chrome.title_banner`) as it stood in memory at 8:41 PM: capitals centred between the plate's
  inner lines, the seal clear of them. It takes any ruled plate, crest and word size as named values.
- The panel form: `w.panel(..., crest=True, title=..., counter=..., divider_under=True)`: the word in the panel's
  head under the crest, the counter on a pill at its right, the pair centred, the divider under.

Cost. Both forms are calls a screen makes; nothing moves until the three reveal writers (Chest, Evolve, Level up)
take them. With today's named sizes the panel head takes 132 pt on the upright phone (painted: 60), so the win
comes only with ruled sizes. Tried with crest 169 by 44.5 and word 30: the head takes 95 pt (77 without the
divider). To reach the painted 60 the word must be laid by its capitals (line height 1.0, as the plate form already
does), the divider must lap the line's foot, and the crest must rise more over the edge: all three can be done.
Not in the kit: a gold-rimmed pill (only `pill.dark`), a chain. Tool keys: none.

## (c) The header: title centred under a small crest

MEASURED by me on the painted Store, upright (`UI75-3_m1`, half-scale view, to 2 or 3 pt): plate 72 pt high, 375 pt
wide, a frame with corner rivets; crest about 148 pt wide, seal about 26 pt, rising about 10 pt over the plate's top
edge; STORE capitals about 20 pt (about 30 pt; `title` is 28); divider under the word; Back an arrow box 48 pt at
the left; coin pill about 102 by 33 pt at the right.

What is built: `chrome.HEADER_FORM = 'crest'` (one switch; `chrome.header()` keeps its arguments and its `.body`,
`.row`, `.title`, `.title_row`). `S.head_plate_h` (72, 48, 72, 100), `S.head_crest_w` (148, 0, 148, 208),
`S.head_crest_up` (10, 0, 10, 14). The title is centred on the page between Back and the pill; where it fits no
role there it takes its own row, as now. G2R-11's 8 pt stands. Sideways phone, PROPOSAL: the short form, no
crest, no divider, the title centred in the 48 pt row (the body there does not move).

Cost.
- The body starts 34 pt lower on the upright phone and the iPad, 47 px lower on the computer, 0 on the sideways phone.
- Count with the switch on (buttons as now): 0 misses, 1 stop (`loadout`, `focus_ride_out`, upright, 150%: a box of
  its own goes 3 pt under zero).
- The title's room on the upright phone with a wallet of 4,825: 163 pt (202 now, at the left). REMAP KEYS (180.9)
  and WORLD MAP (178.3) have no wallet beside them (room 241). UPGRADES (152.6) fits.
- Not in the kit: a framed header plate. `header.bar` is drawn, 4 pt under the row, as now.

## (d) A card face: picture in the well, badges on the top edge, material, large pips, a divider

What is built: five more options of `w.card()`; a card that names none is drawn as now.
`ride=True` (badges on the top edge, half above: `.over` says how much to leave over the card), `material=` (words
on a small plate under the name), `rank=(held, of)` (large pips), `side=[lines]` (a row card: a value column at the
right after a hairline, the name's column centred; `CARD_SIDE` 0.45), `foot=` (one line under a hairline),
with `well=True` (the picture in `well.art`, laid whole) as before.

Cost, MEASURED by me on a card 310 by 106 pt (upright phone, 100%):
- the name's column needs 81 pt (name 22, material 24, pips 18, one line 17) and has 55.5: the card must be about
  132 pt high at our floors (`name` 18, `small` 14, `fine` 12, badge 20, `pip_l` 14).
- CORRECTED 9:54 PM: my 106 pt was a rough read. The measurer's table (STATED:
  `round7/look_measurer_upright_run/MEASURES.md`, row "card (whole)") has the painted card at 118.1 by 311.4 pt,
  plus or minus 1.4. Against that our 132 pt card is about 14 pt higher: three cards cost about 42 pt, not 78.
  The same table has the painted name at 21.2 pt, stat lines at 14.3 on a 14.8 pitch, the rank line at 13.6 and
  the foot lines at 11.9 (`rules.json` `text_min` is 11 on the phone; our `fine` is 12): the painted letters
  are at our sizes, so the 14 pt comes from line pitch and row gaps, not from letter size.
- the value column is 98.5 pt wide: a stat line over that at 14 pt wraps to two lines.
- at Text size 150% two badges are 194 pt wide and do not ride the edge over a 111 pt column: they wrap or go
  back inside (a stop now, on purpose).
- `w.card_h`, `w.card_words_h`, `w.choice_fit` do not know the new rows yet: about an hour at the stamp.
- Not in the kit: a pale material pill for parchment (`badge` iron is drawn). Tool keys: none.

## (e) The build strip: two rows of six

What is built: `w.build_strip(..., large=True)`: slots `S.slot_l` (WORKING 42, 36, 48, 60), the pips inside the slot
at its foot, the ranks held only (as painted), smaller where five do not fit (6 pt at rank 5). `w.strip_panel()`
and `w.strip_panel_h()`: the same in an iron panel of its own (`panel.frame`, `S.panel_in`).

Cost, upright phone, twelve slots: 92 pt high and 292 pt wide (in the panel 130 by 330). Today's library strip is
104 pt (36 pt slots, pips under); the Level up writer draws its own row of twelve 24 pt slots, so its hand grows by
about 62 pt. Sideways phone: 80 pt (118 in the panel) of a 357 pt box. Nothing moves until a writer asks for it.

## (f) A section head

What is built: `w.section_head(S, box, words, form='rules')` (gold, centred, a hairline at each side) and
`form='pill'` (the words on `pill.dark`, centred on one hairline). Both are `w.strip_h(S)` high, so either stands
where a section strip stood and nothing under it moves.

Cost: none in height. The words are drawn at `label` 16 pt; capitals come from the text file's own words
(`caps()`), not from typing. Not in the kit: a gold rim for the pill.

## The lead's list of 9:31 PM (point 5): can each be made

All can be made with the kit and the tool as they are, but these need a piece or a key:
- a header over art as two plates, and a framed header plate: no kit piece (`header.bar`, `header.plate` only);
- a thin-rim picture tile with selected, locked and focus states: `well.art` has no states in `parts.json`;
- an outlined numeral style the contrast check accepts: a style in `styles.json` and the tool's check (tool builder);
- a gold-rimmed pill, a chain, a pale pill for parchment: no kit piece.
The rest (panel with its heading inside, content well, foot bar with one action or a lock line, `setting_row` as
lines, taller rail tabs, a gold action in a banner, a prompt that stacks by choice and takes an icon, HUD sizes,
`S.pause_box` per shape) are library work only.

---
MEASURED counts in this file are mine, in memory, on the private copy; nothing here is live. Last change: Mon Nov 30, 2026, 9:54 PM MT (my clock; about 6 minutes behind the lead's).
