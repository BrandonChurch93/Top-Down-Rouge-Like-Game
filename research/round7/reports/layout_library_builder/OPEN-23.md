# OPEN-23: what stamp 23 could change, for the lead to rule

Layout library builder. Written 8:41 PM MT, Dec 1 (clock read). Live is stamp 22 and stays so until you rule.

How the numbers were made. MEASURED by me, without render, in a scratch copy of the library (`/tmp/dkx`) with one
switch per item, on the live screen modules as they stood between 7:55 PM and 8:41 PM MT: 52 modules, 4,113 layouts
(four shapes, three Text sizes). "Moves" means a box, a size or a line count in a layout differs from stamp 22.
"Stops" and "MISS" are new ones the switch brings. Places in pictures are in picture px, x then y, of the part's
left top corner. `out/` is `/home/user/workspace/dk_compose/out/`. New pictures (six, drawn through the slot script
from the scratch tree) are in `/home/user/workspace/dk_decisions/round7/layout_library_builder/o23/`.

## Ugly parts first

1. The head rule (item B) stops 2 layouts: `revive_prompt`, upright phone, 150% ("the FALLEN panel lies 4.5 over
   the ring round the rider") and `buy_confirm` `upgrade_rank`, sideways phone, 150% ("the Buy prompt needs 361.5 pt
   of height ... and the design box is 357 high"). The second is one of the two pictures you named.
2. The badge rule (item A2) brings 7 layouts with a new MISS, all from the Level up writer's own check that two tags
   hold in one row on a card's rim at 100%.
3. The Store module as it stands now (changed 8:32 PM MT by its writer) stops in 2 layouts on stamp 22 with no switch
   of mine: `preview_turned` and `focus_tab_stock_buy`, iPad, 150%, "the NEW tag does not hold in the 48.18 pt the
   name of dye_default leaves ... the library's wide tile gives one name no narrower room". See item K.
4. The count for the card foot's icon line (item D2) is 0: no live module lays an `icon=` line in a card foot now
   (the Level up writer's horseshoe was a look, `out/level_up/look/`). The switch is built and not drawn.
5. The modules moved under the count (Store, Buy prompt, Level up were edited by their writers). The counts are
   true for the minute they ran, not for now.

## The table

| Item | Layouts that move | Modules | New stops | New MISS |
|---|---|---|---|---|
| A1 word clear of the rivets on `pill.dark` | 351 | 6 | 0 | 0 |
| A2 word clear of the studs on `badge.iron`, `badge.gold` | 216 | 8 | 0 | 7 layouts |
| A3 tick badge wider | 225 | 5 | 0 | 0 |
| A4 price pill and gold block | 453 | 6 | 0 | 0 |
| A5 `tabs2.tab_inset` plus 1 px | 0 boxes (1,222 carry a new `pad`) | 19 | 0 | 0 |
| B head's word under its crest, rule under the word | 1,468 | 29 | 2 | 0 |
| C prompt widths, iPad and computer | 6 | 2 | 0 | 0 |
| D1 card foot pictures as tall as the line | 219 (word's size), 202 (line box) | 4 | 0 | 0 |
| D2 card foot line with `icon=` centred as one group | 0 now | 0 | 0 | 0 |
| E turn caps as one pair | 14 | 5 | 0 | 0 |
| F tabs' least size (Pause LOOK) | 0, nothing to change in the library | | | |
| G plates laid long | not counted, one widget | 3 | | |
| H list tail | 0 | | | |
| I a prompt that moves gold and the lit wallet | 6 of 120 (not built) | 3 | | |
| K wide tile with a tag | not counted | 1 | | |

## A. A word never lies on a rivet or a stud (ruled 7:43 PM and 7:59 PM MT; the plate grows)

One rule for all five: the word's room ends where the piece's rivet or stud ends, plus the same air the word has
on its other side. The reach of the rivet is read from the kit's piece at the height drawn, never typed.

### A1. `w.pill` and the head counter on `pill.dark`
- Now: `out/level_up/hand_standard_computer_t150.webp`, `1 of 3` at x 1068 y 173 (plate 165 by 59): the word lies
  4.1 px on the rivet. `out/world_map/fully_open_computer_t150.webp`, count pill at x 192 y 337 (167 by 59): 5.7 px.
  `Equipped` on the iPad: 3.4 pt. MEASURED: a word on a rivet in 357 of the 496 layouts that lay such a pill.
- Would draw: the same piece, wider, so the word clears both rivets.
- Moves: 351 layouts. `_example_parts` 24, `codex_achievements` 42, `level_up` 144, `outfitter` 12, `stable` 69,
  `world_map` 60. Not moved: `codex_bestiary` 74 keep their own width (`screens/_codex.py` line 178; I mail its
  writer); in `banish_confirm` 14 and `teach_captions` 2 the counter is measured, not drawn.
- Room: wider by 4 to 12 pt on the upright phone, 8 to 16 on the sideways phone, 10 to 15 on the iPad, 14 to 23 px
  on the computer. No height.
- The other ways: the plain takes `pill.dark.plain` and `pill.dark.plain.h160` are in the kit and move no box; a
  smaller word is not counted. PROPOSAL: the wider plate, as ruled.

### A2. `w.badge` on `badge.iron` and `badge.gold`
- Now: `out/level_up/hand_standard_computer_t150.webp`, `Evolve Ready` at x 916 y 284 (266 wide), `New` at x 1584
  y 284 (101 wide, 54 high): `New` lies 12.7 px on the stud. The Fusion card's `badge.gold`: STATED by the Evolve
  writer through you; I have not looked at that picture. MEASURED: a word on a stud in 202 of 218 layouts.
- Would draw: the plate grows. Gold wider by 9 pt on the phones, 12 on the iPad, 18 px on the computer at 100%; by
  17, 21 and 33 at 150%. Iron wider by 14 to 32 pt on the iPad and 21 to 48 px on the computer (iron was recorded on
  the iPad and the computer only).
- Moves: 216 layouts in 8 modules. No stop.
- Does not hold: 7 layouts get a MISS from `screens/level_up.py` line 1414 ("its tags do not hold in one row on its
  rim at Text size 100% (P2C-153 (a))"): `level_up` `hand_found_loan` iPad 100%, 125% and computer 100%,
  `hand_held_card` computer 100%, `hand_reroll_dim_with_items` computer 100%; `teach_captions` `teach_first_hand`
  and `teach_second_hand` computer 100%. They are cards with two tags (`Found` and `Mutation`, `Evolve Ready` and
  `Held`, `New` and `Mutation`). For you to rule: the two tags stand one under the other there, or the rim's row
  gives way.
- UNKNOWN: how many more Store rows stop with the wider `New` (item K); the Store's check came after this count.
- The kit has no plain badge.

### A3. The tick badge (`w.tick_badge`)
- Now: `out/stable/horse_cloth_computer_t150.webp`, about x 98 y 628, 36 by 36: the tick lies on both studs.
  MEASURED: in all 228 layouts that draw it.
- Would draw: 31 by 20 pt on the phones, 37 by 24 on the iPad, 56 by 36 px on the computer.
- Moves: 225 layouts in 5 modules, only the badge's own box. No stop, no MISS. Room: width only, on a tile's corner.

### A4. The price pill and the gold block (ruled 8:21 PM MT, point 3)
- Now: `out/buy_confirm/single_purchase_computer_t150.webp`, `6,000` at x 932 y 418, and
  `out/buy_confirm/upgrade_rank_sideways_phone_t150.webp`, `1,600`: the figure's room ends 20 px (computer) and
  10 pt (sideways phone) from the plate's end; the rivet reaches 36.2 px and 19.3 pt. MEASURED: the figure's room
  lies on the rivet in all 457 layouts that draw the plate.
- Would draw: the end is the rivet's reach plus the air the figure has to the divider on its other side (`S.pad`
  at the height drawn): 47.5 px computer, 38 pt iPad, 27.5 pt sideways phone, 29 pt upright phone. The plate grows.
- See: `o23/head_price_buy_confirm_single_purchase_<shape>_t150.webp`, four shapes. `6,000` at x 560 y 1081
  (upright phone), x 1245 y 370 (sideways phone), x 994 y 610 (iPad), x 932 y 428 (computer). Seen by me on the
  computer and the sideways phone: both rivets clear.
- Moves: 453 layouts. `buy_confirm` 84, `chest` 168, `defeat` 69, `victory` 72, `teach_captions` 24,
  `_example_parts` 36. No stop, no MISS.
- Room: wider by 12 to 55 px on the computer, 22 to 48 pt on the iPad, 6.5 to 35 pt on the sideways phone, 7.5 to
  34 pt on the upright phone. No height.

### A5. `tabs2.tab_inset` plus 1 px
- Now to new: 17.5 to 18 pt on the phones, 21.5 to 22 on the iPad, 25 to 26 px on the computer.
- Moves: no box, no size, no line count in the 1,222 layouts of 19 modules that lay tabs; only each tab's `pad`.
- UNKNOWN: which picture shows a tab's word at the rivet now. I have none to point at. PROPOSAL: take it, it is free.

## B. The head's word under its crest (ruled 8:21 PM MT, point 2). It takes in my older "two-line name" item

- Now: `out/buy_confirm/single_purchase_computer_t150.webp`, `BUY CHEST REDRAW?` at x 736 y 350: the word's box
  stands 4.05 px in the crest, and the top of the rule's diamond 4.4 px in the word's box. On the sideways phone
  (`upgrade_rank_sideways_phone_t150.webp`) 1.9 pt each. MEASURED on every head with a crest: the word's box
  stands in the crest in all 1,474 layouts (by 1.9 to 5.5 pt on the phones, 3.4 to 7.7 on the iPad, 4.1 to 10.5 px
  on the computer); the rule stands in the word's box in 958 of them. Today it is the capitals, not the box, that
  clear the crest (by a quarter of `S.pad_s`).
- The two numbers I take (PROPOSAL):
  1. The word's box stands half of `S.pad_s`, times the Text size, under the crest's foot: 4, 5, 6 pt on the phones
     and the iPad, 5.5, 6.9, 8.25 px on the computer, at 100, 125, 150%.
  2. The top of the rule's diamond stands a quarter of `S.pad_s` under the word's box: 2 pt, 2.75 px. It does not
     grow with the Text size.
- See: the same four pictures as A4. `BUY CHEST REDRAW?` at x 105 y 896 (upright phone), x 895 y 231 (sideways
  phone), x 429 y 415 (iPad), x 736 y 353 (computer). Seen by me on the computer and the sideways phone: the word
  clear of the laurels, the rule under the word.
- Moves: 1,468 of 1,474 layouts in 29 modules (`settings` 318, `land_view` 144, `codex_bestiary` 78, `import_save`
  72, `victory` 72, `defeat` 69, `resume_panel` 66 and 22 more). No new MISS.
- Room: each head is taller by 6.5 to 15.7 pt on the phones, 11.7 to 18.7 pt on the iPad, 16 to 24.4 px on the
  computer (the larger the head's word, the more).
- Does not hold: the 2 stops named at the top, each 4.5 pt short at 150% on a phone. If the air did not grow with
  the Text size both would still be short, by 2.5 pt. For you to rule: the two writers give way (the FALLEN panel
  and the Buy prompt's least tile), or smaller numbers. UNKNOWN which pair of numbers holds both; I did not count one.
- Heads on a plate (no crest) are not touched.

## C. Prompt widths on the iPad and the computer (ruled 7:59 PM MT)

- Now: `out/banish_confirm/banish_carried_computer_t150.webp`, the body at x 822 y 463, 362 by 324 px, six lines,
  `Keep` alone on the first; the prompt is 505.5 px wide.
- Would draw: `chrome.prompt()` takes the next step of its ladder (computer: 505.5, 588, 672, 784, 896 px) while
  the body would open with a lone word or run past four lines at the Text size drawn.
- Moves: 6 of the 119 layouts that lay a prompt body there: `banish_confirm` 5, `_example_parts` 1 (computer 125%
  1, computer 150% 2, iPad 150% 3). One step up in 5, two in 1 (`banish_carried`, computer, 150%: 505.5 to 672 px,
  six lines to four). After it none opens with a lone word or passes four lines. No stop, no MISS.
- Room: wider by one or two steps; the panel is lower by 36 to 108 (pt on the iPad, px on the computer).
- No picture of the new form was drawn.

## D. The card foot (`w.card_foot`)

### D1. Pictures as tall as the line (ruled 8:05 PM MT)
- Now: `out/level_up/hand_standard_computer_t150.webp`, foot lines from about y 741 to y 895 (`Evolves with
  Whetstone` at x 101, `Evolves with Gilded Spurs` at x 716 y 763): the pictures are 30 px beside a 39 px word.
  `S.foot_art` is 16, 16, 22 pt and 30 px at every Text size.
- Two forms, one picture of each (computer, 150%, the same moment):
  - the word's size: `o23/foot_word_size_level_up_hand_standard_computer_t150.webp`, pictures 39 px. Sizes: 12,
    15, 18 pt on the phones; 16, 20, 24 on the iPad; 26, 32.5, 39 px on the computer. At 100% that is smaller than
    today on three shapes (12 for 16 pt on the phones, 16 for 22 on the iPad, 26 for 30 px on the computer).
  - the line box (size times the pitch 1.1): `o23/foot_line_box_level_up_hand_standard_computer_t150.webp`,
    pictures 43 px. Sizes: 13.5, 16.5, 20; 18, 22, 26.5; 29, 36, 43.
- PROPOSAL: the line box. It is what "as tall as the line" says, and at 100% it is the nearer to today's size.
  A third form of mine (today's size grown as the word grows: 16, 20, 24; 22, 27.5, 33; 30, 37.5, 45) keeps 100%
  as it is and moves 158 layouts; say if you want it.
- Moves: 219 layouts (word's size) or 202 (line box), in `banish_confirm` 24, `kit_swatch` 3, `level_up` 168,
  `teach_captions` 24. No stop, no MISS.
- Cards that gain a line: 2, both in one layout, the same with every form: `banish_confirm` `banish_new`, iPad,
  125% (`Greatsword` foot from 2 and 1 lines to 2 and 2; `Knight's Lance` foot from 1 to 2). Compared on 413 card
  feet; 120 more records did not pair up by name and width, so for those: UNKNOWN. No pair of items leaves its one row.
- Room: with the word's size the foot is lower by 2.5 pt on the phones, 4 pt on the iPad, 1 px on the computer at
  100%, and taller at 150%.

### D2. A wrapped line with `icon=` centred with its mark as one group (ruled 8:21 PM MT, point 1)
- Now: `out/level_up/look/horseshoe_try1_computer_t150.webp` (seen by you; the mark at the card's left edge).
  The cause, read in the code: a centred line with an icon is placed by its width on one line, so a line that
  wraps starts at the box's left edge.
- Would draw: the words' box takes the whole room, centred, and the tool places mark and words as one group
  (STATED: the tool's `SCHEMA.md`, L17).
- Moves: 0 layouts today, see the top. The Level up writer's count of four (computer 100%, 125%, 150%, iPad 125%)
  is STATED by you; it would be those when the horseshoe line goes live.
- On parchment the mark takes the line's ink: STATED by the tool builder at 8:42 PM MT: release 5 (not live) brings
  `icon.horseshoe.ink`, the horseshoe in the ink #070100, and it needs nothing in `styles.json`. It is that one
  icon; another kit icon in a foot line needs its own row from him. So the foot passes the `.ink` take on
  parchment where the kit has one, and stops with a plain sentence where it has none (PROPOSAL).

## E. The turn caps are one pair (ruled 7:59 PM MT)

- Now: `out/store/focus_tab_stock_buy_sideways_phone.webp`, `LT` at x 873 y 1035 on `cap.trigger`, `RT` at x 1322
  y 1035 on `key.wide`, each 116 by 72 px.
- Would draw: `w.turn_arrows` and the legend's pair ask as one; if either word does not fit `cap.trigger`, both
  stand on `key.wide`.
- Moves: 14 layouts, phones at 100%: `loadout` 2, `outfitter` 2, `pack_page` 2, `stable` 4, `store` 4. No stop,
  no MISS. Room: none (both pieces are 38.5 pt wide). 6 more at 125% are measured, not drawn. The iPad and the
  computer already draw both on `key.wide`; `LB` and `RB` are always `cap.bumper`.

## F. The tabs' least size, and the Pause writer's LOOK

- The least size is `S.label_floor`: 15, 15, 18 pt and 26 px (STATED: `dk/shapes.py` line 124; G2R-13 point 14 and
  G2R-13a point 6). A set of tabs takes the kind's size (18, 18, 26 pt, 38 px) or the floor, nothing between.
- `pause_focus_tab`, sideways phone, 150%, MEASURED by build at 8:13 PM MT: the set has 189 pt, because the `LB`
  and `RB` caps at its ends grow with the Text size. At 18 pt the two words need 57.2 and 54.9, four insets of
  17.5 and a gap of 8: 190.1 pt. That is 1.1 pt short, so the set steps to 15. At 100% and 125% it is 18.
- 15 stands by the rule as written. Why the lint says 18 would hold: it counts 8 pt of side room, not the 17.5 pt
  the rivets ask (P2C-135 (a)). I ask the text tools builder to read the tab's own `pad`.
- PROPOSAL: no library change. The cure is the Pause writer's: 2 pt more width for the set on that shape.
- Note: `out/pause/pause_focus_tab_sideways_phone_t150.webp` (a 7:21 PM MT file) still shows 18 pt; it is older
  than the module as it stands.

## G. Plates laid long (the tool builder's cure for round 3)

- One widget of mine lays a run by itself: `w.page_frame` (`dk/widgets.py`, about lines 3156 to 3200), used by
  `campaign_ending`, `mount_won` and `_example_parts` on the iPad and the computer. See
  `out/campaign_ending/ending_ipad.webp`, the whole edge. The tool's cure would not reach it. Every other plate of
  mine is one element with the kit's piece, which the cure reaches.
- PROPOSAL: the tool builder tells me the form of his cure and I lay the page frame the same way in stamp 23.

## H. The list's tail (the Codex writer's ask, 8:32 PM MT; your rule of 8:36 PM MT)

- The library asks a tail nowhere: `dk/widgets.py`, `dk/chrome.py` and `dk/tiles.py` hold no tail and no test of
  an end stop (MEASURED: a search of the three files). So nothing in the library asks one by a picture alone. The
  test lives in `screens/_codex.py`, `at_rest()`, which today sets the list's private `_h`.
- PROPOSAL: `lst.tail(t)` on a list made by `w.fitted()`: `height()` adds `t`, the element writes it into
  `content_h`, nothing is drawn in it. The library carries what the writer gives and does not judge it. 0 layouts move.

## I. A prompt that moves gold and the lit wallet (your ruling of 8:42 PM MT; it takes the place of my first answer)

- Read: `screens/buy_confirm.py` has its own give-way plan and its own `under_wallet()` (line 186);
  `chrome.wallet_above()` returns the wallet's element with its box. Nothing in `chrome` fits a panel against the
  wallet today. My first answer (the room stays with the Store writer) falls with your ruling.
- Would build, as ruled, one rule in `chrome` for every prompt that moves gold:
  1. the lit wallet enters the fit: the panel stands centred where it clears the wallet by `S.pad_s`, else it
     moves down by what clears, where the foot has the room;
  2. the Buy prompt alone: its two-column step over the buttons (your look decides);
  3. where neither clears, the wallet stays under the dim on that layout and nothing lit lies over the panel.
  The layout's measures carry one check line that names the step taken, so step 3 is counted from the measures.
- Which prompts: STATED in `chrome.prompt()`'s own note for `coins=` ("a prompt that moves gold, Buy and Refund",
  SHARED N2). Users today: `refund_confirm` and `_example_parts` through `chrome.prompt(coins=)`; `buy_confirm`
  through its own panel and `chrome.wallet_above()`.
- Counted (MEASURED by me by build on the live modules, stamp 22, no render, 8:52 PM MT): 120 layouts draw a
  lit wallet over the dim (`buy_confirm` 84, `refund_confirm` 24, `_example_parts` 12). In 6 the panel stands nearer
  to the wallet than `S.pad_s`, all on the sideways phone:
  - step 1 would clear 2 by a move down inside the design box: `buy_confirm` `upgrade_rank` 125% (move 3.5 pt, room
    under the panel 30.5) and `_example_parts` `buy2` 150% (move 15, room 19.5);
  - 2 are the Buy prompt's step 2: `buy_confirm` `found_weapon_over_store` and `focus_trap` at 125% (move 20.5 pt,
    room 13). There the panel does not lie under the wallet: it stands 5.5 pt beside it, 2.5 pt short of `S.pad_s`;
  - 2 would take step 3: `refund_confirm` `refund_with_saved_run` 150% (move 27 pt, room 7.5; the same numbers as
    the Upgrades writer's) and `_example_parts` `buy2` 125% (move 26, room 7.5).
  The other 114 are clear. "Room under the panel" is to the design box's foot; if the panel must keep air to the
  foot, say how much and the two of step 1 may change.
- Not built. Nothing is drawn. 6 layouts would move, and each of the 120 gets the check line.

## K. The wide tile and a tag (new, from the Store's stops)

- Now: `screens/store.py` `row_tag()` (line 338) places the `New` badge in the room the row's words leave at the
  upper right, and stops where the name leaves too little: 2 layouts, named at the top.
- PROPOSAL: the library's wide tile takes a tag and lays its name beside it (the name breaks or the row grows).
  Not built, not counted. I take it up with the Store writer once you say yes.

## What I need from others

- Tool builder: the form of the long plate cure (G). The ink take (D2) is answered.
- Text tools builder: the lint's tab LOOK reads the tab's `pad` (F).
- Codex writer: his own pill width (A1) follows the library's once stamp 23 is live.
- Tool builder asked at 8:38 PM MT for a moment key `text_scale` in `make.py` (a moment drawn only in the run of
  its own Text size; he says you asked it at 8:36 PM MT). I said yes to the name. It is not live: it waits for
  your word like the rest. STATED by him at 8:42 PM MT: you took the key at 8:40 PM MT and added that the moment's
  pictures and measures under no tag are removed too.

Written 8:41 PM MT, changed 8:43 PM MT (items I and D2) and 8:52 PM MT (item I, the count), Dec 1, 2026.
