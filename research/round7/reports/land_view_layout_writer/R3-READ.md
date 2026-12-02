# Land view, round 3 read

Land view layout writer, 2:16 AM MT, Wed Dec 2 (clock read). Module `research/round7/compose/screens/land_view.py`, md5 63be5e5edd0e2a13454f5763893b29da, on release 5 and stamp 23B.

## What was read

- MEASURED by me, 1:56 AM MT: the farm's layouts in `research/round7/lead/farm/r3/layouts/t100/`, `t125/`, `t150/` (`land_view`) are file for file the ones of my count of 12:57 AM MT: 47, 48, 47, none differs.
- MEASURED by me, 1:57 AM MT, from the measures files and `research/round7/lead/farm/r3/logs_C`: 142 pictures, 142 PASS, 0 MISS, lint PASS in the 12 logs.
- Opened by me, between 1:58 and 2:15 AM MT, all 142 pictures of `research/round7/compose/out/land_view/`: each whole (reduced), each panel at 1.15 to 1.45 px per pt (0.65 on the computer), and the window's foot of each of the 99 layouts that scroll at 2 px per pt. The sheets were under `/tmp` and are deleted.
- Not seen in any picture: the end stop's top, but for `panel_scrolled_upright_phone_t125.webp`. Every other picture stands at the list's first place.

## Faults by sight, mine

1. A dark sliver at the window's top. `panel_scrolled_upright_phone_t125.webp`, under the head's rule, over `Brigand Quarrelmaster`: a broken dark line about 1.5 pt high, the lower layer of BOSSES. It is the end stop's top in a head's lower layer, as counted at 12:58 AM MT (19 layouts by the library's reading). Cure: the end stop's top from `w.ink_lines`.
2. A cut coin stack beside its figure. `lord_level_no_bar_ipad.webp`, window's foot: the coins of FIRST CLEAR REWARD show 33.5 of 47.5 pt and `+400` loses 6 pt of its lower layer. Cure: the foot from `w.ink_lines`, and the reward's row (coins, rule, figure) whole or not at all.
3. A clock on START's glow with its lower layer across the foot (2 pt): `focus_seal`, `level_after_abandon`, `level_open`, `lord_level_best_bar`, `lord_level_no_bar`, `route_fog` `_sideways_phone_t150.webp`; 6.5 pt on `featured_event_others_ipad_t150.webp`. Same cure.
4. The found weapon's badge far from its words. Where the words stand centred on two lines the badge stays at the row's left edge. MEASURED from the layouts, 2:15 AM MT: 17 of 30 found rows with the badge more than `S.pad_s` and 3 pt from the widest line; the worst are `found_mark_revealed_ipad_t125.webp` (64 pt), `found_mark_revealed_ipad_t150.webp` (50 pt), `found_mark_revealed_sideways_phone_t125.webp` (48 pt), `found_mark_revealed_sideways_phone_t150.webp` (38 pt), `level_locked_computer.webp` (68 px). Cure: the badge stands directly before the widest line as drawn.
5. A hole between FEATURED EVENT and its own words. The line `Land rule: Briar Snags` stands centred in a room for the longest land rule. MEASURED, 2:15 AM MT: 8 layouts (`featured_event_others` on the sideways phone at the three sizes, the iPad at 125%, the computer at 125% and 150%, the upright phone at 150%; `featured_event_others_found_upright_phone_t150.webp`). Cure without a ruling: the words stand at the top of their room, under their head. The spare line then lies over the block's rule.
6. A boss name of two lines starts nearer the row above than a name of one line (a one line name is centred in a row as high as its clock's line; a two line name starts at the row's top). MEASURED: 162 such names in the 142 layouts. Plain in `level_open_computer_t125.webp` (`Brigand Quarrelmaster`, then `Giant / Battering Rammer`). Cure: every name starts at the same height in its row.

## Seen, by a ruling or a stop that stands

- The bare bands, sideways phone at 125% (S1): `featured_event_others_sideways_phone_t125.webp` (17 pt under a lone diamond; with fault 5 it is the poorest picture of the set) and `lord_level_best_bar_sideways_phone_t125.webp` (13 pt under `Dread / Wolfmother / Thane`).
- `lord_level_best_bar_upright_phone.webp`: the best lord bar shows its upper 6.5 pt of 16 on START's glow. Over a third, so by P2C-147 (j); it reads as a thin bar pressed on the button.
- `focus_seal_start_upright_phone_t125.webp`: START's focus ring touches the feet of `LENGTH 10:00` (the stop that stands, your mail of 9:12 PM MT, Dec 1).
- Whole, with no air over START: `found_mark_revealed_sideways_phone.webp` (`Powder-Badger`), `found_mark_revealed_ipad_t125.webp` (`Gargoyle`), `featured_event_others_ambush_upright_phone_t125.webp`, `featured_event_others_gold_runner_upright_phone_t125.webp`.
- `level_after_abandon_ipad.webp`: whole, nothing scrolls, nothing cut; snug (the reward close over START, the head's rule close over FEATURED EVENT). `level_cleared_upright_phone_t150.webp` the same.
- Upright phone at 150% with Level 4 chosen (`level_open`, `focus_seal`, `route_fog`, `lord_level_*`, `level_after_abandon` `_upright_phone_t150.webp`): the window is 173.5 pt and shows the two heads and one boss; 227 pt and more to scroll.
- `level_cleared_computer.webp` and `featured_event_others_computer.webp`: the panel keeps its height, the gaps are at their most, and about 260 px (100 px) stand empty between `LENGTH 10:00` and START.
- The iPad's 26.5 pt bands of stamp 23 are gone in all six pictures at 150%.

## Not mine

- Line breaks (the text tools). A boss name of three words, set left, keeps its last two words together (`pair_last_word` is `all` in `research/round7/compose/rules.json`, P2C-143 (s)), so its first word stands alone on the first line: `Dread / Wolfmother Thane`, `Giant / Battering Rammer`, `The / Horned Warden`, `Dread / Hollow Sentinel`. MEASURED by me from round 3's layouts with the text tools' own breaker, 2:28 AM MT: without the pairing they break `Dread Wolfmother / Thane`, `Giant Battering / Rammer`, `The Horned / Warden`, `Dread Hollow / Sentinel`. Where the pair does not fit one line the same name breaks the other way, so one name reads two ways across the sizes (`level_open_ipad.webp` against `level_open_ipad_t125.webp`). Also `Dread / Wolfmother / Thane` on three lines (`lord_level_best_bar_sideways_phone_t125.webp`) and `A weapon can be / found on / this level` (`level_locked_ipad_t150.webp`). Sent to the text tools builder in one line.

## For the lead's word

- (a) The featured event's line and the found weapon's line as high as their own words (the mark of P2C-71, as P2C-72 (a) gave the boss rows). Recommendation: yes. The rows scroll, so a longer value can not run out of its box; the holes of faults 4 and 5 go, and in my reading the 17 pt band of `featured_event_others` on the sideways phone goes with them (not counted yet).
- (b) The best lord bar at a window's foot: a third (P2C-147 (j)) or whole or not at all with its line `Best lord fight`. Recommendation: whole or not at all, counted first for what it does to the bands.

## Cures written and counted

Module md5 393b7c00d956507a1ea3c139ba45e0bd, on release 5 and stamp 23B with the text tools as frozen. MEASURED by me, no render; the count ended 2:27:37 AM MT, Dec 2.

- Counts: 47, 48, 47 layouts at 100%, 125%, 150%; make exit 0; lint PASS; `--longest` 0 misses; `FOOT ROSE` 0; `TOP IN LETTERS` 0; the knight's seat 0 MISS. Layouts that scroll: 19, 36, 44, as in round 3.
- Faults 1 to 3: a line's top and foot are the library's reading (`w.ink_lines`), the higher top and the lower foot of its two answers (a row on a whole unit of the page and on a half). The reward's coins, rule and figure are one line. By the library's reading at each layout's real place on the page, at both stops: 0 of 99 with a thing across the foot, 0 with letters across the top. Round 3 by the same test: 8 and 20.
- Fault 4: the badge stands before the widest line as the tool breaks the words. 0 of 30 rows with the badge more than `S.pad_s` and 3 pt from it (round 3: 17).
- Fault 5: the event's words stand at the top of their room. The spare line stays under them in the 8 layouts (it goes with (a)).
- Fault 6: every name stands at its row's top, of one line or more. Counted both ways first: with every name in the middle of its box the bare bands sum to 189 pt in nine layouts (five on the iPad at 150%, 31.5 to 32.5 pt each); with every name at the top, to 4 pt in two.
- Bare bands now: `lord_level_no_bar_ipad` at 100%, 3.5 pt; `found_mark_revealed_sideways_phone` at 150%, 0.5 pt. The two of round 3 on the sideways phone at 125% (17 and 13 pt) are gone.
- Tails at the list's end now: 4 pt (`featured_event_others_sideways_phone`, 125%), 4 pt (`found_mark_revealed_sideways_phone`, 150%), 8 px (`level_after_abandon_computer`, 150%), 12 px (`lord_level_no_bar_computer`, 150%). Round 3: ten tails, 104.5 in sum.
- Upright phone at 150% with Level 4 chosen: the panel stands at its full height again and the window is 210.5 pt (round 3: 173.5).
- (a) counted with the switch on: bands 3.5 pt in one layout, tails 4.5 pt, 8 px, 12 px, no text on fewer lines than its room (now 19), `--longest` 0 misses, 18, 36, 44 scroll. (b) counted with the switch on: bands and tails as with it off; one layout moves (`lord_level_best_bar_upright_phone` at 100%). Both switches are off in the module until the lead's word.

Four single looks through the slot, from the cured layouts, written under `/tmp` and deleted when read (round 3's pictures are not touched), each PASS by the tool, 2:24 to 2:27 AM MT:

- `found_mark_revealed_ipad` at 125%: the badge stands directly before `Found here: / Pyre Nova`; `Powder-Badger` and `Battlement / Gargoyle` start level.
- `featured_event_others_sideways_phone` at 125%: no band; the first boss stands whole over START. About 30 pt of bare ground stay between `Land rule: Briar Snags` and the rule under it (the spare line and a grown gap).
- `lord_level_no_bar_ipad` at 100%: the reward does not show at the first place; the window ends under the rule below `LENGTH 15:00`, about 30 pt of bare ground from its diamond to START.
- `panel_scrolled_upright_phone` at 125%: the ground under the head's rule is clean at the list's end.

## The lead's rulings of 2:57 AM MT, Dec 2, built

The rulings are PROPOSALS of Project Planner and go into P2C-194. Module md5 2df0ae53056ba570a4a1b3cfb72b784e, on release 5 and stamp 23B. MEASURED by me, no render and no look (the lead's mail: no renders and no single looks until the farm has drawn); the count ended 3:02:15 AM MT, Dec 2.

- (a) yes: the featured event's line and the found weapon's line take the lines of their own words. The entry with the longest value holds by my count: with the switch off (each room at the lines of its longest value) `--longest` is 0 misses at the three sizes, 0 against P2C-186 (b) or P2C-147 (j), `FOOT ROSE` 0 (ended 3:01:42 AM MT).
- (b) yes: the best lord bar at a foot is whole or not there, and its line `Best lord fight` goes with it.
- The gaps: where the rows ask more than both edges may give, the rule rows between the blocks give the rest, each the same part, in half points. `lord_level_no_bar_ipad` at 100%: the reward stands whole and nothing scrolls; each of the three rule rows is 15.5 pt of its 18, the window is 360 pt and the rows are 360 pt.
- PROPOSAL of the writer, sent to the lead at 3:02 AM MT: the same rule on every shape and Text size, with a rule row keeping its diamond and half of its air (4 pt given at the most on the phones and the iPad, which is over the ruling's `S.pad_s`). It also stops the scroll in six more layouts: at 100% `featured_event_others_found_upright_phone`, `featured_event_others_stampede_upright_phone` and `found_mark_revealed_upright_phone` (rule rows 14.5 pt of 16), `found_mark_revealed_ipad` (14 of 18); at 125% `featured_event_others_upright_phone` and `featured_event_others_new_foes_upright_phone` (12.5 of 16). Counted first with a rule row squeezed to its diamond alone: that also caught `level_locked_upright_phone` at 100% with rows of 8 pt, a diamond with no air, so the floor was raised.
- Counts: 47, 48, 47 layouts; make exit 0; lint PASS; `--longest` 0 misses; `FOOT ROSE` 0; `TOP IN LETTERS` 0; the knight's seat 0 MISS. Layouts that scroll: 13, 34, 44. By `w.ink_lines` at both stops: 0 of 91 cut. No text on fewer lines than its room. Bare bands: 0 at every size. Tails, at 150% only: 4.5 pt (`found_mark_revealed_sideways_phone`), 8 px (`level_after_abandon_computer`), 12 px (`lord_level_no_bar_computer`).
- A brought place: the module calls neither `place()` nor `bring()`. My stricter rule is at rest (S1).
- Wrong act of mine: the first form of the gap branch also moved layouts whose rows fit. My count on a copy caught it before the module was installed.

## Counted on what round 4 loaded

Module md5 2df0ae53056ba570a4a1b3cfb72b784e, not changed, on release 6 (`compose.py` 81d9ebdc95243f123d00176288e94449), stamp 24 (`dk/widgets.py` 7af3e65ecf999b474d2fa258ce032ff0) and the text tools' round 4 pair (`dk/measure.py` 934a860806393c29b8ac3b006636653d, `dk/strings.py` dc9c1034570dea68cb40622561c07cd8). MEASURED by me, no render; the count ended 5:01:15 AM MT, Dec 2. The lead took the rule rows on every shape and let the three tails at 150% stand (mail of 3:06 AM MT, a PROPOSAL of Project Planner).

- Counts: 47, 48, 47 layouts; make exit 0; lint PASS; `--longest` 0 misses; the knight's seat 0 MISS. No note `FOOT ROSE`, `LABEL ROSE`, `LABEL AT FOOT`, `STUD AIR` or `TOP IN LETTERS`. Layouts that scroll: 13, 34, 44. By `w.ink_lines` at both stops: 0 of 91 cut. Bare bands: 0.
- The new tools read some ink wider: the windows of my 3:02 AM count, read by the new library, would cut 12 feet and 13 tops. The module's rule laid them anew: 6, 13 and 14 layouts moved at the three sizes.
- Tails at the list's end now: at 125% 0.5 pt (`lord_level_best_bar_ipad`); at 150% 25 pt (`featured_event_others_ambush_upright_phone`), 17 pt (`featured_event_others_stampede_upright_phone`), 4.5 pt (`found_mark_revealed_sideways_phone`), 9 px (`level_after_abandon_computer`), 12 px (`lord_level_no_bar_computer`). The 25 pt tail is the least the rule finds: the window is 200.5 pt, a boss's name on two lines is one thing 51 pt high, and the gap under the window's foot already stands at twice its least.
- The library moved no layout against my foot: the module stops on any `rise` of its window, and none stopped. The module calls no `place()` and no `bring()`.
- `ready for round 4` sent at 5:04 AM MT.
