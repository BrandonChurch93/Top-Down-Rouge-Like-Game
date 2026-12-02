# Stamp 23 whole, in scratch (layout library builder, Dec 1, 11:31 PM MT)

Nothing here is live. Live is stamp 22 with the moment key. All figures MEASURED by the library builder with
`kl5.py` (each layout built as stamp 22 and as stamp 23, no picture, the lint on both), 10:59 to 11:14 PM MT,
unless a line says otherwise.

## Counted on

| File | md5 |
|---|---|
| `dk/widgets.py` (scratch `/tmp/dkx`) | 9a971eee0a90fa2b747d5c5453254a2d |
| `dk/chrome.py` | 6919f4f9e24d318d54e45ff090b9765b |
| `dk/tiles.py` | 75b45e05401f3ab2496ab552a79949e8 |
| `dk/tabs2.py` | 766c2aa07861becf95389989f52a7447 |
| `make.py` (as live) | 721147de9707194e7db6055fd7ecc0d3 |
| `screens/_example_parts.py` | 24c4c45370c8dd5c22257ba2488d8e87 |
| `screens/_example_pause.py` | c0365213d34127f74ba828e0835407d8 |
| text tools' `dk/measure.py` | 64503392d612485a23d2bbcc0597b5da |
| text tools' `dk/strings.py` | dbf82da97d761dd492c014a149199c05 |
| text tools' `GAME-PLAN-text.md` | ae98e1afdb040b83d230d9617e840899 |
| tool builder's `rules.json` (release 5, all three sentence keys) | 3fed288a6eed7a50ae65ff1f9d2670dd |

The screen modules are the live ones as they stood during the count.

## Does not hold

1. Settings and Codex, the hand's cure off against the library's (MEASURED 11:00 to 11:04 PM MT, `ks.py`, `kcx.py`).
   The library does not find all that the hands found.
   - Settings, 72 layouts: the library rises on 2 of the hand's 3. Controls (touch), upright phone, 100%: hand
     434.5, library 436.5. Display, upright phone, 100%: hand 438.5, library 440. Display, iPad, 150%: hand 476,
     library keeps 497 (by the lead's placing half of the capitals shows).
   - Codex, 216 layouts: both 6, the hand alone 3, the library alone 5. The hand alone: Bestiary
     `land_rule_entry` sideways phone 125% (1), Bestiary `lord_entry` upright phone 125% (0.5), Armoury
     `sections_scrolled` upright phone 150% (8). Achievements, computer, 125%: hand 1.5, library 20.
   - Why they differ: STATED by `screens/_codex.py` lines 311 to 331, the hand stands the capitals in the middle
     of the line with no rounding and counts from the capital's top; the library takes the lead's placing and
     counts none from the tallest letter's ink. Which of the two a picture shows on these 4 layouts is UNKNOWN: no
     picture was drawn.
2. With the text tools' new text file `run.card.partner_evolves_one` wants `base_weapon` (and `_two` wants
   `base_weapon_a`, `base_weapon_b`). `screens/_example_pause.py` did not load and 12 layouts of
   `screens/_example_parts.py` stopped, on stamp 22 and stamp 23 alike. Cured in scratch (three fills); the live
   text file gives the same words with the new fills (MEASURED 11:14 PM MT). `_example_parts.py` goes live with the stamp.
   `_example_pause.py` goes in by the tool builder's `r5_in.sh` (STATED by him, 11:32 PM MT: the file is his, the same
   bytes c0365213d34127f74ba828e0835407d8, and his script stops if the live file is not 789e33a8918af5e86cd3c2a424df36ea);
   the library does not put its copy in.
3. The proof's tops are not sharp (see the proof).
4. `L.n()` passes no box to `measure.line_cap`: the box does not exist yet. `w._text_ink` passes `room_h` and
   `line_h`. A cure after round 3 if one is wanted.
5. The library has no `RULES.md`. `lst.window`, `lst.rise`, `lst.settle()`, `lst.place()` are named in
   `dk/README.md`. UNKNOWN which `RULES.md` the lead means.
6. The lead's ten `clip` windows: 6 kinds found (below).

## The count

- 52 modules, 4,081 layouts. 2,339 move in 43 modules. Stops 0. New MISS 0. Lint 0 before and after.
- No layout moves in `app_icon`, `boss_bar`, `campaign_ending`, `evolution`, `hud`, `land_rules`,
  `main_menu`, `post_revive`, `title`.
- `FOOT ROSE`: 94 layouts in 18 modules: `outfitter` 19, `_example_parts` 13, `defeat` 12, `victory` 7,
  `codex_achievements` 6, `packs` 6, `pause` 5, `upgrades` 5, `codex_bestiary` 4, `_example_pause` 4,
  `_example_store` 2, `codex_armoury` 2, `controller_lost` 2, `leave_prompt` 2, `refund_confirm` 2,
  `buy_confirm` 1, `end_run_confirm` 1, `restart_confirm` 1. The largest rise was not read from this count.
- `PROMPT CUTS` 345 layouts, `SEALS MEET` 18, `OVER PARENT` 33, wallet step 1 113, step 2 3, step 3 4 (notes, not MISS).
- (10) the opener's words: `OPENER CUT` 6, all `import_save`. `LINE MORE NOT TAKEN` 0. `REVEALED` 0.
- (9) the sentence body's line count, counted apart (11:24 to 11:30 PM MT, every other switch on both sides):
  11 layouts in 6 modules gain a line and the panel grows; no stop, no MISS, lint 0. `abandon_confirm`
  `abandon`, `abandon_and_ride`, `focus_cancel` upright phone 150%; `end_run_confirm` upright phone 150%;
  `restart_confirm` upright phone 150%; `save_notices` `incompatible` upright phone 100% and computer 125%,
  `unreadable` computer 100%; `_example_pause` `restart` iPad 125% and upright phone 150%;
  `_example_parts` `restart2` upright phone 150%.
- READY is in on all four shapes (MEASURED earlier tonight on the switch alone: 32 layouts of `level_up` move by
  it; not counted apart again). In this count 156 of 156 `level_up` layouts move by all switches.
- `_cap_top` is in (`_stat_ink`, the two other uses in `dk/widgets.py`, `screens/boss_warning.py` line 138,
  `screens/packs.py` line 300 through the call): no stop, no MISS.

## Moved and first-place windows

- STATED by the code: `Scroll._foot_rise` reads the room, the rows and the window's place on the page, never
  `offset`.
- MEASURED in the count: 289 moved windows stand beside a first-place window of the same module, shape, Text size,
  name, content height, top and count of rows. 284 are equal. 5 groups are not, and none by the place:
  - `upgrades`, computer, 125%: 583 and 583.5; both heights stand at the first place too (`short_gold` 583,
    `refund_none` 583.5), so the rows differ, not the place.
  - `store`, upright phone, 100%: 200 and 232; both heights stand at the same place 466 (`preview_turned` 200,
    `tab_armour` 232): the module gives a lower room.
  - `world_map`, upright phone, three Text sizes: `realm lands` is the module's own `clip`, not a `w.Scroll`.
- A second pass that reads the room and the lines of every window was stopped for time. Owed after round 3.

## Windows and their place on the page

- All 773 `w.Scroll` windows of the live layouts stand at the page's top level (MEASURED 10:53 PM MT), so each
  knows its place and none is held for a whole and a half unit today. `lst.page_y = False` holds both.
- `clip` windows not laid by `w.Scroll`, which the sliver rule does not read: the library's `w.page_frame`
  corners and rails (no words; `_example_parts`, `campaign_ending`, `mount_won`); `land_view`
  `fog layer (white on black)`; `stable` `stall art`; `world_map` `realm (the painted map, edge to edge)`,
  `realm lands (the controls on the map)` (16 texts) and `picked plaque's halo and the focus ring`.
- Modules that draw from a place of their own (`lst.offset`): Settings (`screens/settings.py` line 740), Title
  parts (`_title_parts.py` line 633), Resume panel (line 521), Codex Armoury (line 193), Results
  (`victory.py` line 1079). The tool draws the bar from the window's `scroll`, so the thumb follows.

## The proof on pictures

Read 10:39 to 10:47 PM MT with `capread.py` on round 2's pictures in `out/`; the block's top from each
picture's own measures.

- 4,095 pictures with measures read; 1,462 hold a reading; 7,609 flat capitals (one line, plain colour, uncut;
  7,604 Vollkorn, 5 Noto Sans).
- Feet: all 7,609 within half a unit of the lead's placing (the most +0.123; one Noto Sans at -0.414). By the old
  exact placing 2,704 stood over half a unit off and 404 over one.
- Tops against the baseline less the capital height: computer 0.95 over to 0.58 under, iPad 0.63 over to 0.40
  under, phones 0.55 over to 0.17 under. 1,410 stand over half a unit off, nearly all on the computer. The
  picture's capital heights are whole device px (7,532 of 7,609).
- Layered letters: `w._text_ink` counts them. The foot is the lowest layer's (the base layer with half its
  stroke, moved by `base_dy_em`; the edge layer moved by `edge_dy_em`). A shadow is not ink.

## PROPOSALS of the library builder, for the lead to rule

1. `w.HALF_PX = 0.5`: a foot within half a device px over the capitals' middle counts as half. Why: the picture
   knows the middle no better.
2. A line's ink top is taken one device px over the tallest letter's outline rounded up. Why: none must mean none
   on the picture.
3. The well's top moves only where it stands under the tags on the sideways phone.
4. A tile's tag keeps a steady row height.
5. The page frame's top rail is not walked.
6. `PROMPT CUTS` and `SEALS MEET` are notes, not MISS.
7. `lines` stays the cap: the element's `lines` is the larger of the writer's and the count.
8. Asked: a tag on the picture's corner for tiles with the name under; the word READY over a strip's slot on
   iPad and computer (P2-30).
