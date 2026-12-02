# READING: plan record integrator

Written Mon Nov 30, 2026, 6:16 PM MT (clock read), and brought in line with the lead's answer A12 (`lead/integrate2/LEAD-ANSWERS.md`) at 6:26 PM MT (clock read). Base: origin/main at `eeffdd0a` when the copies were made; main moved to `d72b5aec` at 6:02 PM MT, and the four files I edit and the two plan files I cite (`game-plan/LEAD-RULINGS.md`, `game-plan/SCREENS-menus.md`) are the same there, byte for byte (MEASURED with `cmp`). 39 edits in 4 files: `PLAN.md` 12 (726 to 829 lines), `game-plan/GAME-PLAN-systems.md` 10 (737 to 765), `game-plan/README.md` 12 (174 to 197), `README.md` 5 (39 to 41). Nothing asked was left unapplied. The copies were made again from origin/main at `d72b5aec` for the second run; the four files and the two plan files I cite are the same there as at `eeffdd0a` (MEASURED with `cmp`).

## The three points sent up first, each now answered by A12

- The task (C) has LR222 to LR332 made in the night under his words of about 12:30 AM MT. `game-plan/LEAD-RULINGS.md` line 284 says LR222 to LR230 were written before those words and that the rulings under them start at LR231. I wrote what line 284 says (G01, G03, S01). Answered, A12 (1): line 284 is the record; the three stand.
- P07: the task says the two calls of LR467 (4) were not answered when this was written. The only line I can point to is the lead's section, which says he had not answered when that section was written, at 5:38 PM MT. I wrote that, with that time. Whether he has answered since is UNKNOWN to me. Answered, A12 (2): it stands with its time.
- The check of text fit. `PLAN.md` line 658 (above line 664, not mine) says the check stands in the working folder only until the compose tool's next release lands. MEASURED: `research/round7/compose/dk/tests/check_text_real.py` is on origin/main, and its sha256 is not the working folder's. I did not repeat the stale sentence (G04, G12). Whether the file on main is the release of record and exits 0 there is UNKNOWN; I did not run it. Answered, A12 (3): line 658 is the lead's, at assembly; G04 and G12 stand.

## (a) Every instruction and what became of it

A, `PLAN.md`:

- A1, the three sections before `## Open, for Brandon`: applied, P01. The script reads `his_words_sections.md`, my `cp` of the lead's file, and stops if its sha256 is not the one below. sha256 of the lead's `PLAN-sections-his-words.md`: `97cf28ceb0e8b9b10772adf7ec874d461fe19a29992690be2d6a52b4070d57f2`. sha256 of the text inserted (the 8,293 bytes found whole, once, in the work copy's `PLAN.md`): the same, `97cf28ceb0e8b9b10772adf7ec874d461fe19a29992690be2d6a52b4070d57f2`. They are equal.
- A2, the section Rulings LR333 to LR477: applied, P02. The first paragraph and the line What was written are the lead's, letter for letter (checked by script against task lines 29 to 33); the marker `<the heading of the new section there; the lead fills this in>` stands as written; the count of groups is eight, the task's eight. Eight bullets and the closing paragraph are mine. No paragraph on how it was applied and no new list of work still going.
- A3, the first sentence: applied, P03, with the clock I read, 6:04 PM MT.
- A3, the four bullets the lead knows: the title's lettering, P05 (LR459 (4), LR378); the working names, P04 (LR443); the ending and the credits, P08 (LR453, LR455, and LR456, which I added, see below); the new bullet for LR333 to LR477, P07, ending with the lead's sentence on the three pictures, letter for letter.
- A3, three new bullets after the ending's bullet: applied, P09 (LR382 with LR430, LR413, LR403 (a)).
- A3, the block settled by his words of about 2:15 PM MT: applied, P11, letter for letter. The danger marks pointer: applied, P10. Needed before the build kit is written: not changed.
- A4: applied, P12, letter for letter.

A3, every bullet of What only he can decide. Searched: the 17 ruling files of the map (`RULINGS-6.md`, `RULINGS-7.md`, `KIT-RULINGS-2.md`, `g2/RULINGS-G2.md` and the 13 files under `g23/`), with `grep -Ei`, for the words given.

- Round 6, once he has seen it. Searched `Round 6`. Found 8 lines, all on single pictures or tools; none on Round 6 as his to see. Left.
- The ground view. Searched `tilt`, `flat to the screen`, `ground view`. Found only stilts in `g23/RULING-WIDTHS.md`. Left.
- The White Hart's picture. Searched `White Hart`, `MO15`, `MO16`. Found nothing. Left.
- The typeface. Searched `typeface`, `Vollkorn`, `Noto`. Found one mention in LR459 (2), that words are set in the typeface by code; no ruling on the pick. Left.
- The working names. Searched `working name`, `mutation name`, `mutation stage`. Found LR443. Changed, P04.
- The moving preview of the chest opening and the evolution. Searched `chest`, `evolution`, `moving preview`. Found rulings on what the chest screens show (LR358, LR359 and others); none on whether a moving preview of them is made. Left.
- Whether the repo is renamed. Searched `rename`, `Rouge-Like`, `Dusk-Knight`. Found nothing. Left.
- The reference chat's title. Searched `chat's title`, `Rouge lite Game`. Found one file name of a picture. Left.
- The title's lettering. Searched `lettering`, `UI32`, `title.logo`. Found LR378 and LR459 (4). Changed, P05.
- The app icon's export. Searched `app icon`, `UI9-4`, `UI55`. Found LR468 (7). Changed, P06. This one is not on the lead's list; it is mine to answer for.
- A fifth starting weapon. Searched `fifth starting`, `starting weapon`, `starter`. Found nothing. Left.
- The only playable character. Searched `playable`, `only character`. Found nothing. Left.
- Shrines. Searched `shrine`. Found nothing. Left.
- Things decided for him on Nov 30 (LR231 to LR332). Left as the record, as told; the new bullet follows it, P07.
- The mounts, two older points. Searched `MO1`, `bought`, `lord's mount`. Found four lines, on the wallet, a level's seal and the Outfitter (LR418, LR425, LR427); none on mounts. Left.
- Every mutation line or at most three. Searched `mutation line`, `at most three`, `every line`. Found three lines, each of another matter. Left.
- The ending's words and the names in the credits. Searched `ending`, `credits`. Found LR453, LR455, LR456, LR457. Changed, P08, with LR453, LR455 and LR456. LR457 (where Back on the Credits goes) is not about what is his, so it is not there.

B, `game-plan/GAME-PLAN-systems.md`, section 14:

- The new paragraph: applied, S01. His words of about 12:30 AM MT are read by the script from `PLAN.md` (the two bullets under that heading), those of about 2:15 PM MT from the section file.
- What only he can decide: applied, S02, S03, S04 (lines here, added to at the end) and S05 (twelve new lines). MEASURED after the run: `PLAN.md`'s list holds 21 bullets and section 14's holds 21, one for one.
- Settled by his own words on Nov 30: applied, S06. The danger marks pointer: applied, S07.
- Working picks: applied, S08, ten lines, the lead's ten. None dropped, none added.

C, `game-plan/README.md`:

- The new paragraph: applied, G01, five sentences after the opening one.
- Whose it is (line 9): read; no sentence is untrue; left.
- The row on enemy attacks: applied, G02.
- The row of `LEAD-RULINGS.md`: applied, G03. The other 20 rows of The files: each read against the base copy's folder listing and left. They are `GAME-PLAN-systems.md`, `GAME-PLAN-exact-rules.md`, `GAME-PLAN-text.md`, `GAME-PLAN-catalogue.md`, `GAME-PLAN-settings.md`, `BALANCE.md`, `BALANCE-weapons.md`, `BALANCE-build.md`, `BALANCE-feel.md`, `ENEMIES-rosters.md`, `ENEMIES-behaviours.md`, `ENEMIES-elites.md`, `ENEMIES-bosses.md`, `boss-cards/`, `ENEMIES-lords.md`, `ENEMIES-animation.md`, `SCREENS-run.md`, `SCREENS-menus.md`, the row of `SPINE.md` with two others, and `model/`. Every file of the folder but this README has a row, and `model/` holds six check scripts. What I did not do: read each row's words against what the other integrators' edits put into its file today; I cannot see their edits.
- Outside this folder: applied, G04, two lines.
- What the model says: read, left; LR467 (3) says no balance number moves. I did not run `balance_model.py`, as told.
- Known limits: two closing clauses, G10 (LR248 to LR267) and G11 (LR231). The line on the ending's words (LR103) is left; it is still true.
- How to check it: applied, G12, two lines. LR331 (6) gives the command, `python3 -m dk.tests.check_text_real`. I did not put it in the fenced block, which runs from the repo's root; the line names the tool's folder.
- The three short lists: applied, G05 to G09. MEASURED: each of `PLAN.md`'s 21 points is named in the 15 lines of Still Brandon's to decide.

After the lead's answer A12. Each string was read by script from the block A12 of `LEAD-ANSWERS.md` and put into `apply.py`, none typed:

- A12 (4): applied in P03 and P12; his three messages became his messages, with the three times, letter for letter.
- A12 (5): applied in P02; the lead's paragraph now says how the two messages of the morning were answered.
- A12 (8): applied, S09 (the line The ninth mount, base line 634, gains the lead's sentence) and S10 (the working pick White Hart, base line 670).
- A12 (9): applied, R05. The lead's letter puts the words after on Nov 29, 2026; there they would read as if Nov 30 came after Round 5 too, so they stand after the words after Round 5, where my offer in `FOR-OTHERS.md` had them: brought up to date on Nov 29, 2026, after Round 5 and on Nov 30, 2026, after rulings LR222 to LR477. The words themselves are the lead's, letter for letter.
- A12 (1), (2), (3), (6), (7), (10): nothing to change; the marker in P02 stands.

D, `README.md`:

- The stage paragraph and its bullets: applied, R01, R02, R03. `PLAN.md` does not say Round 6 is closed; it says all 842 entries had landed at the tenth landing and that a second pass follows, so that is what stands.
- The Folders row for `research/round7/`: applied, R04. The last paragraph: not changed.

Checks, on the work copy after the run (each also on the base copy):

- `apply.py` twice: first run 39 applied, second run 0 applied and 39 in place, exit 0 both.
- `style_check.py` on the four files: exit 0 before and after. `verify_quotes.py`: exit 0 before and after; quoted strings `PLAN.md` 193 to 205, `game-plan/GAME-PLAN-systems.md` 15 to 18, the two README files 7 and 0 unchanged; 0 not found.
- `quotes_check.py`: 15 stretches, all after HIS, his words or His message, all found letter for letter in `PLAN.md` (`quotes_check.txt`).
- `numbers_check.py`: 532 things checked, 1 left over, explained under (d).
- `check_build.py`, `check_catalogue.py`, `check_weapons.py`: exit 0 on both copies. `check_text.py`: exit 1 on both, on the one refusal LR331 (6) takes. `check_feel.py` and `check_settings.py`: exit 1 on both copies, because my copies hold no pictures and no git history, which the two scripts read (5 lines `Art file missing`, and a failed `git show` of a picture). The six scripts print the same on base and work.
- `changes.diff`: 373 lines. The diff of the first run, 362 lines, was read whole; after A12 the lines that changed were read again, each one.

## (b) Every sentence I worded myself, in full, in file order

Brackets mark what is not mine. His words stand in the files in full; here they are left out so that nothing of his is copied by hand.

P01, `PLAN.md`: none of mine: the lead's three sections, read by the script from `his_words_sections.md`.

P02, `PLAN.md` (LR333 to LR477).

~~~
[the heading, the first paragraph and the line What was written: the lead's, letter for letter, the paragraph as amended by A12 (5), with eight for the count]

- LR333, with LR458, LR464 to LR466, LR471 and LR473 to LR477, where a danger mark is painted and what counts as a way out: the hit rule and every number stay, and each danger mark is painted as its card shape grown by `mark_paint_outset_L` = 0.47 L, so that the painted edge is the line the dodge and way-out checks already measure to, and a hit lands only with the rider's ground pivot at least 0.15 L inside the paint (LR333); a way out counts only with 1.16 L of floor neither painted nor solid at its tightest point, which between two damage cards is 2.1 L, and `EscapeGap` and `boss_safe_gap_L` both become 2.1 L (LR458). Every card was read again against that width, and eleven cards change: M4 Bolt Wall and W4 Muster Line in shape and nine others in a number (LR471 (14) point 2). The new setting names are `way_out_solid_L`, `way_out_clear_L`, `mark_state`, `marksman.wall.gap_lines_over`, `marksman.wall.gap_fit_min_range_L`, `warlord.muster.gap_offset_L`, `owl.feather.bank_step_deg`, `runner.caltrop.spacing_L`, `ferryman.pocket_ring_L`, `ettin.chunk.dist_L` and `hierarch.post_offset_L` (LR471 (14) point 4), with `mark_preview_dash_L`, `mark_preview_gap_L` and `mark_preview_close_s` for the dashes of a preview (LR471 (2a)). Marks that overlap are each painted whole, one over another, the one that lands soonest on top, and the wash's stacking stops at two (LR464 (4)); the Bolt's track is shown whole from the first frame of the tell, the stretch not yet lit drawn faint, and its lit stretch carries a dark surround (LR464 (1) and (7)). The reference chat has the order on how floor marks are painted from now on (LR465). No shown take carries a danger mark painted by the picture model; a picture that is not a shown take, the FX3, FX6 and FX8 tiles and the 88 screens and finished views are kept as records (LR466). LR473 to LR477 answer part 8 of the reference chat's fifth note, on the marks: a regular's wind-up is shown without the mark in the moving preview too (LR473), the collisions with LR467 (LR474), the scoring of sheet QV (LR475), the painting back (LR476) and the Bolt's dark surround as built (LR477).
- LR334 to LR377, the screens in a run: the 44 open questions, one ruling each. Two rules serve several of them: a notice that passes on its own is drawn one at a time, never takes focus and never stops the clock; and a dimmed button that the player could expect to work carries one reason line under it.
- LR378 to LR457, the screens outside a run: the 80 open questions, one ruling each. Three rules serve several of them: the coin pill stands at the right end of the header bar on every menu view that has a header bar; a standing banner never takes focus and stays while its condition holds; and a picture that needs a value no checked save holds keeps the nearest checked save's values and carries the tile label `Layout fixture: values not modelled`. Five of the 80 are his alone (LR382, LR413, LR443, LR453, LR455) and one is an addition of Project Planner's that he can cut (LR403 (a)); the list below holds them.
- LR459, the title word on pictures painted before the name: the game's title is Dusk Knight, the word ROUGELITE on an older picture is the old placeholder with no way into the game, and the sections of about 10:10 AM and 10:24 AM MT above hold the rest.
- LR460 to LR463, corrections: key names in the text file (LR460), the sorting line, by which blind readers put a strip's cut bodies in time order (LR461), the look forms (LR462), and a new entry for moment 7 of `AT93-1` (LR463).
- LR467, which attacks get a ground mark: ruled in ten points on his words of about 2:15 PM MT, Nov 30, which the section of that time above holds whole, with how Project Planner reads them and which calls in it are Project Planner's.
- LR468 to LR470, the interface kit, second file: the cutter's gaps 1 to 26 (LR468), the picks 1 to 54 (LR469), and the eleven questions of 4:33 AM MT with the proposals 6a to 6e (LR470). A part is passed, shown with a fault or not yet judged, and no screen is called final while it uses a part that is not passed (LR469 (42)).
- LR472, composed screens: a prompt's title is laid for its key's widest fill, so that a prompt has one size whatever it names (LR472 (1)); and the answers to the compose tool builder's job 4 report, in nine points (LR472 (2)).

The section Rulings LR231 to LR332 above lists three points as still being worked at 3:30 AM MT. The 124 questions are ruled (LR334 to LR457). Where the rider's hurt area sits (LR324) is closed by LR333. The composing of every screen and state, and the second pass on the Round 6 pictures still at fault, go on.
~~~

P03, `PLAN.md`: none of mine: the lead's two sentences, letter for letter, as amended by A12 (4); mine is only the clock reading in it, 6:04 PM, the time the edit was first written.

P04, `PLAN.md` (LR443).

~~~
The mutation names stay as their keys have them until he confirms them; a name is text by code (LR443).
~~~

P05, `PLAN.md` (LR459 (4), LR378).

~~~
The lettering stays his to choose, and no kit part carries the title (LR459 (4)). The composed Title has a reserved box for it: until he picks the lettering the box holds `menu.title.logo` set by code in the display face, the tile says `Title lettering: stand-in set by code`, and nothing is painted for it (LR378).
~~~

P06, `PLAN.md` (LR468 (7)).

~~~
The app icon is still his to look at, `UI55-1` beside `UI9-4`; the emblem pressed into the crest of every panel is the main shape of the app icon, laid by code as one file, and it follows his pick (LR468 (7)).
~~~

P07, `PLAN.md` (LR333, LR464 (4), LR464 (1), (7), (9), LR458, LR471, LR467 (4), LR369, LR412, LR334 to LR457).

~~~
- Things decided for him on Nov 30 that wait for his look (each a PROPOSAL of Project Planner's, LR333 to LR477): where a danger mark is painted, each mark as its card shape grown by `mark_paint_outset_L` = 0.47 L (LR333); marks that overlap each painted whole, the one that lands soonest on top (LR464 (4)); the Bolt's track shown whole from the first frame of the tell, its lit stretch with a dark surround and the stretch not yet lit drawn faint, at `bolt_track_ghost_strength` 0.50 and on LA5 0.65 (LR464 (1), (7) and (9)); a way out 2.1 L wide between two damage cards (LR458), and the cards changed for it, M4 Bolt Wall and W4 Muster Line in shape and nine others in a number (LR471); the two calls his words of about 2:15 PM MT, Nov 30 left open, that the hound's pounce (Cut-in) gets no mark and that the shots of elites and bosses keep their lines, told to him in the reply sent just before 2:19 PM MT, Nov 30, and not answered when the section of about 2:15 PM MT above was written, at 5:38 PM MT (LR467 (4)); on FALLEN, the field frozen under a crimson-dark vignette at the screen's edges only (LR369); the knight marker on the World Map, drawn as the crimson rider of `UI12-2` (LR412); and the answers to the 124 questions about what a screen shows, as a whole (LR334 to LR457). [the sentence on the three pictures: the lead's, letter for letter]
~~~

P08, `PLAN.md` (LR453, LR455, LR456).

~~~
Ruled again on Nov 30 for the composed screens: the ending's words are his, and until then the Ending holds `DUSK KNIGHT`, the painting and `CONTINUE`, no prose (LR453); the names in the credits are his, and until then the Credits hold the title over an empty panel, with Back as the arrow box (LR455); `WORLD MAP` shows only in the campaign's finale, and a later viewing of the Credits shows Back alone (LR456).
~~~

P09, `PLAN.md` (LR382, LR430, LR413, LR403 (a)).

~~~
- The NEW mark and the equipped rider in the title art. Both stay proposals of record, and both are drawn as the plan has them so that he can judge them on the composed Main (LR382). The mark itself stays his to pass (LR430).
- The emblems on the eight lord flags of the World Map. They are working emblems, a PROPOSAL of Project Planner's (`game-plan/SCREENS-menus.md`, the row World map, realm), and the eight are drawn until he answers (LR413).
- The controller list in Remap, an addition of Project Planner's that he can cut (LR403 (a)). When a controller is attached, the Remap view holds a second list for it, under two tabs `Keyboard` and `Controller`. It is shown to him as an addition, and no layout depends on it: without it the view has no tabs.
~~~

P10, `PLAN.md` (LR467, LR333, LR464).

~~~
Which attacks carry a mark is settled by his words of about 2:15 PM MT, Nov 30 (LR467), and where and how a mark is painted is ruled again in LR333 and LR464, each a PROPOSAL of Project Planner's that waits for his look.
~~~

P11, `PLAN.md`: none of mine: the lead's block, letter for letter.

P12, `PLAN.md`: none of mine: the lead's sentence, letter for letter, as amended by A12 (4).

S01, `game-plan/GAME-PLAN-systems.md` (LR222 to LR477, LR467).

~~~
[opening sentence: the lead's] HIS (Nov 30, about 12:30 AM MT, to Project Planner): [his words, copied by the script from `PLAN.md`] [rogue light = roguelite] and [his words, copied by the script from `PLAN.md`]. So while he sleeps Project Planner keeps working with the reference chat, and a decision that comes up is made on Project Planner's best recommendation, thought through, by what gives the player the most fun, the best experience and the highest quality; rulings made under these words start at LR231, and each is a PROPOSAL of Project Planner's and his to change. HIS (Nov 30, about 2:15 PM MT, to Project Planner): [his words, copied by the script from `PLAN.md`] [rogue light = roguelite]. So the outline on the ground that shows where an attack will land is not drawn for every enemy: it is drawn for elites and bosses, and for an attack that is not just a swing in front of the enemy and goes across the map, and a swing in front of an enemy and a projectile get none (LR467). His words of Nov 30 are whole in `PLAN.md`, under the four headings of that date.
~~~

S02, `game-plan/GAME-PLAN-systems.md` (LR459 (4), LR378).

~~~
It stays his to choose, and no kit part carries the title (LR459 (4)); until he picks the lettering, the composed Title holds `menu.title.logo` set by code in a reserved box (LR378).
~~~

S03, `game-plan/GAME-PLAN-systems.md` (LR468 (7)).

~~~
The emblem pressed into the crest of every panel is the main shape of the app icon, one file that follows his pick (LR468 (7)).
~~~

S04, `game-plan/GAME-PLAN-systems.md` (LR453, LR455).

~~~
Until he gives them, the Ending holds `DUSK KNIGHT`, the painting and `CONTINUE`, no prose (LR453), and the Credits hold the title over an empty panel (LR455).
~~~

S05, `game-plan/GAME-PLAN-systems.md` (LR230, LR225, LR233, LR232, LR110, LR443, LR247 (4), LR231 to LR332, LR333 to LR477, LR382, LR430, LR413, LR403 (a)).

~~~
- The ground view: flat or tilted. Working rule: flat (LR230). He has never been shown the two side by side; the reference chat makes one pair, and he is shown it.
- The White Hart's picture: the first take `MO15-1` or the second take `MO16-1` (LR225). Working picture: the first take, `MO15-1` (LR233). He is shown both.
- The typeface. PROPOSAL: Vollkorn Bold for headings, buttons and numbers, with Noto Sans for small text (LR232). He has not seen the boards; they go to him.
- The working names: the two new lands, their lords, enemies and bosses, and the eighteen mutation stages (LR110). The mutation names stay as their keys have them until he confirms them (LR443).
- Whether the game has shrines the rider can use. The plan has shrines only as scenery, and the word was struck from the guide arrows (LR247 (4)).
- Things decided for him on Nov 30 that wait for his look, LR231 to LR332. PROPOSAL: one coded outline pair on every body and the rider (LR323); the bodies sent back or made by code (LR248 to LR267); the selected tab painted without rivets and the Codex's three tabs at 13 pt (LR332); the Store's tabs as a block of always-visible tabs on the upright phone (LR244, LR332).
- Things decided for him on Nov 30 that wait for his look, LR333 to LR477. PROPOSAL: where a danger mark is painted (LR333); how marks are painted where they overlap (LR464 (4)); the Bolt's track (LR464 (1), (7) and (9)); the way-out width of 2.1 L (LR458) and the cards changed for it (LR471); the two calls of LR467 (4), told to him just before 2:19 PM MT, Nov 30; the vignette on FALLEN (LR369); the knight marker on the World Map (LR412); the answers to the 124 questions about what a screen shows (LR334 to LR457). Three pictures made for his look are in `research/round7/lead/g23/for_brandon/`; he has not been sent them yet.
- The mounts, two older points: to confirm that `MO1` means the horse, and whether a lord's mount can also be bought. Working pick: earned from lords, not sold (D32).
- Whether a mount shows every mutation line it has, or at most three. Working pick: every line (D30).
- The NEW mark and the equipped rider in the title art. Both are drawn as the plan has them so that he can judge them on the composed Main (LR382); the mark itself stays his to pass (LR430).
- The emblems on the eight lord flags of the World Map. The eight working emblems are drawn until he answers (LR413).
- The controller list in Remap. PROPOSAL: a second list for a controller, under two tabs `Keyboard` and `Controller`; an addition he can cut, and no layout depends on it (LR403 (a)).
~~~

S06, `game-plan/GAME-PLAN-systems.md` (LR467).

~~~
Settled by his own words on Nov 30:

- Which attacks show an outline on the ground (his words of about 2:15 PM MT, Nov 30, in the paragraph above that begins Brought up to date on Nov 30, 2026). Not every enemy's: elites and bosses do, and so does an attack that is not just a swing in front of the enemy and goes across the map. A swing in front of an enemy gets none, and a projectile gets none. How Project Planner reads this, and the calls in it that are Project Planner's and not his, are in `PLAN.md`, under Brandon's words of about 2:15 PM MT, Nov 30, 2026, and in LR467.
~~~

S07, `game-plan/GAME-PLAN-systems.md` (LR467, LR333, LR464).

~~~
Which attacks carry a mark is settled by his words of about 2:15 PM MT, Nov 30 (LR467), and where and how a mark is painted is ruled again in LR333 and LR464, each a PROPOSAL of Project Planner's that waits for his look.
~~~

S08, `game-plan/GAME-PLAN-systems.md` (LR230, LR232, LR231, LR323, LR333, LR458, LR471, LR464 (4), LR464 (1), LR467 (1), LR467 (2), LR425).

~~~
- The ground flat to the screen: everything that lies on the ground is drawn at its true shape, and the tilt of the land paintings is not the game's (LR230).
- The typeface: Vollkorn Bold for titles, button labels, names and numerals, and Noto Sans for small text and help lines (LR232).
- Every screen picture made by the compose tool from painted blank kit parts, painted art and words set in the typeface; the generator never paints a whole screen, a word or a size (LR231).
- One coded outline pair on every enemy, giant, boss, lord and the rider, on every land: the dark edge `#141516`, 0.0207 L wide, and the ivory companion `#E7E6E1`, 0.0104 L, just inward (LR323).
- Each danger mark painted as its card's shape grown by `mark_paint_outset_L`, 0.47 L; the hit rule and every number stay, and a hit lands only with the rider's ground pivot at least 0.15 L inside the paint (LR333).
- A way out counted only with 1.16 L of floor neither painted nor solid at its tightest point; between two damage cards that is 2.1 L, and `EscapeGap` and `boss_safe_gap_L` are both 2.1 L (LR458, LR471).
- Marks that overlap each painted whole, one over another, the one that lands soonest on top, with the wash's stacking stopped at two (LR464 (4)).
- The Bolt's track shown whole from the first frame of the tell, the stretch not yet lit drawn faint (LR464 (1)).
- No ground mark on a regular enemy's close strike or on a regular enemy's shot; the wind-up is the warning (LR467 (1) and (2)). That a swing in front of an enemy and a projectile get none is his word (above). Which attacks count as a close strike is Project Planner's reading, and so is its line at 2.0 L, `regular_mark_min_travel_L` (LR467 (1)).
- The wallet in the Outfitter's header; nothing is bought there (LR425, which amends LR127).
~~~

S09 and S10, `game-plan/GAME-PLAN-systems.md`: none of mine: the lead's words of A12 (8), letter for letter.

G01, `game-plan/README.md` (LR222 to LR477; LR339, LR459, LR467).

~~~
[opening sentence: the lead's] Round 6 was run, and the reference chat reported on it (`PLAN.md`, under The reference chat's report on Round 6, Nov 29, 2026, 11:50 PM MT): at its tenth landing, at 12:25 AM MT, Nov 30, all 842 entries had landed (STATED, its commit messages), and 1,129 pictures are shown, 932 as passes and 197 with a fault written on them (MEASURED by Project Planner); a second pass on the pictures still at fault follows. Rulings LR222 to LR230 were written in the night, before Brandon's words of about 12:30 AM MT, Nov 30, 2026; LR231 to LR332 were made in the night under those words, and LR333 to LR477 in the day under them. Three of the day's rest on words of his: LR339 on his words of about 12:24 PM MT, Nov 29 (the view size), LR459 on his two messages of the morning of Nov 30 (the title word), and LR467 on his words of about 2:15 PM MT, Nov 30 (which attacks get a ground mark). All the others are PROPOSALS of Project Planner's: he has seen none of them and chose none, and each is his to change. His words of Nov 30 are whole in `PLAN.md`, under the four headings of that date.
~~~

G02, `game-plan/README.md` (LR467). Words taken out of the old line: `sound.`. The pieces put in, each on its own line:

~~~
sound; a regular enemy's close strike and its shot have no ground mark (LR467).
~~~

G03, `game-plan/README.md` (LR222 to LR477). Words taken out of the old line: `LR221,`; `Brandon's`. The pieces put in, each on its own line:

~~~
LR477,
LR222 to LR332, of Nov 30, 2026, up to 3:25 AM MT, are on the Round 6 run (to LR230) and on the second pass and the kit (from LR231). LR333 to LR477, of Nov 30, 2026, 10:12 AM to 4:57 PM MT, are on where a danger mark is painted and which attacks get one, what counts as a way out, the 124 open questions of the screens, the title word and the interface kit.
Brandon's; LR339, LR459 and LR467 rest on words of his, which `PLAN.md` holds whole
~~~

G04, `game-plan/README.md` (LR231, LR331 (6)).

~~~
- `research/round7/`: the work of Nov 30, 2026: Project Planner's ruling files under `lead/`, the helpers' reports under `reports/`, and the lists of every screen and state under `compose/list/`.
- The check of text fit of record: from Nov 30, 2026 it is `dk/tests/check_text_real.py` of the compose tool (LR331 (6)), which sets every string in the real typeface and measures it. The old `model/check_text.py` counts characters; it stays as the record.
~~~

G05, `game-plan/README.md` (LR378, LR459 (4)).

~~~
Until he picks the lettering, the composed Title holds `menu.title.logo` set by code in a reserved box, and no kit part carries the title (LR378, LR459 (4)).
~~~

G06, `game-plan/README.md` (LR453, LR455, LR443, LR468 (7), LR382, LR430, LR413, LR403 (a), LR333 to LR477). Words taken out of the old line: `(LR103).`. The pieces put in, each on its own line:

~~~
(LR103, LR453, LR455).
- The ground view, flat or tilted; the working rule is flat (LR230).
- The White Hart's picture, `MO15-1` or `MO16-1`; the working picture is `MO15-1` (LR225, LR233).
- The typeface; the working pick is Vollkorn with Noto Sans (LR232).
- The working names of the two new lands, their lords, enemies and bosses, and of the eighteen mutation stages (LR110, LR443).
- The export of the app icon (LR159), and with it the crest's emblem, which follows his pick (LR468 (7)).
- Whether the game has shrines the rider can use (LR247 (4)).
- The mounts: that `MO1` means the horse, whether a lord's mount can also be bought, and whether a mount shows every mutation line it has or at most three.
- The NEW mark and the equipped rider in the title art (LR382, LR430), the emblems on the eight lord flags of the World Map (LR413), and the controller list in Remap, an addition of Project Planner's that he can cut (LR403 (a)).
- What was decided for him on Nov 30 and waits for his look: rulings LR231 to LR332 and LR333 to LR477, each a PROPOSAL of Project Planner's. `PLAN.md` names the points and the three pictures made for his look.
~~~

G07, `game-plan/README.md` (LR467).

~~~
- Which attacks show an outline on the ground. His words of about 2:15 PM MT, Nov 30, 2026, are whole in `PLAN.md`. Not every enemy's: elites and bosses do, and so does an attack that is not just a swing in front of the enemy and goes across the map. A swing in front of an enemy gets none, and a projectile gets none. How Project Planner reads this is in LR467.
~~~

G08, `game-plan/README.md` (LR333, LR464).

~~~
Where and how a danger mark is painted is ruled again in LR333 and LR464, each a PROPOSAL of Project Planner's that waits for his look.
~~~

G09, `game-plan/README.md` (LR230, LR232, LR231, LR323, LR333, LR464 (4), LR464 (1), LR458, LR471, LR467 (1), LR425).

~~~
- The ground is flat to the screen (LR230).
- The typeface is Vollkorn Bold with Noto Sans (LR232), and every screen is composed by code from painted parts, painted art and words set in that typeface (LR231).
- One coded outline pair on every body and the rider (LR323).
- A danger mark is painted as its card's shape grown by `mark_paint_outset_L` (LR333); marks that overlap are each painted whole (LR464 (4)); the Bolt's track shows whole from the first frame of the tell (LR464 (1)).
- A way out is 2.1 L wide between two damage cards (LR458, LR471).
- A regular enemy's close strike and its shot carry no ground mark; the line at 2.0 L, `regular_mark_min_travel_L`, is Project Planner's (LR467 (1)).
- The wallet stands in the Outfitter's header (LR425).
~~~

G10, `game-plan/README.md` (LR248 to LR267).

~~~
Round 6 was run; the bodies sent back or made by code after it are in LR248 to LR267.
~~~

G11, `game-plan/README.md` (LR231).

~~~
Round 6 was run; since Nov 30, 2026 every screen is composed again by code, and the Round 6 and earlier screen pictures stand as look references (LR231).
~~~

G12, `game-plan/README.md` (LR331 (6), LR231).

~~~
- `check_text.py` is the old check of text fit, which counts characters. It stays as the record and is still run. It ends with exit code 1 on one refusal that is taken, `menu.codex.tab_bestiary`; any other error of it still fails (LR331 (6)).
- From Nov 30, 2026 the plan's check of text fit is `check_text_real.py` of the compose tool (`research/round7/compose/`, LR231), run as `python3 -m dk.tests.check_text_real`. It makes the same eight checks with every width measured in the real typefaces, and it must exit 0 (LR331 (6)).
~~~

R01, `README.md` (LR222 to LR230). The stage sentence, whole as it now stands (the old one read: Five reference rounds are done, and the game is still at the reference stage):

~~~
Stage: (Planning). Five reference rounds are done and the sixth, Round 6, was run; a second pass on its pictures still at fault follows. The game is still at the reference stage: no build kit is written, no build chat is started, and no part of the game is built yet.
~~~

R02, `README.md` (LR222 to LR477). Words taken out of the old line: `LR221.`. The pieces put in, each on its own line:

~~~
LR477: LR222 to LR332, of Nov 30, 2026, up to 3:25 AM MT, are on the Round 6 run, the second pass and the interface kit, and LR333 to LR477, of the same day, 10:12 AM to 4:57 PM MT, are on the danger marks, the way out, the open questions of the screens, the title word and the kit. They are PROPOSALS of Project Planner's that Brandon has not seen, but for three that rest on words of his (`PLAN.md`, under Rulings LR333 to LR477).
~~~

R03, `README.md` (LR231).

~~~
It was run: at the reference chat's tenth landing (12:25 AM MT, Nov 30, 2026) all 842 entries had landed (STATED, its commit messages), and 1,129 pictures are shown, 932 as passes and 197 with a fault written on them (MEASURED by Project Planner). A second pass on the pictures still at fault follows (`PLAN.md`, under The reference chat's report on Round 6).
- A seventh round of work (`research/round7/`) is under way. It goes without the picture generator where that cannot hold a size or a word: every screen is composed by code from painted blank parts, painted art and words set in a real typeface (LR231). Brandon's words of Nov 30, 2026 are whole in `PLAN.md`, and what was decided for him that day waits for his look (`PLAN.md`, under Open, for Brandon).
~~~

R04, `README.md` (LR222 to LR477).

~~~
| `research/round7/` | How the Round 6 run was judged and the rulings from LR222 on were made: Project Planner's ruling files (`lead/`), the helpers' reports behind the rulings (`reports/`), and the compose tool with the lists of every screen and state (`compose/`, `compose/list/`). The work goes on |
~~~
R05, `README.md`: none of mine: the lead's words of A12 (9), letter for letter; the place they stand in is mine (see (a)).

## (c) What does not fit

Places the four pages differ after my edits:

- Section 14's two lines on the White Hart were behind `PLAN.md` after the first run. Closed by A12 (8), S09 and S10.
- `PLAN.md`'s bullet on the app icon names `UI55-1`; section 14 and `game-plan/README.md` give the short form without it.
- The root `README.md`, Folders, the row of `game-plan/` stopped at Nov 29, 2026. Closed by A12 (9), R05.
- `PLAN.md` line 658 against G04 and G12: see the third point at the top.
- The lead's sentences in P03 and P12 said his three messages of that day, where `PLAN.md` holds four headings of that date. Closed by A12 (4).

Claims about Brandon I could not trace to a line:

- In the lead's paragraph of P02: that his two messages of the morning were answered at the time. Closed by A12 (5): the sentence now names `RULINGS-6.md`, TW6, whose last words are Answered 10:27 AM MT (read by me, line 16); that the first was answered before his second came is MEASURED by the lead in the chat's history, which I cannot see.
- P07 and S05: He has not been sent them yet (the three pictures). The lead's sentence; I have no line for it. A12 (6): it stands, and the lead changes it when the pictures are sent.
- P09 and the task differed on LR413 (the task: the eight land emblems; `game-plan/SCREENS-menus.md` line 479: the eight lord flags). A12 (7): the emblems on the eight lord flags of the World Map is right.

Other:

- The marker in P02: A12 (10) says the lead's own script replaces it after every `apply.py` has run, and this `apply.py` is not run after that. Left as it is.
- The model's check scripts write their `_output.txt` files when run. I put those files back from origin/main in both copies before the diff, so `changes.diff` holds the four files only. `check_text.py` now prints 782 keys and one error where the saved `check_text_output.txt` on main says 780 keys and no error (see `FOR-OTHERS.md`).

## (d) Every UNKNOWN leaned on, and the numbers left over

- Whether Brandon has answered the reply of just before 2:19 PM MT since 5:38 PM MT: UNKNOWN. P07 says only what the section says.
- Whether `check_text_real.py` on main is the release of record and exits 0: UNKNOWN, not run.
- Which panels he had open at about 2:15 PM MT: UNKNOWN, as the lead's section says; none of my sentences leans on it.
- Numbers left over by `numbers_check.py`: one. S01, four headings of that date: the heading of about 12:30 AM MT in `PLAN.md` (base line 617) and the three of the section file (lines 1, 24, 49), 1 + 3 = 4. G01 says the same and the task gives it.
- Sums of mine that the check passes because the word stands elsewhere in the sources: P02, eleven cards = 2 + 9; P02 and P07, nine others = V3 Pike Wall, D1 Twin Pillar Sight, A5 Ember Litany, W1 Antler Rush (4), the LA7 Standing Stone lee strip (1), Blizzard Caller, Countess, Huntsman, Troll (4), from `g23/RULING-WIDTHS.md` lines 273 to 277, the list the ruling heads Cards whose numbers or shapes move. The Standing Stone is counted as that list counts it. P02, eight groups: the task's eight. S05, twelve new lines and S08, ten lines: counts of this page, not in the files.
- `numbers_check.py` passes a name in code marks that is a file or folder of the base copy, and a bare number that stands in the sources as a word. P02's sources are narrowed to the lines its numbers come from, not whole ruling files.
