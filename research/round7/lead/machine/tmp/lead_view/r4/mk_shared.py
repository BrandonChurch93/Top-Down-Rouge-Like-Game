#!/usr/bin/env python3
"""mk_shared.py : writes lead/farm/r4/KNOWN-SHARED.md from the fields below and checks the form."""
import os, sys
G = 'research/round7/compose/gallery/'; K = 'research/round7/compose/known/'
T = 'research/round7/reports/text_tools_builder/'
L = 'research/round7/reports/layout_library_builder/'
parts = []
words = []
words.append((K + 'codex_armoury/later_reveal_sideways_phone_t125.webp',
 'the notice at the foot of the detail panel, right half; 1 more layout, the upright phone at 125%, where the notice lies below the panel\'s window',
 'the second sentence does not start a line: `Revealed. Buy it in the Store` over `or Loadout.`',
 'the plate gives up the air between its studs and its words, since here the air costs a break at a sentence\'s end (the air goes first); the words then read `Revealed.` over `Buy it in the Store or Loadout.` on the same two lines (MEASURED by the text tools builder by count: 267 pt of room with the air, 287 without; no picture has shown the lines)',
 'P2C-194 (c) (43) and (e) (24), (28)'))
words.append((K + 'pack_page/s10_refunded_ipad_t150.webp',
 'the notice over the price button, left column; 1 picture',
 'the words stand on three lines, `Sample Pack A is no` over `longer owned` over `and was removed.`, and with the key\'s longest pack name (`Sample pack of 25 letters`) they need four lines where the plate allows three (a warn of the lint, a MISS when it is asked for the longest values; the picture shows the short name)',
 'the plate gives up the air between its studs and its words, since here the air costs a line (the air goes first): without the air the room is 379.5 pt, as on round 3, and holds `Sample Pack A is no longer` over `owned and was removed.` on two lines and the longest name on three (MEASURED by the text tools builder by count; with the air the room is 349.5 pt; no picture has shown the lines)',
 'P2C-194 (c) (43) and (e) (24)'))
words.append((K + 'evolve_fuse_choice/choice_one_evolution_sideways_phone_t125.webp',
 'the helper under `Not now` on the Evolve choice (`run.chest.not_now_helper`), and every text of two or three sentences on the screens: 407 texts in 355 layouts of 24 modules (134 at 100%, 126 at 125%, 147 at 150%); in view whole 288, in part 3, not in view 24, with the key\'s longest words only 92 (MEASURED by the text tools builder on round 4\'s layouts, `' + T + 'SENTENCES-r4.tsv`, the kind `sentence`)',
 'a sentence does not start a line: here `Take ranks` over `instead. The` over `change stays ready` over `for a later chest.`',
 'the sentence rule: a text of two or three sentences starts each sentence on a new line, unless the whole text holds one line; the build lays the lines of the table\'s column `lines by the rule` (here, table line 127, `Take` over `ranks instead.` over `The change` over `stays ready` over `for a later chest.`); the plate or the panel takes the lines: 280 texts stay inside their element\'s lines, 126 take one line more, 1 takes two more; where the room cannot hold them the breaker\'s lines stand; a writer\'s own line beside the table stays',
 'P2C-194 (e) (28), amended by (32) and (33); (e) (31), (38)'))
words.append((K + 'settings/controls_touch_only_ipad_t125.webp',
 'the name of the row `Touch stick sensitivity` in the Controls list, and every name of two words that stands first in a text: 119 texts in 81 layouts of 8 modules (21 at 100%, 39 at 125%, 59 at 150%; `chest` 56, `land_view` 29, `settings` 14, `pause` 6, `level_up` 6, `victory` 3, `teach_captions` 3, `kit_swatch` 2); in view whole 38, in part 6, not in view 33, with the key\'s longest words only 42 (MEASURED by the text tools builder, the same table, the kind `name first`)',
 'a name of two words is parted and its first word stands alone on a line: here `Touch` over `stick sensitivity`',
 'a break does not part a name of two words where another break holds the width: the text list binds the name\'s two words with the joiner and the break falls after the name (here, table line 462, `Touch stick` over `sensitivity`; a stat\'s name before its figure the same way, `Attack speed` over `+100%`); the build lays the lines of the column `lines by the rule`; no text takes a line more',
 'P2C-194 (e) (33), (35), (37), (39)'))
words.append((K + 'main_menu/saved_unreadable_sideways_phone_t125.webp',
 'the reason line of the Resume card (`menu.resume.incompatible`), and every text with an icon beside it: 140 texts in 140 layouts of 11 modules, 6 keys (16 at 100%, 61 at 125%, 63 at 150%; `level_up` 62, `main_menu` 22, `resume_panel` 16, `title` 9, `banish_confirm` 8, `save_notices` 8, `teach_captions` 6, `settings` 4, `victory` 3, `land_view` 1, `leave_prompt` 1); in view whole 137, not in view 3 (MEASURED by the text tools builder, the same table, the kind `icon beside`)',
 'a text with an icon beside it is drawn in the browser\'s own lines and not in the breaker\'s: here `This run is from an` over `older version of the` over `game and cannot be` over `resumed.`, a word alone on the last line, where the breaker lays `game and cannot` over `be resumed.` (table line 616). In how many of the 140 the drawn lines differ from the breaker\'s is UNKNOWN: it was not counted',
 'one breaker lays every text, with an icon beside it or without. The fault is the compose tool\'s and no screen\'s: `text_html` in `research/round7/compose/compose.py` is given no room for such a text (`room_w=None if icon else w - pl - pr`, line 1392 of release 6a, md5 81d9ebdc95243f123d00176288e94449; MEASURED by Project Planner, Dec 2, 9:19 AM MT). The build lays these texts by the breaker\'s rules, as the table\'s column `lines by the rule` gives them; no text takes a line more',
 'P2C-194 (d) (20) and (e) (38)'))
words.append((G + 'codex_achievements/list_save_a_upright_phone.webp',
 'the task\'s words of the row `Beat each of the 8 lords without a revive.` in the list of tasks, and 21 more texts: 22 in all (8 at 100%, 1 at 125%, 13 at 150%; `codex_achievements` 16, `pack_page` 6); in view whole 3, all on the Codex\'s achievements on the upright phone at 100% (this picture, `list_save_b_upright_phone.webp` and `list_scrolled_upright_phone.webp`); not in view 13, with the key\'s longest words only 6 (MEASURED by the text tools builder, `' + T + 'FIGURES-r4.tsv`, the lines that say `no line more`)',
 'a line ends on a figure that counts the word after it: here `Beat each of the 8` over `lords without` over `a revive.`',
 'the figure test of the breaker (step 5 of part 0.6 of `' + T + 'NO-BREAK.md`): a figure before the word it counts is not left at a line\'s end where a way that the breaker\'s order allows is without it; here `Beat each` over `of the 8 lords` over `without a revive.`; the build lays the lines of the column `lines by the rule` for the 22; no text takes a line more; the 60 other texts of the table stand as drawn (36 where no way holds at the same count of lines, 24 by the breaker\'s order)',
 'P2C-194 (e) (34), (41)'))
parts.append(('The words', words))
lib = []
lib.append((K + 'world_map/focus_land_upright_phone_t150.webp',
 'the head `WORLD MAP` beside the wallet, and every head that is drawn smaller at 125% or 150% than at 100%: 16 kinds of head in 12 pairs of screen and shape (MEASURED by the library builder, `' + L + 'STAMP-24.md` section 7 (a), in pt at 100%, 125%, 150%). The screen\'s title on the upright phone: `world_map` 24, 24, 20 (7 moments); `upgrades` 28, 24, 20 (5), 24, 24, 20 (2) and 28, 28, 24 (2); `refund_confirm` 28, 24, 20 (2); `buy_confirm` 28, 24, 20 and 24, 24, 20 (1 each). The screen\'s title on the iPad: `land_view` 52, 52, 44.5 (10 moments). The name `DUSK KNIGHT` on the iPad, 66.5, 65, 59.5: `main_menu` (8), `resume_panel` (3), `abandon_confirm` (2), `save_notices` (1). The title banner\'s word on the iPad, 38.5, 33, 33: `level_up` (2), `banish_confirm` (2). The buy prompt\'s head word on the sideways phone: `buy_confirm` 32, 24, 24 and 32, 32, 24 (1 moment each). None on the computer',
 'a head is drawn smaller at a larger Text size than at 100%, so the player who asks for larger words gets a smaller head: here `WORLD MAP` at 20 pt at 150% where it is 24 pt at 100%',
 'no word and no picture is drawn smaller at a larger Text size than at 100%; where a head and what stands beside it do not hold one line, what stands beside it takes a line of its own. For the name `DUSK KNIGHT`: it moves left by the least that gives the air; where the row cannot give it, the word takes a row of its own under the wallet\'s row and Main gives way by its own steps; the word is never drawn smaller than at 100% and never nearer; the wallet and the gear do not move. The Upgrades\' own line holds its screen beside this one',
 'P2C-194 (b) (19), (c) (45) its 7a, (p) (17)'))
lib.append((K + 'pause/pause_build_computer_t125.webp',
 'the numbers plate (`Time`, `Gold so far`, `Hits taken`, `Kills`) at the head of the Pause\'s left column, and every stat plate whose words keep less than the small pad `S.pad_s` from the plate\'s side gold lines: 38 plates (MEASURED by the library builder, `' + L + 'STAMP-24.md` section 7 (b), on 614 stat plates): this plate on the computer at 125% (9.2 of 11), on the sideways phone at 150% and on the upright phone at 125% (6.2 of 8), and `codex_bestiary` on the iPad at 150% (9 plates, 1.2 of 8). The 18 plates whose words stand on or past the side field at 150% are the Pause\'s own line',
 'the words stand close to the plate\'s side gold lines and the plate reads as too small for its words: here `Gold so far` keeps 9.2 pt where the pad is 11',
 'the words keep the plate\'s padding from the gold lines at every size. The cause, STATED in `w.stat_plate`: the words are inset by `S.pad_s` and half of it, a fixed measure, while the plate\'s ends grow with its height; the build insets the words by the plate\'s side field at its drawn height and by `S.pad_s` beyond it, so that they keep `S.pad_s` from the gold lines at every size',
 'P2C-194 (c) (45) its 7b; P2C-188 (c) (1) and P2C-192 (b)'))
lib.append((G + 'level_up/hand_standard_sideways_phone.webp',
 'the five rank marks along the foot of a slot, in the strip and in the HUD\'s rows; 23 modules draw `w.slot` with rank marks, the HUD and every screen that shows it under a panel (MEASURED by the library builder, `' + L + 'STAMP-24.md` section 7 (j)). The marks lap at every slot size the library draws, at every Text size: slot 24 pt (upright phone) mark 6, pitch 4, the boxes lap 2; slot 28 (`slot.hud`, sideways phone) mark 7, pitch 4, lap 3; slot 36 mark 9, pitch 6, lap 3; slot 44 mark 11, pitch 7, lap 4; slot 50 (iPad) mark 13, pitch 8, lap 5; slot 59.5 mark 15, pitch 10, lap 5. The HUD\'s own lines hold the HUD beside this one',
 'the rank marks lie on one another: each mark covers part of the next, so five marks read as a ragged band and not as five',
 'the HUD writer\'s rule, taken: the five marks stand side by side and no mark\'s ink covers another\'s; two marks\' boxes may lap only by the clear margin of the mark\'s picture; where five marks of the ruled side do not fit so in the slot\'s inner width, the side comes down by whole points and the row keeps one pitch on whole points; the row stands inside the slot\'s rim with air at the left, the right and the foot, centred in the slot\'s inner width. One slot drawing serves the HUD, the strip and the Pause\'s Build rows',
 'P2C-194 (c) (45) its 7j'))
parts.append(('The library', lib))
foot = []
foot.append((G + 'outfitter/owned_equip_ipad.webp',
 'the foot of the looks\' window, the tile `Old Legion`, lower middle; and every line of words that a scrolling window\'s foot cuts at rest. Counted by the collator on round 4\'s layouts (MEASURED, `research/round7/lead/mail/p193/SLIVERS-r4.md` and `research/round7/reports/look_diff_collator/slivers_r4.tsv`): of 422 lines crossed by a window\'s foot at the first place of their list, 237 show half or more of their capitals and stand cut (53 at 100%, 95 at 125%, 89 at 150%), 9 show less than half (the Packs\' 6 and the Settings\' 1 stand in those screens\' lines; the Pause\'s 2 are no item), 176 show nothing',
 'the window\'s foot at rest cuts a line of words through its letters: here 8.2 of the 12.2 pt of the capitals of `Old Legion` show. Round 4 was drawn by the half rule of P2C-193 (aa), which lets a line stand that shows half or more',
 'the foot rule: at rest, which is the place a window opens at and every place the game brings it to, the foot of a scrolling window cuts no letter and no figure; it falls between two rows, in a plate\'s padding or between two lines of one row; what belongs to a line goes with it, whole or hidden; a plate, a tile or a picture cut by the foot shows a third of its height or more, or nothing; the rows grow together from their kind\'s height by the least that brings the foot into such a gap. The collator\'s table of the 237 lines is the build\'s list',
 'P2C-194 (b) (17), (ac) (5); it replaces the half of P2C-193 (aa)'))
foot.append((G + 'world_map/scrolled_upright_phone.webp',
 'the map\'s window on the World map, at 32 places of rest that no picture draws; this picture shows the map at a place the game brings it to on the upright phone at 100% and shows no fault',
 'no picture shows these places. Counted by the World map writer without drawing (MEASURED by him, Dec 2, 7:19 to 7:22 AM MT: a script built 336 places at rest and 42 ends), 32 places at rest break the foot rule: a count cut by the foot with a controller in hand (12 places), the knight\'s marker showing under a third at the foot (8), a flag showing under a third (12)',
 'the foot rule holds at every place of rest, whether a picture shows it or not. The build cures the 32 places from the list under `Counted under the foot rule` in the section `Moments and counts` of `research/round7/compose/look/world_map/RULES.md`, each with the writer\'s cure in words, a PROPOSAL that no picture has shown; and it tests every place of rest of a scrolling window, not the drawn moments alone',
 'P2C-194 (b) (22), (q) (9)'))
parts.append(('The foot rule', foot))
out = []
for name, its in parts:
    out.append('## ' + name); out.append('')
    for f in its:
        assert len(f) == 5, name
        for x in f:
            assert x.strip() and ' | ' not in x and '"' not in x and all(ord(c) < 128 for c in x), (name, x[:60])
        out.append('- KNOWN | `' + f[0] + '` | ' + ' | '.join(f[1:]))
    out.append('')
p = '/home/user/workspace/dk_decisions/round7/lead/farm/r4/KNOWN-SHARED.md'
open(p, 'w', encoding='utf-8').write('\n'.join(out))
print('written', p, sum(len(i) for _, i in parts), 'lines')
