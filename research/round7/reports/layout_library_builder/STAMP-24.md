# Stamp 24 of the layout library

Layout library builder. Live since Dec 2, 4:48 AM MT (loaded by the lead with release 6 of the tool and the
text tools' round 4 pair); stamp 24a live 4:58 AM MT and stamp 24b live 5:24 AM MT (both laid by me on his
order, see the end of this file). Live now: `dk/widgets.py` 10f080cfdd97033f5eb3c7c7d18baaab, `dk/README.md`
3260c539b07045729e25595ac44629d8. The snapshot of round 4 took them at 5:48:58 AM MT (STATED by the lead,
5:53 AM MT) and the library is closed for the plan. The lead's rulings of 7:16 AM MT and my counts on
round 4's layouts stand in the last section, `Round 4: notes for the build`. The section below is the
load of 4:48 AM MT. Ordered by the lead, Dec 2, 12:53, 12:54, 1:52 and 1:58 AM MT (items 1 to 15) and
3:05 AM MT (the additions A to O); B and E ruled by him at 4:10 AM MT.

## What goes in

- `dk/widgets.py` 92213d8061c6501ae21d49c24aeb9a4c (live: 9537e3225eba1e5a1b035a44063fa649, stamp 23B).
- `dk/chrome.py` ca094fc3f7962f129a3a3ac9c85eb809 (live: 6919f4f9e24d318d54e45ff090b9765b).
- `dk/tabs2.py` 5bf4b25b6a820116b1abeac40fbb092c (live: 766c2aa07861becf95389989f52a7447).
- `dk/el.py` ac509cc2ea77b79bb11115c293ae0716 (live: 31cbfbcfc2dd1c4eee98ef0b486a6fad).
- `dk/README.md`: section "Stamp 24" before "## 1.", built and dated by the script at the minute it runs.
- The copy: `/tmp/layout_library_builder/s24/`. `bash in24.sh check | go | back` in this folder; `go` keeps stamp
  23B in `/tmp/dk_live_before_s24/`. `check` passed at 4:12 AM MT.
- Three lines in screens ride with it and are their writers' to make (without them the build stops or the
  count differs): `screens/packs.py` `w.at_edge(.., 'picture')`; `screens/stable.py` `reach()` returns
  `w.ring_reach(S)` (with his old `reach()` all 108 Stable layouts stop on `ring=<pt>`); `screens/victory.py`
  `bound='run.hud.gold'` twice.

## What changed, items 1 to 15 (the lead's lists of Dec 2, 12:53, 12:54, 1:52 and 1:58 AM MT)

1. `lst.element()` tests the offset against the settled window's end stop, as `lst.place()` does.
2. The top of a brought place never falls between the lines of one label (`w.top_lines`, `w.label_bands`).
3. A word that is part of a picture is passed by: `w.at_edge(e, 'picture')`. `w.at_edge(e, 'whole')` marks a head.
4. One figure for a glow and a ring at a window: `w.ring_reach(S)`, 7. `ring=<pt>` other than 7 stops the build.
5. `w.L.n()` hands the room's height to `measure.line_cap`.
6. A line marked `whole` shows whole or not at all at the resting foot (`settle()`).
7. `OPEN23`, `DK_OPEN` and `REC` are out of the code.
8. `panel.gold` keeps words clear of its rivets.
9. A `cap.trigger` with a wide word takes `cap.trigger.wide`.
10. `bar.boss.dread.floor` stays the Boss writer's (PROPOSAL of mine: one screen alone lays it).
11. The gold block is bound from a key the caller names (`bound=`); the amount carries `"longest_key"` where it has a `text_key`.
12. The ready star on the sideways phone carries `bleed` where it stands over the design box; the frame stays inside.
13. `w.ready_frame(S, box, name, at=None)`: the group's place on the page is handed in; a frame under half the slot stops the build.
14. Tabs at equal widths ask `tabs2.tab_reach(S)` (the rivets' reach and one screen pixel), not 18.
15. A line's ink is read from the signs the tool draws (lining figures, the style's weight).

After the lead's word of 3:05 AM MT: `w.ready_frame` follows `dk/hud.py` `_slot` (07dd23a6) on whole points of the
page. MEASURED by me, 3:16 AM MT: equal to `hud._slot` on 12,000 random slots on the four shapes at two Text sizes;
25 of them stop in the library (frame under half the slot).

## The additions (the lead, Dec 2, 3:05 AM MT), each behind its letter in `w.ADD24`

`ADD24 = 'ABCDEHI'` in `dk/widgets.py`. A letter taken out of that line takes the addition out. `DK_ADD24` in the
environment overrides it for a count. F is no switch (one more field handed back).

- A. `name=` and `name_role=` on `w.choice_pane` and `w.choice_pane_h`. The name is laid as a card's name line: in
  `name_l`, in `name` where a word is wider than the pane, on two lines where it must. PROPOSAL of mine: a `name`
  inside the dict given to `choice_pane_h` is not read, only the argument (the dict is a card's and holds one).
- B. The label rule at the resting foot, in `settle()`. One label at a foot is one text's own lines (ruled by
  the lead by sight, Dec 2, 4:10 AM MT, on my PROPOSAL of 4:04 AM MT; his 3:06 AM sentence on chains is
  withdrawn for the foot; the top keeps `label_bands()` as built). As ordered, with chains, MEASURED by my count
  of 3:19 to 3:55 AM MT: 94 layouts in 18 modules lost more than one line of `body` at a window's foot, the
  most on `pause` `pause_focus_tab`, iPad, 150% (`build list` 401 to 234.5 pt: a row's name, rank, partner line
  and stat label chained as one label). The letter L would bring the chains back; it is not in `ADD24` and no
  part of this stamp. The test for running text is the lead's (ends on a full stop, a question mark or an
  exclamation mark; I pass over a closing quote or bracket after it). Where no foot within half of the window's
  height meets the rule, the line rule's foot stands and the note says `LABEL AT FOOT` (no stop; taken by the
  lead, 4:10 AM MT). PROPOSAL of mine: the note `LABEL ROSE x BY n` after `FOOT ROSE`, where n counts the lines
  of words the label rule takes out of view.
- C. A brought place takes the foot's test, in `lst.place()` and `chrome.parent(reveal=)`. From the place found
  as before, the nearest place that keeps the row whole, the top clean, no further chosen row cut, and whose foot
  passes. PROPOSAL of mine: the reach about the row (ring or glow) may give way for it. Where no place holds:
  as it falls, note `FOOT IN LETTERS`, `lst.foot_cut`. `w.place_at(feet=)` returns three values only when `feet`
  is given, so a caller of the old form is not touched. The Stable writer's own `place()` is not changed by me
  (his switch `LIB_PLACE` is his).
- D. `w.tick_badge`: square, `S.badge_h`, never wider than 0.3 of the tile, in the top right corner on the rim.
  The plate's field without rivets was not cheap (no such take of `badge` in the kit, UNKNOWN to me how the tool
  could cut one): drawn as stamp 21 drew it, the `badge` plate square, and the note says a square tick badge
  without rivets is owed.
- E. `_notice_side()`: the air between stud and words is the words' capital height at the least, on both skins.
  It costs a plate of a fixed width that much room at each end. MEASURED by my first count of it (3:19 to
  3:55 AM MT, the air kept everywhere): 10 layouts stopped (`pack_page` 9, `land_rules` 1: one line more than
  the notice may take), 33 layouts took a line more on a plate (`resume_panel` 7, `boss_bar` 5, `land_rules` 5,
  `teach_captions` 5, `_example_parts` 4, `pack_page` 4, `main_menu` 2, `restart_confirm` 1), and two of those
  gained a cut (`resume_panel` `incompatible` upright phone 100% `PROMPT CUTS`, `discard_prompt` sideways phone
  100% `OPENER CUT`). Rebuilt (taken by the lead, 4:10 AM MT): the air never costs a plate a line, its lead's
  size, its side by side or a stop. Where it would, that plate is planned as live and its note says `STUD AIR`.
- F. `w.choice_card_h()` hands back `.name_w`.
- H. `chrome.banner`: buttons under the words on the upright phone at every Text size.
- I. `w.slot_ranks`, `w.slot`: marks and art on whole points counted from the slot's corner, one pitch.

## The counts

All counts are of measures, with no render, MEASURED by me (the layout library builder) with `c24/kl8.py` in
`/tmp/layout_library_builder/`: each module is built twice, once on live stamp 23B and once on the scratch
copy, at every moment, shape and Text size, and the two layouts are compared element by element.

Items 1 to 15 alone (mailed 3:09 AM MT, screens as live at 1:03 AM MT):
- Count I, live text tools: 371 layouts move in 16 modules; stops 0, new MISS 0, new lint 0.
- Count II, the text tools' older scratch pair (`measure.py` 79303c34, `strings.py` 0272c330): 610 layouts move;
  stops 0, new MISS 0, new lint 0.

The additions, first form (3:19 to 3:55 AM MT, copy `W2dk`, B with chains, E with the air kept everywhere):
1,641 of 4,081 layouts moved in 43 modules; 10 stops, all from E (`pack_page` 9, `land_rules` 1); new MISS 0;
new lint 0; `LABEL AT FOOT` 64 (`defeat` 34, `victory` 25, `_example_parts` 5); 94 layouts in 18 modules lost
more than one line of `body` at a window's foot; 33 layouts had a plate a line higher. This form is not the
stamp: B and E were rebuilt after it.

The stamp as it stands (count `s28`, 4:11:36 to 4:39:50 AM MT, copy `W5dk`, `widgets.py` 92213d80, live text
tools pair, screens as live at 4:02 AM MT plus the three lines named above), 52 modules, 4,081 layouts:
- 1,537 layouts move in 43 modules. Stops 0. New MISS 0. New lint 0.
- By module: `_example_parts` 62, `_example_pause` 12, `_example_store` 5, `abandon_confirm` 36,
  `banish_confirm` 18, `boss_bar` 93, `boss_warning` 36, `buy_confirm` 28, `chest` 63, `codex_achievements` 5,
  `codex_armoury` 26, `codex_bestiary` 82, `controller_lost` 8, `credits` 6, `defeat` 69, `end_run_confirm` 1,
  `evolution` 30, `evolve_fuse_choice` 15, `found_banner` 12, `fusion` 24, `hud` 90, `land_rules` 82,
  `land_view` 33, `leave_prompt` 2, `level_up` 94, `loadout` 57, `main_menu` 55, `outfitter` 35, `pack_page` 48,
  `packs` 6, `pause` 13, `post_revive` 6, `restart_confirm` 13, `resume_panel` 48, `revive_prompt` 6,
  `save_notices` 3, `settings` 14, `stable` 108, `store` 12, `teach_captions` 89, `title` 16, `upgrades` 4,
  `victory` 72.
- 124 of the moves are rank marks and slot art alone (I): `boss_bar` 50, `boss_warning` 36, `pause` 9,
  `post_revive` 6, `revive_prompt` 6, `title` 6, `level_up` 4, `_example_parts` 3, `teach_captions` 2,
  `found_banner` 1, `restart_confirm` 1. The other 1,413 are not split by letter.
- B: `LABEL ROSE` on 36 layouts (`pack_page` 13, `_example_pause` 6, `_example_parts` 3, `_example_store` 2,
  `codex_bestiary` 2, `defeat` 2, `leave_prompt` 2, `pause` 2, `controller_lost` 1, `end_run_confirm` 1,
  `evolve_fuse_choice` 1, `restart_confirm` 1); by two lines or more on 3 (`_example_pause` 2, `pack_page` 1).
  `LABEL AT FOOT` on 1 (`_example_parts` `results`, computer, 150%).
- B's list, the layouts where a window ends lower in its box than live by more than one line of `body`: 21,
  `settings` 7, `outfitter` 3, `_example_parts` 2, `_example_pause` 2, `_example_store` 2, `defeat` 2,
  `codex_bestiary` 1, `evolve_fuse_choice` 1, `pack_page` 1. The cause is B on the three I tried, MEASURED about 4:42 AM MT on one layout each
  of `defeat`, `settings` and `outfitter` with the switch (`DK_ADD24=''` and `ACDEHI` give live's window, `B`
  alone gives the lower one). On `settings` (7), `outfitter` (3) and `defeat` (2) the layout carries no
  `LABEL ROSE` note: the screen's own code reads `rise` from a trial window, gives that room up and counts its
  rows again, so the last window settles with no rise and no note. Not as it should be: a foot that B lowers
  by more than a line there says nothing. The largest: `outfitter` `tab_banners`,
  computer, 125%, `looks` 691 to 626.5; `codex_bestiary` `land_filter_selected`, computer, 100%, `bodies` 698
  to 647; `defeat` `defeat_weapon_revealed`, iPad, 125%, `damage rows list` 227 to 185.5. The whole list with
  one example per module is in `COUNT-28.txt` in this folder.
- C: `FOOT IN LETTERS` 0.
- E: 341 kept layouts carry a notice plate; none has a plate higher than live; 207 have a plate wider (the air
  kept); 24 say `STUD AIR` (`pack_page` 5, `_example_parts` 4, `land_rules` 4, `boss_bar` 3, `resume_panel` 3,
  `main_menu` 2, `found_banner` 1, `restart_confirm` 1, `teach_captions` 1). The notes `PROMPT CUTS` and
  `OPENER CUT` stand on the same 121 kept layouts on both sides: none is new.

## Proofs of items 13, 14 and 15 (MEASURED by me, in scratch)

- Item 13, the ready frame: of 744 ready frames, 16 that stood at 0.07 of the slot become 1.15, and 48 at 1.04
  carry `bleed`. The HUD rule: `w.ready_frame` equals `hud._slot` on 12,000 random slots.
- Item 14, the tab labels: BUILD 57.15 pt and STATS 54.87 pt; the rivets reach 17.33; `tab_reach` is 17.667 on
  the phones, 21.833 on the iPad, 26 px on the computer; 92.5 and 92.5 in 193 pt.
- Item 15, six layouts: `defeat_standard` sideways phone 125% `results list` 118 to 116.5;
  `defeat_weapon_revealed` sideways phone 125% 90 to 95.5; iPad 150% `damage rows list` 209 to 207.5; `store`
  `stock` sideways phone 125% three tabs 220 to 216.5, 216 and 216.5. The gold block's widths: 211.5, 206.5 and
  280 pt, 382 px.

## Left out: the library's known items, each with its cure in words for the build

The library is closed for the plan since the snapshot (the lead, Dec 2, 5:53 AM MT). None of these is built.
Each cure is a PROPOSAL of mine unless it names the lead; where I do not know a thing I say UNKNOWN.
The lead ruled on these at 7:16 AM MT (`Round 4: notes for the build`, 3): J taken; K, L, M, N, O ruled in his
words there; the rest go in as notes. Where this list and that section differ, that section stands.

- G. A name's air under the tags' foot on a choice card (Level up). RULED by the lead, final, Dec 2, 7:16 AM MT:
  see `Round 4: notes for the build`, 2. It replaces every earlier word on G (his of 6:29 AM MT and my reading
  of it at 6:32 AM MT, which asked for what the final ruling now says: the measure is the capitals' top, the
  size is the drawn size, and a hand with no rung left goes down two points at a time).
- J. A prompt's title drawn smaller than its body (Store, 150%). STATED in `dk/widgets.py`, `head_h`: a head's
  word is laid on a ladder of sizes (`.size`, `step=`). Cure: in `chrome.prompt` the title's ladder ends at
  the body's drawn size; where one line does not hold the title at a size over that floor it takes two lines,
  then three, before it is drawn smaller, and the panel is that much higher.
- K. `w.chips(wrap=False)`: a row that ends on a whole chip with more beyond shows no sign of it (Codex).
  STATED in `dk/widgets.py`, `chips`: the row fades over `S.fade_w` at a side where more of it lies. Cure: the
  row's resting place is chosen so that its last chip in view is cut by the fade and never ends whole at the
  window's edge while more lie beyond: the same thought as a list's foot, which shows a cut row to say the list
  goes on. No new word and no new piece is needed for it.
- L. The 2 px rim of a bar in a cut row at the foot (Codex, `codex_achievements` `list_save_a`, computer). The
  foot's test reads lines of words only (`foot_bands`), so a bar's sliver passes. Cure: the mark `whole`
  (`w.at_edge(e, 'whole')`, today for lines of words) is taken for a bar's box too, and `w.bar` marks itself as
  `w.section_head` marks its word: at a window's resting foot a bar shows whole or not at all, and the foot
  rises by what shows.
- M. The swatch's stat wrap (`Attack` over `speed +17%`; `kit_swatch`, a kit sheet and no screen of the game:
  the lead). Cure: a stat line that takes two lines breaks before its figure's group, never inside the stat's
  name, where the name holds one line. Which call lays that line on the sheet I did not read: UNKNOWN, so
  whether the break is the library's (`w.stat_lines`) or the breaker's is to be read first.
- N. The `divider` drawn at its art's aspect, not at its box's length (Title T6). STATED in `dk/widgets.py`,
  `rule_diamond`: the kit's `divider` is one piece whose diamond grows with its width. Cure: the kit gives the
  divider as a run (two ends and a diamond that keep their size, a line between that stretches), or the tool
  draws it with a slice; the library then lays it at the box's length. Until then a long rule is
  `w.rule_diamond` (two code lines and one pip). The piece and its fit are the kit's and the tool's.
- O. The rest of the Saves writer's part B (`saves_layout_writer/close/ROUND3-READ.md`, B 5 to 7), known items
  of the Saves writer by the lead's word:
  the legend's casing (`Previous Tab`, `Next Tab` in title case beside `CONFIRM`, `BACK` in capitals). Cure: one
  casing for every word of a legend, set in one place. Whether the difference comes from the plan's text or
  from the legend's style I did not read: UNKNOWN.
  The head with no rule on `save_notices` `unreadable`, sideways phone, 125%, and a very short rule on the
  computer at 125% and 150%. STATED in `head_h`: a head gives up the rule, then the seal, where the height is
  short. Cure: a banner's head keeps or drops its rule alike at the three Text sizes of one shape, and a rule
  that is kept is never shorter than its word.
  The ring of a prompt's first button about 1.5 pt from the panel's gold rim and about 3 pt from the second
  button. Cure: `chrome.prompt` keeps `w.ring_reach(S)` (7) free about each button, to the rim and between
  the two.
  The Chest's spent plate: not the library's. STATED by the lead in his NOTES: he saw release
  6's spent plate let nothing through (4:00 AM MT), and the Chest writer's backing comes out when the tool's
  piece is opaque.
- E's own test for a break at a sentence's end and for a picture the plate carries (the lead's (b), 5:17 AM MT).
  E counts the breaker's lines, so it does not see a break at a sentence's end that the air moves, nor a line
  more that a screen's own `"break": "hl"` then asks (MEASURED by the lessons writer, count ended 5:13 AM MT:
  eight lesson plates lost that break, the found banner its picture's size). Today the screen passes
  `tight=True` (stamp 24b). Cure: `_notice_plan` lays the lines by the call that draws them
  (`measure.broken`, with the element's own `"break"`) with the air and without, and gives the air up where it
  costs a line end at a sentence's end, a line, or the lead's size. The sentence half was written in scratch
  (`p24/p24s.py`, letter S; on ten notice modules it moved `land_rules` 7 and `codex_armoury` 2, 0 stops,
  MEASURED 5:17 to 5:20 AM MT); it is not live and not proven beyond that count. With it no screen needs
  `tight=True`.
- `w.notice_in` and `w.notice_w` without `tight=`. A screen that passes `tight=True` reads the inset from the
  plate it gets (`.side`) and cannot ask the width of a tight plate. Cure: both take `tight=` and pass it on,
  as `w.notice_h` does (written in the same scratch patch, not live).
- The build strip's hook for `slot.hud.final` (Level up; the lead's word of 5:17 AM MT). STATED in
  `dk/widgets.py`: `w.slot(hud=True, final=True)` draws the kit's `slot.hud.final`, and `dk/hud.py` calls it
  for a final form; `w.build_strip` calls `w.slot` with neither, so the strip draws a final form without the
  gold rim. Cure, the lead's: the strip draws a final form's slot as the HUD does, with the gold rim of
  `slot.hud.final`, the form's own icon and no pips, through one slot drawing for the HUD, the strip and the
  Pause's build list. In the library that is one argument on `w.build_strip` that names the final forms, as
  `ready=` names the ready ones, handed to `w.slot`.
- `w.result_rows` and the note `TOP IN LETTERS` (Results, `victory_achievement_lines`, computer, 125% and
  150%; the lead's word of 5:17 AM MT). `w.result_rows` lays every row's label and amount as children of one
  group, and `w.label_bands` joins rule (b)'s pairs within one parent, so two gold rows read as one label at
  a window's top. Cure, the lead's: `w.result_rows` parts its rows so that each row is a label of its own at a
  top: each row's label and amount in a group of their own.

## PROPOSALS of mine in this stamp, for the lead to rule

Items 1 to 15:
- What one label is: the union of rule (b)'s pairs within one parent (`w.label_bands`).
- The names `w.at_edge(e, 'picture')` and `w.at_edge(e, 'whole')`; `w.section_head` marks itself `whole`.
- `ring=<pt>` other than `w.ring_reach(S)` stops the build (it did not before).
- `chrome.parent(reveal=)` places on the settled window.
- `cap.trigger.wide` takes the same box as `cap.trigger` would.
- Item 6's limits: a `whole` line at the foot is all in or all out; no half.
- Item 10: `bar.boss.dread.floor` stays in `screens/boss_bar.py`.
- The gold panel's room for words beside its rivets.
- `ready_frame(at=)` and the star's `bleed`.
- `tabs2.tab_reach(S)`; the lint's `tab_label_room_pt` (16) should become the rivets' reach: the tool builder's key.
- `"longest_key"` only where the amount has a `text_key`.
- `screens/world_map.py` and `screens/_codex.py` still call `w.glow_reach()` (10): named, not changed (not mine).

The additions:
- A: `name` is read as an argument only, not from the dict.
- B: the note `LABEL ROSE x BY n` and how n is counted (the distinct line tops the label rule takes out of
  view beyond the line rule's). Ruled already, 4:10 AM MT: one text's own lines; `LABEL AT FOOT` with no stop.
- C: the nearest place to the one found without the foot's test; the reach about the row may give way.
- D: the stand-in is stamp 21's square `badge` plate with squeezed rivet ends, flush in the tile's corner.
- E: applied to both skins and to the fallback plate. Ruled already, 4:10 AM MT: never at the cost of a line
  or a stop; `STUD AIR`.
- H: at every Text size on the upright phone.
- I: counted from the slot's own corner; the art's inset in the slot whole too (the art in a 44 pt slot is 36,
  was 37).

## Not as it should be

- At the load live `screens/stable.py` `reach()` had to return `w.ring_reach(S)`, else every Stable layout
  stopped (MEASURED by me, 4:13 AM MT). The lead set the line at the load (STATED by him, 4:53 AM MT). The
  Stable writer's edits after my 4:02 AM MT snapshot were not in my count.
- B's twelve silent falls (`settings` 7, `outfitter` 3, `defeat` 2) stand as loaded: the lead ruled by sight
  that they are their writers' to cure in their screens (4:53 AM MT; his list `lead/farm/r4/B-FALLS-28.tsv`).
- The count on a scratch pair of the text tools was made for items 1 to 15 only (count II, mailed 3:09 AM MT,
  on the older pair). The additions were counted on the live pair alone, not on the round 4 pair
  (`measure.py` 934a8608, `strings.py` dc9c1034).
- No picture was drawn for this stamp by me: the counts are of measures, and the looks are owed after the load.
- Moves are not split by letter: one count of all letters against live. The marks in `w.slot` stand behind most
  screens through the HUD, so I moves the most layouts.
- The before and after count of slivers (`c24/sl24.py`) was not made; the collator's own count needs a draw.
- Older owed items stand: the second pass on moved windows, Title's `OPENER CUT`, `_example_parts.py` line 292,
  the read of the screens' private parts (LIBRARY-2).

## Stamp 24a (ordered by the lead, Dec 2, 4:53 AM MT; live Dec 2, 4:58 AM MT, laid by me under the hold)

- `frame=` on `w.card` and `w.choice_card` takes a kit part id of kind `frame` beside the four names: one new
  private function `_frame_part(frame)` and the two lines that read `_FRAMES[frame]`. The floor is read from the
  id's row; an id that is no frame or has no `floor` stops the build.
- `dk/widgets.py` 7af3e65ecf999b474d2fa258ce032ff0 (was 92213d8061c6501ae21d49c24aeb9a4c, kept in
  `/tmp/dk_live_before_s24a/dk/`), `dk/README.md` b66f41de1fbc243768b32cbedfb89b05.
- MEASURED by me, no render: `level_up` against live stamp 24, 156 layouts, 0 moves, 0 stops, 0 MISS, 0 lint
  (4:54 to 4:55 AM MT). A trial hand, the id put into every card of the Level up hand in a scratch copy of the
  screen, `card.frame.cosmetic.1` and `.3`, all 156 layouts each (four shapes, every Text size): 0 stops,
  0 MISS, 0 lint; against the same hand in `default` only `part` and `slice_pt` of the 470 cards differ, no box
  moves. One `w.card` 240 by 160 in `.1` and `.3` on the four shapes at 100% builds.
- Not done: no picture. How the pieces look at the size a choice card draws them is UNKNOWN to me (`slice_pt`
  on the phones, the iPad, the computer: `.1` 8.559, 11.412, 17.118; `.2` 9.353, 12.471, 18.706; `.3`, `.4`, `.5`
  12, 16, 24; `.6` 9.794, 13.059, 19.588). `w.choice_pane(frame=)` was not tried.

## Stamp 24b (ordered by the lead, Dec 2, 5:17 AM MT, asked by the lessons writer; live Dec 2, 5:24 AM MT, laid by me under the hold)

- `tight=` on `w.notice` and `w.notice_h`, passed through to `_notice_plan`. Left out or `False`: stamp 24a to
  the point. `True`: the stud's air is given up, the plate is planned as before stamp 24, the note says
  `STUD AIR`. `w.notice_in` and `w.notice_w` do not take it (not ordered).
- `dk/widgets.py` 10f080cfdd97033f5eb3c7c7d18baaab (was 7af3e65ecf999b474d2fa258ce032ff0, kept in
  `/tmp/dk_live_before_s24b/dk/`), `dk/README.md` 3260c539b07045729e25595ac44629d8. The changed lines:
  `/tmp/layout_library_builder/doc/24b.diff` (29 lines of diff), the patch `p24/p24t.py`.
- MEASURED by me, no render, 5:21 to 5:23 AM MT, against live 24a: `pack_page`, `land_rules`, `boss_bar`,
  `resume_panel`, `main_menu`, `found_banner`, `restart_confirm`, `teach_captions`, `codex_armoury`,
  `_example_parts`, 1,095 layouts, every Text size: 0 moves, 0 stops, 0 MISS, 0 lint. One trial of `True`:
  `run.hud.land_rule_la6`, iPad, 100%, a plate 420 wide: side 14 in place of 23, height 60 both, `STUD AIR`.
- The rule in words is the lead's PROPOSAL for P2C-194 (c): the air between stud and words never costs a plate
  a line, its lead's size, its side by side, a stop, a break at a sentence's end, or a picture the plate carries.
  The last two are the screen's to keep with `tight=True` in this round.

## Round 4: notes for the build

Round 4 was the last drawing round (the lead, Dec 2, 7:16 AM MT): nothing is built and nothing is drawn again.
What follows is the lead's word of 7:16 AM MT, points 2 to 7, as the build's notes on the library. The rulings
are PROPOSALS of Project Planner and go into P2C-194. The counts are MEASURED by me, 7:18 to 7:19 AM MT, by
`r4c.py` over round 4's 3,913 layouts (`lead/farm/r4/layouts`), nothing drawn; every row is in
`ROUND4-COUNTS.tsv` beside this file. Point 1 of that mail: my twelve PROPOSALS on items 1 to 15 and my seven
on the additions A, B, C, D, E, H and I are taken as built.

### 2. G, final (Level up: a name under the tags)

Between the tags' foot and the capitals' top of a name's first line stands at least a quarter of the size the
name's rung has at Text size 100%; the air is a size of the layout and does not grow with the Text size. (The
lead's amendment of 8:10 AM MT, from his mail of 7:50 AM MT to the Level up writer, P2C-194 (i) (15) and
(20); at 7:16 AM MT the bound was a quarter of the drawn size.) The measure is the capitals' top, a place the layout knows, and not the ink (MEASURED by the lead
in `Vollkorn-wght.ttf`: a capital stands 0.679 of the size high, `h`, `k` and `l` 0.717, the apostrophe
0.714). It holds for a name of one line as for a name of two. Where a name of a hand would stand nearer, every
name of that hand steps down its ladder together (`name_l` to `name`), the block centred on the picture. Where
no rung is left, the names go down together two points at a time, to the size of the card's own words and no
further. Where even that does not hold, the hand is drawn as it falls and is a known item of the build;
UNKNOWN whether any hand reaches it. The picture, the kind's chip, the rank's words and the pips keep their
sizes, and the card does not grow. Why a quarter and not a third (the lead): the Level up writer measured the
computer's one line names at 9.5 to 10 px of ink air at size 42 and the iPad's at 7 pt at size 30, and they
read as holding; a third would step every one of them down.
For the build, in the library (PROPOSAL of mine, how the ruling lands in the code): `_choice_plan`'s drop for
a name (`lift()`, which reads `_cap_top`) keeps as its floor a quarter of the size the name's rung has at Text size
100% (`S.type_size(role)`; `S.drawn(role)` is that size grown by the Text size, STATED `dk/shapes.py` lines
392 to 395, and is not the measure), where today the floor is `S.badge_air_min`; `_choice_fit` tries `name_l`, then `name`, then sizes two points down, and only
then the padding and the pictures. STATED in `dk/shapes.py` lines 167 and 169: the two rungs are 21, 21, 30,
42 and 16, 16, 22, 42, so on the computer no rung is left and the first step is already two points.

### 3. The known items under `Left out`, ruled

- J: taken as I wrote it (a prompt's title never under its body's drawn size; two lines, then three, first).
- K: a chip row that scrolls rests with its last chip in view cut by the fade through its word; a faint rim
  alone is no sign.
- L: a bar stands whole or not at all at a resting foot.
- M: a stat that must break breaks before its figure's group where its label holds one line.
- N: the divider is a run from the kit; until the kit has one, two code lines and a pip.
- O: a legend's words stand in capitals by the legend's style, and the Remap list keeps title case; a head rule
  is alike at the three sizes and never shorter than its word; the ring keeps its 7 free; the Chest's spent
  plate is not the library's. The head rule on `save_notices` is the Saves module's order, not the library's.
- E's sentence test, and `w.notice_in` and `w.notice_w` with `tight=`, go in as notes.
- The build strip's final slot goes through one slot drawing for the HUD, the strip and the Pause's list.
- `w.result_rows` parts its rows.

### 4. The studs' air

A plate gives its studs the air only where the air costs nothing: no line more, with the drawn words or with
the key's longest; no sentence's end inside a line; no hyphened name parted; no little word left at a line's
end; no smaller picture at its lead and no picture lost. The air goes first; a line is added only where that
does not mend it. Two finds stand under it (STATED by the lead): the Boss writer's three lines on the upright
phone at 125% and 150%; and the Title writer's of 7:09 AM MT: on the upright phone at 125% the rivet pads
narrowed the Resume card's lines, `Saved time 04:30` broke in two, the card grew, and `saved`, `second_look`
and `packs_saved` lost the knight, `second_tab` and `packs_second_tab` the build strip.
For the build, in the library: stamp 24's E counts lines and the lead's size only (and `tight=` is the
screen's hand, stamp 24b). The rule asks E to lay the lines as they are drawn, with the air and without, and
to compare all six things; the Title's find says the same test belongs on a card's lines beside rivet pads,
not on notices alone (my reading, a PROPOSAL). MEASURED by me on round 4's layouts: 70 notes `STUD AIR` (14, 24, 32 at
the three sizes), each a plate that kept its old air.

### 5. The foot rule

It makes the aim of P2C-194 (b) (3) the build's rule, in place of the half of P2C-193 (aa).
(1) At rest, which is the place a window opens at and every place the game brings it to, the foot of a
scrolling window cuts no letter and no figure: it falls between two rows, in a plate's padding, or between two
lines of one row.
(2) What belongs to a line goes with it, whole or hidden: a button's word, a price with its coin and its rule
with the diamond, a tag beside a name, a control, a bar.
(3) A plate, a tile or a picture cut by the foot shows a third of its height or more, or nothing; the cut
plate and the scroll bar are the cue.
(4) The cure, in this order: the rows grow together from their kind's height by the least that brings the foot
into such a gap, a third at most (the third is a PROPOSAL of the Results writer, no picture has shown it);
else the foot rises to the gap over the line it would cut, by no more than that line's height, and the room
goes under the window; where the list ends in view, a panel that hugs loses the band.
(5) Where the game brings a list to a row, the place moves on by the least that does the same and keeps the
row in hand whole with its ring. At a top a row shows its name with the lines under it, or none of its words;
an icon, a padlock or a picture shows a third of itself or more, or nothing. At a list's end the stop takes a
tail as high as the stub it would show (this amends P2C-193 (ac)).
Why (the lead): round 4 was drawn to the half; the collator counts 237 lines cut at half or more at a first
place (`lead/mail/p193/SLIVERS-r4.md`), and writers and the lead named such cuts faults by sight.
For the library (the lead): `lst.place()` and the top's test count an icon, a padlock and a picture as they
count a plate, and the label rule never lifts a foot to leave floor bare.
For the build, in the library: `Scroll._foot_rise` today passes a line cut at half its capitals or more and
lifts the foot by the label rule over bare floor. Under the rule it first asks the rows to grow (today the
screens do that by hand, from a trial window), then rises by one line at most. MEASURED by me on round 4's
layouts (`lead/farm/r4/BANDS-R4.tsv`): 14 windows still stand bare by a line or more (`pack_page` `contents`,
sideways phone, 125%, 13 moments; `codex_bestiary` `bodies`, computer, 100%), 11 are cured by their screens.

### 6. The sentence rule and the balance rule

A text of two or three sentences (a notice, a refusal, a warning, a helper, a prompt's body, a lesson, a
land's rule, a banner, a card's words) starts each sentence on a new line, unless the whole text holds one
line. A long sentence breaks inside by the line rule. The plate or the panel takes the lines. A plate with a
ruled count of lines (a lesson, a land's rule, the found banner) takes up to one line more: three at 100%,
four at 125% and at 150%. Where the room cannot hold them, the breaker's lines stand. No word is cut. Lore runs
as prose whatever its count of sentences.
The lead's amendments of 7:41 and 7:50 AM MT (STATED in his mail of 8:10 AM MT; P2C-194 (e) (32) and (33)):
a text of three words keeps the pairing of (e) (10), and the balance rule begins at four words. A task's
count after the separator dot is its own sentence, on a new line without its dot; where the room cannot hold
that, the breaker's lines stand. A break does not part a name of two words where another break holds the
width: a rule of the breaker, with no edit in the text list (the lead's mail of 8:05 AM MT to the text tools
builder).
Why, STATED by the lead from the pages (I did not read them): the
[BBC's Subtitle Guidelines](https://www.bbc.co.uk/accessibility/forproducts/guides/subtitles), the
[Netflix Timed Text Style Guide](https://partnerhelp.netflixstudios.com/hc/en-us/articles/215758617-Timed-Text-Style-Guide-General-Requirements/)
and [Apple's Human Interface Guidelines on type](https://developer.apple.com/design/human-interface-guidelines/typography.md);
his quotes are in his mail of 7:16 AM MT. UNKNOWN what Vampire Survivors and Survivor.io do at a larger text
size.
The balance rule: a text of two lines breaks so that no line is one word alone where a more even break holds
the width.
The text tools builder writes both into `NO-BREAK.md`; the library's notice, prompt and plate widgets take the
lines the text tools give. For the build, in the library: `_notice_plan`, `chrome.prompt` and the plates ask
the breaker for the lines and size the plate by them; a plate with a ruled count of lines allows one more.

### 7. New from the writers' reads

(a) The header. No word and no picture is drawn smaller at a larger Text size than at 100%; where a head and
what stands beside it do not hold one line, what stands beside it takes a line of its own. Seen by the lead
on the World map on the upright phone (`WORLD MAP` smaller at 150% than at 100% beside the larger wallet);
the Upgrades writer holds 28, 24 and 20 pt.
The count (heads: words of style `title` or `heading`, or named head or title, the same thing in the same
moment and shape compared at the three sizes): 16 kinds of head in 12 pairs of screen and shape are drawn
smaller at 125% or 150% than at 100%.
`screen title`, upright phone: `world_map` 24, 24, 20 (7 moments); `upgrades` 28, 24, 20 (5), 24, 24, 20 (2)
and 28, 28, 24 (2); `refund_confirm` 28, 24, 20 (2); `buy_confirm` 28, 24, 20 and 24, 24, 20 (1 each).
`screen title`, iPad: `land_view` 52, 52, 44.5 (10 moments).
`lettering word` (the name `DUSK KNIGHT`), iPad, 66.5, 65, 59.5: `main_menu` (8), `resume_panel` (3),
`abandon_confirm` (2), `save_notices` (1).
`title banner word`, iPad, 38.5, 33, 33: `level_up` (2), `banish_confirm` (2).
`buy prompt head word`, sideways phone: `buy_confirm` 32, 24, 24 and 32, 32, 24 (1 moment each).
No head shrinks on the computer. Pictures (the seal beside a head) are not in this count.

(b) `w.stat_plate`: its words stand against the side gold lines at 150% (the Pause writer's line, on the
computer and the iPad). The rule: the words keep the plate's padding from the gold lines at every size.
The count (614 stat plates; the side field is the kit's `clear_from` of `plate.stat`, 24 and 22 px of 229, as
a share of the plate's height, which is how the library reads it; the words' widths by `dk.measure`): 18
plates have words on or past the side field, all the Pause's `run so far` plate at 150%, on the computer (9.7
past, the plate 298.5 high) and the iPad (2.1 past, 191.5 high): `pause` 8, and the Pause under `leave_prompt`
4, `controller_lost` 2, `end_run_confirm` 2, `restart_confirm` 2. 38 more keep less than `S.pad_s`: the same
plate on the computer at 125% (9.2 of 11), the sideways phone at 150% and the upright phone at 125% (6.2 of
8), and `codex_bestiary` on the iPad at 150% (9 plates, 1.2 of 8). `defeat` and `victory` keep 9.8 or more at
every size. Cause, STATED in `w.stat_plate`: the words are inset by `S.pad_s` and half of it, a fixed measure,
while the plate's ends grow with its height.

(c) `dk/el.py`, `icon_w`: a parts row without `size` is counted as a square (`icon.reroll.light` 40 counted,
42.5 drawn). The rule: the counted width is the drawn width.
The count: seven icon rows have no `size` of their own (they are `copy_of` another row); two of them are wider
than high and so are counted too narrow: `icon.reroll.light` (69 by 65) and `icon.tick.dark` (73 by 66). The
other five are square or higher than wide and are counted as a square, as a row with a `size` is. The buttons:
`chest` `Redraw (1)` and `Redraw (0)` (1.6 to 3.1 too narrow; 48 buttons; the farm's four commands that ended
exit 1 on `chest`, iPad, name the same two buttons, STATED by the lead at 6:29 AM MT; whether this is their
whole cause is UNKNOWN); `level_up` and `banish_confirm` `tool reroll` (1.6 to 2.3; 48 and 24 buttons);
`codex_achievements` `Unscathed count` with the tick (2.2 to 4.9; 5 buttons, iPad and computer).
The cure is one line: `icon_w` follows `copy_of` to the row that has the size.

(d) Tabs: the second row takes the NEW tag's room with no NEW tab in it (the Store on the upright phone). The
rule: a row keeps that room only where a tab of it carries the tag.

(e) `prompt()`: the title is drawn smaller than its body, and the head rule's diamond stands inside the
title's box. The rule: a prompt's title is never smaller than its body, and the rule with its diamond stands
under the title's box.

(f) A prompt's buttons keep the focus ring's reach and a gap from the panel's rim and from each other (the
Saves; P2C-194 (y)).

(g) A window in a framed panel ends at the panel's inner rule or above it (the Bestiary).

(h) A line under a head never stands larger than the head: it grows to four fifths of the head's size and no
further (the Bestiary's land line; the Codex writer's four fifths, taken).

(i) The gold card's specks along its top edge and the full bar's dark dash: the kit's piece or the
stretching, UNKNOWN to the lead. What the parts tell me:
The specks are the kit's piece. MEASURED by me on `card.frame.gold` (`redraw/card.frame.gold.frame.png`, 1191
by 531 px, slice 39, 38, 39, 37): the first row of pixels along the top run is clear but for 78 separate
runs of ink; the rows under it are whole. A nine slice then draws them along the card's top edge at every
width. The cure is the kit's: that row cleared, or the piece cut one row lower.
The bar's dark dash: STATED in `parts/parts.json`, the fills (`bar.fill.gold`, `.red`, `.cyan`, `.steel`) are
ramps made by code, with no picture to stretch, so the dash is not in a fill. Whether it is the track's piece
or the tool's cut of the fill in the track's well I cannot tell from the parts: UNKNOWN.

(j) `w.slot`, the rank marks (the HUD writer, 7:04 AM MT; seen by the lead on `hud_wave`). The rule, in the
HUD writer's words, taken: the five marks stand side by side and no mark's ink covers another's; two marks'
boxes may lap only by the clear margin of the mark's picture; where five marks of the ruled side do not fit
so in the slot's inner width, the side comes down by whole points and the row keeps one pitch on whole
points; the row stands inside the slot's rim with air at the left, the right and the foot, centred in the
slot's inner width (his PROPOSAL: 1 pt of air on the phones and the iPad, 2 px on the computer).
The count: 23 modules draw `w.slot` with rank marks (the HUD and every screen that shows it under a panel,
`level_up`, `banish_confirm`, `chest`, `evolution`, `fusion`, `evolve_fuse_choice`, `title`, `main_menu`,
`resume_panel`, `abandon_confirm`, `settings`, `save_notices` and others: the last column of the file). The
marks lap at every slot size the library draws, at every Text size (the slot does not grow with the text):
slot 24 (upright phone): mark 6, pitch 4, boxes lap 2; row 1 from the left, 1 from the right, 1 from the foot.
slot 28 (`slot.hud`, sideways phone): mark 7, pitch 4, lap 3; 2, 3, 1.
slot 36 (sideways phone): mark 9, pitch 6, lap 3; 1, 2, 1.
slot 44 (`slot.hud` iPad; upright phone large): mark 11, pitch 7, lap 4; 2, 3, 1.
slot 50 (iPad): mark 13, pitch 8, lap 5; 2, 3, 1.
slot 59.5 (iPad large): mark 15, pitch 10, lap 5; 2, 2.5, 1.5.
slot 72 (computer): mark 18, pitch 13, lap 5; 1, 1, 1.
slot 113.5 (computer large): mark 28, pitch 20, lap 8; 2, 3.5, 1.5.
On the painted form's well (`well.art`, `abandon_confirm` and `resume_panel`): wells 48, 58, 72, 108 with
marks 12, 15, 18, 27, lap 4, 5, 5, 8, and the row hangs 1, 1.5, 2, 3.5 under the well's foot.
The mark's picture has no clear margin: MEASURED by me on `pips.diamond.filled` and `.empty` (60 by 63 px),
the ink reaches the middle of all four edges. So every lap of the boxes over the 1/21 of the side that the
picture's width leaves is a lap of ink (1.7 to 6.7 in the file's column), and by the rule the pitch is the
mark's side or more: five marks side by side take five sides, so a slot of 28 holds marks of 5 at most with
1 pt of air, and a slot of 24 marks of 4 (reckoned by me on the slot's whole side, the rim not taken off).
The row is not centred where the left and the right differ (by 0.5 to 1.5 in six of the eight slot sizes).

(k) A turnable preview: where a legend drops the turns' names, the `LT` and `RT` caps stand at the plinth
(the Packs writer's line, general).
