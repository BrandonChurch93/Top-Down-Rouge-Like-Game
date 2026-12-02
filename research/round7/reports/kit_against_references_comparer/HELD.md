# HELD: facts on the kit's fifteen held entries

Kit against references comparer to Project Planner. Walk of the layouts begun 10:12 AM MT, Tue Dec 1, 2026; this sheet written 10:27 AM MT onward (clock read). Task: `lead/integrate3/KIT-HELD-TASK.md`. I do not rule; each block ends with a recommendation.

## How to read this

- MEASURED = by me today, by a walk of every layout in `dk_compose/layouts/` (`hw.py`, `held_tsv.py` in this folder) or by measuring a file. SEEN = I opened the picture and name it. STATED = written in the file named. UNKNOWN = I do not know.
- Boxes: phones and iPad in pt, computer in px. Sizes read off a painting are from a gridded view and hold within about 4 px.
- The layouts on disk are not all at 100%. Where a screen has a layout at 100% the box is from it. Where every layout on disk for a piece is at 125% or 150% the cell says so; where I give a 100% box for such a piece it is from the `_measures.json` files in `dk_compose/out/<screen>/` (text scale 1.0) and the cell says "measures".
- Full tables: `HELD-USES.tsv` (499 rows: entry, piece, screen, shape, layouts, largest box, smallest box, content). The tables below are its sums.
- "Paint at" = three times the largest use, as the order does.
- New crops cut today, at the painting's own pixels, `.webp`, in `lead/kit-redraw/order_crops/`, each opened again from the saved file between 10:22 and 10:24 AM MT (SEEN, whole): `slot.hud.{sideways,ipad,computer,upright}`, `tag.ready.{sideways,ipad,computer}`, `plate.pointed.{ipad,computer}`, `plate.lock.stable.ipad`, `ribbon.new.card`, `icon.element.{fire,storm,steel,frost,holy,blight}`, `icon.achievement.{dawnbringer,rider_of_every_beast,unbroken_oath,forge_master,bound_in_union,unscathed,all_six_ablaze,slayer_of_hosts,keeper_of_the_bestiary}`, `icon.lesson.touch`, `icon.lesson.mouse`. One more, `flourish.rule.credits.look`, is NOT at a painting's pixels (see O5).
- Search for earlier words of the lead: I searched `lead/mail/TO-REF-CHAT-*`, `PART2-CORRECTIONS-1.md`, `-2.md` and `LEAD-ADDITIONS.md` for each piece. Nothing by name for 2.7, 3.29, O1, O3, O4, O5, RI.25. Hits are named in the blocks.

## Four things that change the table (ugly first)

1. Three lines of the order are wrong, and they are mine. RI.25: all six element marks are painted (computer and iPad Stable), not two. RI.26: all nine emblems are painted (computer, iPad, upright), not five. O7: a touch sign and a mouse sign are painted (Round 5 UI29), where the order says no painting shows one.
2. 3.29: the READY tag is painted larger on the HUD of three shapes than the 43 x 20 px crop the order gave. But P2-30 (STATED, `PART2-RULING.md` line 109) ruled the word off every shape. These two pull apart; see the block.
3. O3: no off toggle is painted on any shape in either round. The landed on piece and the revision-2 off piece do not match in proportion or rim.
4. O5: I found no full-size credits painting on disk, only the Round 5 board and the writer's look sheet.

---

## 2.7 `button.tool.spent`

1. Uses. The name is in no layout. Drawn in its place (MEASURED):

| Drawn as | Screen | Shapes | Layouts per shape | Box: computer, iPad, sideways, upright | Content |
| --- | --- | --- | --- | --- | --- |
| `tool hold`, part `button.small.iron` or `button.small.gold`, state disabled | level_up | 4 | 5 | 344.5 x 76, 238 x 64, 158 x 52, 157.5 x 52 | `run.card.tool_hold` |
| `tool banish`, the same | level_up | 4 | 3 | the same | `run.card.tool_banish` |
| `tool reroll`, `button.small.gold` disabled | level_up 4, banish_confirm 2 | 4 | 6 | the same | `run.card.tool_reroll` |
| `tool hold`, gold disabled (under the prompt) | banish_confirm | 4 | 2 | the same | `run.card.tool_hold` |
| `Redraw (#)`, `button.small` iron disabled | chest | 4 | 2 | 356 x 102, 230.5 x 80, 173.5 x 52, 176.5 x 56 | `run.chest.redraw`, "Redraw (0)" |

Module: `screens/level_up.py` lines 519 to 559 (`_plate`, line 420). Layout note: "STAND-IN: the dashed dark plate of a spent tool (G2R-13 point 36): button.small.iron, disabled, stands in".
2. Painting. `Round 6 UI58-3_m4 - Clean - 852x1846` (upright): two dashed plates, "Reroll 2" and "Hold 1" (STATED by the order, line 183; crop SEEN). `UI58-3_m2 take 2` paints the same state as a solid dark plate with a pale rim (STATED, order line 183). Other shapes: UNKNOWN, not opened for this.
3. Crop. `order_crops/button.tool.spent.webp`, 752 x 126 px, whole (SEEN).
4. Stands in today: the iron or gold small plate, dimmed. A player sees a solid dim plate where the painting has a dashed empty outline. (Layout note; I did not open a composed sheet for this.)
5. Lacking. Size: 3 x (344.5 x 76) = 1034 x 228 px; the chest's is 3 x (356 x 102) = 1068 x 306. The order says "Paint 192 px high" (line 185). Model: the crop. A reference exists. The reference chat's question stands (STATED, `/tmp/final_draft11.tsv`): "How to deliver see-through face and repeating whole dashes?"
6. Recommendation: CODE. The code draws a dashed outline with rounded corners and a see-through dark face inside the box of the plate, colours taken from the landed `button.disabled.plate.png` (2083 x 210; dark plate, pale rim, cut corners, SEEN). Why: dashes that repeat whole at every width are what code does and a stretched picture does not; the player gets the painted look at 157 pt and at 356 px alike.

## 3.25 `bar.boss.dread`

1. Uses (MEASURED): part `bar.boss.dread`, element "Dread frame (the heavier riveted bar frame)".

| Screen | Layouts per shape | Box: computer, iPad, sideways, upright | Content |
| --- | --- | --- | --- |
| boss_bar | 2 | 625 x 50.5, 400 x 32, 296 x 21.5, 199 x 21.5 | none |
| hud | 1 | the same | none |

2. Painting. `R6 UI57-3_m3` (upright): a heavy frame with studs along both rails and star corner brackets round the name and the bar together (STATED, order). Block on `UI57-3_m2`: 225.6 x 34.6 pt (MEASURED by me earlier, `THIRD-LIST` lines 272 to 275). The other three shapes paint the Dread moment as `UI57-n_m3` (STATED, boss_bar DIFF line 19); not opened by me today.
3. Crop. `bar.boss.dread.webp`, `bar.boss.block.webp`, `bar.boss.wide.webp` in `order_crops/` (opened in earlier tasks).
4. Stands in today: the revision-2 band, on main as K17A with the fault "Tone varies along the painted middle" (STATED, parts data). A player sees a band round the bar only, where the painting frames name and bar as one block.
5. Lacking. Size: 3 x (625 x 50.5) = 1875 x 152 px for the bar alone. Model: the crops. Not settled: the reference chat's question, "What corner geometry/size for the heavy corner brackets?" (STATED). The answer is a size for the fixed corners; I have no measure of the brackets.
6. Recommendation: PAINT. Row: | 3.25 | `bar.boss.dread`: the Dread lord's frame, boss_bar and hud | DIFFERENT SHAPE: painted a heavy frame with studs on both rails and star brackets at the corners; the kit's band has a tone fault | `bar.boss.dread.webp`, `bar.boss.block.webp`, `R6 UI57-3_m3 - Clean - 852x1846` | 1875 x 152 px | corners fixed (size owed by the lead), rails repeat a whole stud |. Why: it is the one piece that tells the player this lord is a Dread lord.

## 3.29 `tag.ready`

1. Uses. No part and no READY tag in any layout (MEASURED). Drawn in its place:

| Drawn as | Screens (layouts: computer, iPad, sideways, upright) | Box: computer, iPad, sideways, upright |
| --- | --- | --- |
| `weapon slot # ready frame`, part `frame.ready` (revision 2, passed) | hud (12, 14, 16, 16), boss_bar 4, land_rules 7, evolution 5, fusion 4, evolve_fuse_choice 4 (computer, iPad), chest 1 (computer, iPad), controller_lost 1, credits 1, settings 1 (not sideways) | 78, 48 (44 smallest), 30, 26 square |
| `build strip slot # ready frame`, `frame.ready` | level_up 4 | 74, 52, 38, 26 square |
| `ready star` | the same screens | 27, 16.5, 10.5, 9 |
| `badge Evolve Ready`, `badge` iron (on a card) | level_up 12, banish_confirm 2 | 185 x 36, 116 x 24, 91 x 20, 91 x 20; `run.card.badge_evolve_ready` |

2. Painting. New today (SEEN): the tag is painted on the HUD of three shapes, over a weapon slot: `UI57-4_m2` sideways, about 55 x 16 px; `UI57-2_m2` iPad, about 57 x 21 px; `UI57-1_m2` computer, about 43 x 13 px. A dark plate with a gold rim and the word READY in cream. The upright `UI56-1 take 2` paints the gold frame with no tag. The order's model was `UI83-1_m2`, 43 x 20 px, "too small to paint from alone" (STATED, order line 270).
3. Crop. Old: `tag.ready.webp` (69 x 45). New: `tag.ready.sideways.webp` (80 x 76), `tag.ready.ipad.webp` (76 x 86), `tag.ready.computer.webp` (73 x 78): the tag on its slot.
4. Stands in today: the gold double frame and a corner star, no word. hud DIFF A8 (STATED): "the word READY on a tag over the slot | gold double frame and a corner star, no word | R: P2-30".
5. Lacking. A painter now has three models. Size: no use to triple; three times the largest painted tag (iPad, 57 x 21 px) is about 171 x 63 px.
6. Recommendation: DROP, and it is for the lead because two things pull apart. P2-30 (PROPOSAL of Project Planner, `PART2-RULING.md` line 109) ruled "the slot's gold double frame and its corner star, no word" on every shape, because the word at the floor size is 47.2 pt against a slot of 24 or 28, 60.7 against 44, 87.6 px against 72 (MEASURED by the hud_boss drafter, STATED there). The paintings show the word on three shapes. A painted tag carries a painted word. The screen loses the word; the frame and star stay. If the lead reopens P2-30, the row is PAINT from the three new crops. Which is the better screen: the word says more than a frame, where it fits; by the ruling's measure it fits over one slot on no shape.

## 3.5 `plate.pointed`

1. Uses (MEASURED): part `plate.pointed` (revision 2, K29, passed, 791 x 205).

| Drawn as | Screen | Layouts per shape | Largest: computer, iPad, sideways, upright | Smallest | Content |
| --- | --- | --- | --- | --- | --- |
| `boss name plate` | boss_bar 10, hud 6 | 16 | 603 x 53, 393 x 36, 290 x 25, 199 x 44.5 | 276 x 53, 181.5 x 36, 136.5 x 25, 136.5 x 25 | the lord's name; painted "Giant Battering Rammer" |
| `stall name plate` | stable | 9 | 546 x 77, 397 x 56, 246 x 37, 246 x 37 | the same | the mount's name |
| lesson plates | teach_captions | 1 to 2 each | 944 x 53, 632 x 36, 566 x 31.5, 323 x 31.5 | 360 x 53, 242 x 36, 192 x 31.5, 196 x 31.5 | `run.teach.first_boss` and others |
| `revealed` | codex_armoury (computer, iPad) | 1 | 822 x 53, 425 x 36 | | `menu.codex.found_on_sale` |
| `boss note` | resume_panel (sideways) | 1 | 539 x 31.5 | | `menu.resume.boss_note` |

Notes in the layouts: stable, "STAND-IN: plate.pointed, until the kit paints the name plate with cut corners and a gold rim (K)"; teach_captions, "STAND-IN: plate.pointed stands in for `plate.lesson`".
2. Painting, per shape (boss name plate; SEEN): upright `UI56-1 take 2`, 121 x 21.5 pt at (208, 77); iPad `UI57-2_m2`, about 506 x 50 px (358 x 35 pt); computer `UI57-1_m2`, about 452 x 51 px; sideways `UI57-4_m2` paints a plain octagon, 214 x 23 pt, not a pointed plate.
3. Crop. `plate.pointed.webp` (upright), new `plate.pointed.ipad.webp` (526 x 66), `plate.pointed.computer.webp` (472 x 67), `bar.boss.wide.webp` (sideways).
4. Stands in today: the revision-2 plate, on every use. Two uses now have landed pieces of their own: `plate.lesson.frame.png` (1189 x 133) and `plate.name.mount.png` (1416 x 154; dark plate, thin gold line, cut corners, a rivet each end, SEEN).
5. Lacking. Size for the boss plate: 3 x (603 x 53) = 1809 x 159 px. Model: the three crops. A reference exists on four shapes; the sideways one is a different form.
6. Recommendation: REUSE for two uses, PAINT for the boss plate. Lessons take `plate.lesson`, the stall name takes `plate.name` (both landed). The boss name plate: | 3.5 | `plate.pointed`: the lord's name over the bar, boss_bar and hud | painted per shape: gold rim, pointed ends, a small gold mark at each end; sideways a plain octagon | `plate.pointed.webp`, `.ipad.webp`, `.computer.webp`, `R6 UI57-2_m2` | 1809 x 159 px | ends fixed, middle stretches |. Why: the passed revision-2 piece already serves; a repaint only brings it nearer the painting. Lowest need of the fifteen.

## O1 the parchment face as a separate floor

1. Uses (MEASURED):

| Drawn as | Screen | Layouts per shape | Largest: computer, iPad, sideways, upright | Smallest |
| --- | --- | --- | --- | --- |
| `<weapon> foot`, part `floor.parchment` | chest (up to 10), teach_captions (1) | up to 10 | 383 x 161.5, 197 x 144, 203 x 94, 267 x 68.5 | 252 x 40, 197 x 28, 114 x 23.5, 142 x 23.5 |
| card faces in level_up | level_up | | "floor.parchment ... drawn 319.61x156.61", tiled, factor 1.506 (measures file) | |
| `selected purchase`, part `panel.parchment.frame` | upgrades 9, buy_confirm 2, refund_confirm 2 | 13 | 487 x 721.5, 424 x 532, 329 x 252, 323 x 299.5 | |
| strips drawn by code: `recipe`, `what it used`, `<weapon>, line # rank` | evolution 2, fusion 1, chest 1 | | 633 x 105, 437 x 73, 335 x 58.5, 282 x 58.5 (layouts on disk at 150%) | |

Note on the strips: "STAND-IN: a strip of parchment drawn by code in the mean colour of floor.parchment, until the kit has the piece (P2-5, P2-59)".
2. Painting. The card foot on the Level up and Chest paintings, all shapes. Colour: painted (241, 197, 124), kit (229, 175, 105) (MEASURED by me earlier; order 1.1).
3. Crop. `strip.parchment*.webp` in `order_crops/`. No crop of a whole card foot alone: UNKNOWN whether one is wanted.
4. Stands in today: `floor.parchment` (revision 2, 1530 x 969, passed) and the code strips. A player sees a parchment a shade darker and browner than the painting.
5. Lacking. Nothing for a painter: size 3 x (383 x 161.5) = 1149 x 485 px, smaller than the piece that exists. The question is one of form (STATED, reference chat): "Is the card parchment a separate painted floor? Base brief asks."
6. Recommendation: REUSE. `floor.parchment` serves the card foot and the landed `strip.parchment.strip.png` (771 x 93) replaces the code strips. Difference from the painting: about 12 to 22 levels darker per channel (figures above). `panel.parchment.frame` has the fault "The left inside edge shifts too much" and is in the order already.

## O3 `toggle.track` off

1. Uses. No part name in the layouts; `<row> toggle` elements with no part (MEASURED):

| Rows | Screen | Layouts per shape | Box: computer, iPad, phones |
| --- | --- | --- | --- |
| Health bar under mount, Blood, Guide arrows | settings 7 to 8, save_notices 2 | 9 to 10 | 90 x 45, 68 x 34, 64 x 32 |
| Pause on focus loss, Quick chests, Mute in background | settings | 2 | the same |
| Right-stick facing, Controller vibration, Highlight enemy attacks | settings | 1 | the same |
| Hold click to steer (disabled) | settings, computer | 1 | 90 x 45 |

A `toggle_off` moment is among them.
2. Painting. The lead's question: no off toggle is painted on any shape in either round (SEEN). Round 6 UI69: I opened 26 of 40 files (all sixteen second takes on the phones, every iPad and computer file, the first-take moment 6 on both phones). Toggles show only on moment 6 and every one is On. The 14 not opened are first takes of moments 1 to 5, 7, 8 on the phones, whose second takes show no toggle. Round 5 UI34 boards, moment 6, four shapes: four toggles each (Health bar under mount, Blood, Flashing, Guide arrows), all On. Nearest painted thing: the on toggle.
3. Crop. `toggle.track.webp` (the painted on, `UI69-4_m6`). No off crop can be cut.
4. Stands in today: revision-2 `toggle.track.off.webp`. Opened beside the others (SEEN): revision-2 off, 395 x 198 (2 to 1), steel rim, thin gold inner line, dark charcoal face; revision-2 on, 394 x 198, the same steel rim, gold face; landed on, `redraw/toggle.track.on.png`, 273 x 117 (2.33 to 1), gold bevel rim, bright gold face, no steel; painted on, a gold capsule with a glossy ball knob and the word On inside. So off and on now differ in proportion (2 to 1 against 2.33 to 1) and in rim (steel against gold): a player flipping a toggle would see the track change shape. Settings DIFF (STATED): D28/A21, the word On inside the pill is painted, beside it is composed; S11, painted upright 103 x 36, composed 64 x 32.
5. Lacking. A reference: none exists. Size: 3 x (90 x 45) = 270 x 135; the landed on is 273 x 117.
6. Recommendation: CODE. The code draws the off track from the landed on piece: its outline at 273 x 117, the face tinted to the dark of `button.disabled.plate.png`, the rim's gold dimmed, the landed `knob.round` at the left. Why: it keeps one shape for both states, which the player needs more than a new painting no reference backs. If the lead does not accept a form no painting shows, it is BRANDON: the reference run would paint the Settings toggles row with one toggle Off.

## O4 `node.open`

1. Uses. No layout draws it (MEASURED). land_view `seal #` uses part `node` with states cleared, current, locked only: 128, 92, 56, 52 square (computer, iPad, sideways, upright), in 11, 10, 10, 17 layouts. `screens/land_view.py` line 625 names a state `open` for the panel rows only.
2. Painting. None found (STATED in the order, line 319, and nothing seen today). Nearest: `node.current`, landed.
3. Crop. None; nothing to cut.
4. Stands in today: nothing is drawn. Revision-2 `node.open.webp` (350 x 352, passed): a steel scalloped ring with a gold inner ring, dark face; `node.locked` is the same without the gold ring (SEEN).
5. Lacking. A use. If one comes: 3 x 128 = 384 px.
6. Recommendation: DROP from the held list. No screen draws it, so no screen loses anything; the passed revision-2 piece stays in the kit if a state `open` is ever laid.

## O5 scrollwork flourish rules (credits)

1. Uses (MEASURED): credits, `well rule, top (STAND-IN: flourish rule)` and `well rule, foot (...)`, part `divider`; 4 layouts per shape; 395 x 24, 280 x 20, 160 x 18, 200 x 18 (computer, iPad, sideways, upright). No content.
2. Painting. Round 5 UI46, picture m5, four shapes (STATED, credits DIFF lines 12 to 15). SEEN by me only in the writer's sheet `dk_compose/out/credits/look/first_viewing_computer.jpg` (upper half): a thin gold line across the well with a diamond at the middle and a scroll curl each side of it, at the top and at the foot. I found no full-size file of that picture (looked in `tdr/references/drafts/round-5/`, `r6_drafts`, `tdr_r6/references`, `/tmp/ref/`): only the boards `Round 5 UI46-1..4`. Where the full-size one is: UNKNOWN.
3. Crop. `flourish.rule.credits.look.webp` (480 x 46), cut from the look sheet, which is scaled down. It shows the form and is not fit to paint from. `flourish.ride.webp` and `timer.flourish.webp` are other flourishes.
4. Stands in today: the kit's `divider` (fault: "The centre diamond interrupts the plain run."). Credits DIFF C8 (STATED): "The scrollwork flourish rules at the top and foot of the well. The kit's diamond rule stands. STAND-IN." SEEN in the same sheet: the composed rule is a short plain line with a diamond, no curls.
5. Lacking. A model at painting size. Size: 3 x (395 x 24) = 1185 x 72 px. The lead's mails say nothing of it by name (the scrollwork in `TO-REF-CHAT-0937-mail8-answers.md` is the plinth's). The record of landing 8 says it is not painted (STATED by the lead's 10:15 AM mail).
6. Recommendation: PAINT, once the full-size picture is found. Row: | O5 | flourish rule: top and foot of the credits well | Missing; the diamond divider stands | `flourish.rule.credits.look.webp` (form only), Round 5 UI46-1 m5 | 1185 x 72 px | middle (diamond and curls) fixed, the line each side stretches |. Why: it is the only ornament in an else empty well.

## O6 the cream New ribbon on a card

1. Uses (MEASURED): `badge New`, part `badge` iron, content `run.card.badge_new` ("New").

| Screen | Layouts per shape | Box: computer, iPad, sideways, upright |
| --- | --- | --- |
| level_up | 12 | 75 x 36, 49 x 24, 44 x 20, 44 x 20 |
| banish_confirm | 2 | the same |
| teach_captions | 2 | the same |

2. Painting. Computer `UI58-1_m1` (the Whetstone card): a cream ribbon with notched ends and the word New, about 133 x 35 px at (1267, 374) of the 1672-wide picture (SEEN). The same picture has cream `Evolve Ready` and `Mutation` tags. The upright `UI58-3_m1 take 2` paints New as a small dark pill (SEEN). iPad and sideways: UNKNOWN, not opened for this.
3. Crop. New: `ribbon.new.card.webp` (168 x 58).
4. Stands in today: the iron badge. Note on the kind pills: "STAND-IN: badge iron for the pale kind pill of the painted card (G2R-13 point 28)". A player sees a dark iron tag where the computer painting has a cream ribbon.
5. Lacking. Size: 3 x (75 x 36) = 225 x 108 px. Model: the crop. A reference exists on one shape.
6. Recommendation: REUSE the landed `pill.pale.pill.png` (206 x 54) for New and the kind pills. It differs from the painting by its ends: a pill has round ends, the ribbon has notched ones. The landed `tag.new.tag.png` (240 x 87) is a gold octagon with a rivet each end (SEEN) and is further from the painting. If the lead wants the notches: PAINT, | O6 | ribbon New on a card, level_up | Missing; iron badge stands | `ribbon.new.card.webp`, `R6 UI58-1_m1` | 225 x 108 px | ends fixed, middle stretches |. The ribbon is the better screen on the computer; the upright painting itself uses a dark pill.

## O7 lesson input icons, key caps, stick

1. Uses: every input sign (MEASURED).

| Sign | Part | Screen | Shapes | Size |
| --- | --- | --- | --- | --- |
| `touch icon: ring shade`, `the ring`, `the knob, pushed` | drawn by code | teach_captions | iPad, both phones | iPad 38, 36, 14.5; phones 27.5, 25.5, 10 |
| `key cap <key>` (W A S D, digits) | `key.square` | teach_captions | computer | 35.5 |
| `tool reroll/hold/banish/skip cap` R, H, B, S | `key.square` | teach_captions | computer | 35.5 |
| `controller icon: left stick` | `cap.stick` | teach_captions | computer, sideways | 35.5, 24 |
| slot caps: letters, digits, arrows, brackets; states empty, listening | `key.square` | remap_keys | computer, iPad | 43, 29 |
| Esc, Tab, Enter, Space, Menu, Options, PageUp, PageDown, LT L2 ZL, RT R2 ZR | `key.wide` | remap_keys | computer, iPad | 69 to 152 x 43; 46.5 to 106 x 29 |
| L, L1, LB, R, R1, RB | `cap.bumper` | remap_keys | computer, iPad | 69 x 43; 46.5 x 29 |
| A, B, X, Y and the four shapes | `cap.round` (also listening) | remap_keys | computer, iPad | 43; 29 |
| + | `cap.small` | remap_keys | computer, iPad | 80 x 43; 54 x 29 |
| legend caps (Enter, Esc, A, B, bumpers) | `key.wide`, `cap.round`, `cap.bumper` | remap_keys | computer, iPad | 35.5 high; 28 high |
| `touch stick`, `stick ring`, `stick knob` | drawn by code | hud | iPad, both phones | iPad 203, 143, 58; phones 162.5 to 243.5, 114 to 172, 46.5 to 69.5 |

remap_keys has layouts on the computer and the iPad only.
2. Painting. Which are painted (SEEN): a tapping hand with gold rings on the lesson plate, Round 5 `UI29-3_m1`, about 69 x 76 px; a mouse, Round 5 `UI29-1_m1`, about 53 x 75 px. This corrects the order ("no painting shows one"). Not painted: any key cap, any controller cap (STATED, remap DIFF lines 8, 30, 74), the left stick.
3. Crop. New: `icon.lesson.touch.webp` (95 x 98), `icon.lesson.mouse.webp` (78 x 98).
4. Stands in today: the revision-2 caps (all passed but `cap.dpad`) and the code-drawn ring and knob. teach_captions DIFF point 3 (STATED; R by R8, LR341): composed the ring and knob for touch, W A S D caps for the computer, the left stick for the controller.
5. Lacking. For hand and mouse: models exist; size 3 x 38 = 114 px. For caps: no reference exists.
6. Recommendation: REUSE the passed caps; nothing to paint. For the lead: the painted hand and mouse pull against R8 and LR341, which set ring and knob, W A S D and stick. I would keep the ruling: its signs show the control the lesson teaches, the painted hand and mouse show only the device. If the lead prefers the paintings, the two crops are the models.

## O9 `slot.hud`

1. Uses (MEASURED): hud, part `slot`, as `weapon slot #` and `relic slot #`: computer 72 x 72 (12 layouts), iPad 44 x 44 (14), sideways 28 x 28 (16), upright 24 x 24 (16). No content (the weapon's picture lies in it).
2. Painting (MEASURED by me earlier, `notes.md`): sideways 31.8 x 27.7 pt, rim 1.8; iPad 43.8 x 44 pt, rim 2.1; computer 72.3 x 73.5 px, rim 4.6; about 59 to 60 px in the paintings. Files: `UI57-4_m2`, `UI57-2_m2`, `UI57-1_m2`, upright `UI56-1 take 2`.
3. Crop. New, one slot each: `slot.hud.sideways.webp` (72 x 70), `slot.hud.ipad.webp` (72 x 73), `slot.hud.computer.webp` (73 x 73), `slot.hud.upright.webp` (61 x 62). Older: `hud.left/right.*.webp`, `slot.webp`.
4. Stands in today: the kit's `slot` (414 x 414, passed), made for the larger slots of the menus. hud OPEN line 12 (STATED): "HUD slots 23.5, 32.5 by 28, 44, 69 (eye)".
5. Lacking. Size: 3 x 72 = 216 px; the lead's PROPOSAL (4:56 AM, answer 1 (c), `TO-REF-CHAT-0456-mail2-answers-a.md`): a second skin `slot.hud`, square, 220 px. Model: the four crops.
6. Recommendation: PAINT. | O9 | `slot.hud`: the twelve slots of the HUD | painted with a thin rim (1.8 pt, 2.1 pt, 4.6 px) at 24 to 72; the kit has the menu slot only | `slot.hud.computer.webp` and three more, `R6 UI57-1_m2` | 220 px square | none (fixed) |. Why: the HUD's slots are on screen the whole run, and the paintings give them a rim of their own on four shapes. I did not lay the kit's `slot` beside the crops at 24 pt today: how far it is off at that size is UNKNOWN.

## O10 `plate.lock.stable`

1. Uses. No such part (MEASURED). Drawn in its place, stable:

| Drawn as | Layouts | Box: computer, iPad, sideways | Content |
| --- | --- | --- | --- |
| `detail plate`, part `plate.row` | 9 per shape | 438 x 247, 496 x 101, 328 x 73 | |
| `padlock on the detail plate` | 3, 2, 2 | 72, 48, 39 | |
| `lock line #` | 3, 2, 2 | 398 x 36, 266 x 24, 213 x 19.5 | `menu.map.lock_place`; painted "Giant Boar / Beat Castellan Vane / Borderland Keep • Level 10" |

The upright phone has a `foot bar` (`plate.row`, 361 x 64) and no lock plate.
2. Painting (SEEN): sideways `UI76-4_m1 take 2`, 283 x 73 pt; iPad `UI76-2_m1`, about 921 x 150 px (651 x 106 pt); computer `UI76-1_m1`, about 301 x 277 px. There is no upright UI76 painting (STATED, stable DIFF line 15).
3. Crop. `plate.lock.stable.webp`, `plate.lock.stable.computer.webp`; new `plate.lock.stable.ipad.webp` (950 x 175).
4. Stands in today: `plate.row` with a padlock and three lines laid on it (stable DIFF A16). Landed since: `plate.row.normal_t3.webp` (2040 x 478, STATED by the lead's 10:15 AM mail).
5. Lacking. Size: 3 x (496 x 101) = 1488 x 303 (iPad form); 3 x (438 x 247) = 1314 x 741 (computer form). Model: the three crops. The lead's point 21 (`TO-REF-CHAT-0456-mail2-answers-b.md`, PROPOSAL): the form of entry 2.8, priority 3.
6. Recommendation: REUSE the landed `plate.row` with the landed `icon.padlock.png` on it. How it differs from the painting I have not measured against the new `plate.row.normal_t3`: UNKNOWN. The padlock and words are laid by the screen either way, so a plate of its own would add only the rim.

## RI.22 the wing

1. Uses. No wing in any layout (MEASURED). Drawn in its place:

| Drawn as | Screen | Layouts per shape | Box |
| --- | --- | --- | --- |
| `mount cue cut-out #` (the mount's own picture) | evolve_fuse_choice 5, evolution 2, fusion 1 | 8 | 40 x 31 to 67 x 52.5 (computer), 32 x 25 to 48 x 37 (iPad), 24 x 18.5 to 48 x 37.5 (phones); some of these boxes are from layouts on disk at 150% |
| `mount cue pill`, part `pill.dark` | evolution 2, fusion 1 | 3 | at 100% (measures): 503 x 73.5, 313 x 51.5, 273.5 x 42, 254 x 42 |
| `mount cue` (the words) | the same three | 8 | longest: "Your mount gains Blightborn and Scorched Earth." |

Note: "STAND-IN: pill.dark for the gold-rimmed dark pill; the mount cut-out for the wing sign (evolution O10; point 44)".
2. Painting. `R6 UI84-3_m1` (upright), about 30 x 24 pt (STATED, order line 305). Other shapes: UNKNOWN.
3. Crop. `icon.wing.webp` (87 x 74): a gold wing (SEEN).
4. Stands in today: the mount's cut-out. evolve_fuse_choice OPEN O10 (STATED): "no wing icon is in the kit".
5. Lacking. Size: 3 x (67 x 52.5) = about 200 x 158 px. Model: the crop (small). The writer's question (STATED): "Should wing be dropped?"
6. Recommendation: DROP. The line says what the mount gains and the mount's own picture beside it tells the player which mount; a wing would say less. The screen loses a small gold sign painted on one shape. Landed `pill.dark.riveted.png` (821 x 156) may serve the gold-rimmed pill: not compared, UNKNOWN.

## RI.25 the six element marks

1. Uses (MEASURED): stable, `line <element> icon`, `icon.element.fire`, `.storm`, `.steel`, `.frost`, `.holy`, `.blight`; 9 layouts per shape; 62 (computer), 47 (iPad), 52 (both phones) square.
2. Painting. All six are painted, each in a gold ring (SEEN): computer `UI76-1_m1`, ring about 68 px across (about 78 px of 1920); iPad `UI76-2_m1`, about 43 px. Sideways `UI76-4_m1 take 2` shows two. Flame, lightning bolt, shield, snowflake, sun, green drop.
3. Crop. New: `icon.element.fire.webp` and five more, 84 x 84 each, from the computer painting. Old: `medallion.element.webp` (two of six).
4. Stands in today (STATED, stable DIFF T3): "Lettered discs; Storm and Steel both read ST". A player cannot tell Storm from Steel.
5. Lacking. Size: 3 x 62 = 186 px. Model: the six crops (84 px each, small but whole). The ring is landed: `medallion.element.medallion.png` (118 x 120, gold ring, black face, SEEN).
6. Recommendation: PAINT. | RI.25 | six element marks, stable | Missing; lettered discs stand, two read alike | `icon.element.<name>.webp` x 6, `R6 UI76-1_m1 - Clean` | 186 px square, clear ground, to sit in `medallion.element` | none |. Why: it mends a fault a player meets (two marks that read the same).

## RI.26 the nine achievement emblems in a gold ring

1. Uses (MEASURED): codex_achievements, `PLACEHOLDER ART OWED: emblem achievement_<id>`, content "ART"; 76 (computer, 3 layouts), 56 (iPad, 3), 48 (sideways, 4), 56 (upright, 4) square.
2. Painting. All nine are painted (SEEN): computer `UI79-1_m1`, ring about 125 px across (about 144 px of 1920); iPad `UI79-2_m1`; upright `UI79-3_m1 take 2`. Sideways `UI79-4_m1` gave five. The nine: banner with a sun, horse head, crown, anvil and hammers, crossed swords in laurel, heart on a shield, six flames, two skulls with bones, open book.
3. Crop. New: `icon.achievement.<id>.webp` x 9, 152 x 152 each, from the computer painting. Old: `icon.achievement.webp` (five of nine).
4. Stands in today (STATED, codex_achievements DIFF A13): "The nine emblems are not drawn (art owed): the library's placeholder". A player sees nine boxes that read ART.
5. Lacking. Size: 3 x 76 = 228 px. Model: the nine crops. The lead's additions name the emblems (`TO-REF-CHAT-0208-kit-redraw-additions.md`, `LEAD-ADDITIONS.md`).
6. Recommendation: PAINT. | RI.26 | nine achievement emblems, codex_achievements | Missing; a placeholder reads ART | `icon.achievement.<id>.webp` x 9, `R6 UI79-1_m1 - Clean` | 228 px square, each in its gold ring | none |. Why: the worst of the fifteen on a player's screen today.

---

## The fifteen in one table

| Entry | Recommendation | Reference exists | How sure |
| --- | --- | --- | --- |
| 2.7 | CODE | yes, upright | middling: PAINT is as fair |
| 3.25 | PAINT | yes | sure; corner size owed |
| 3.29 | DROP (P2-30), else PAINT | yes, three shapes, new | for the lead |
| 3.5 | REUSE two uses, PAINT boss plate | yes | sure |
| O1 | REUSE | yes | sure |
| O3 | CODE, else BRANDON | none | least sure |
| O4 | DROP | none | sure |
| O5 | PAINT | board and look sheet only | unsure: no full-size model found |
| O6 | REUSE `pill.pale`, else PAINT | yes, computer | middling |
| O7 | REUSE; hand and mouse for the lead | hand and mouse only | for the lead |
| O9 | PAINT | yes, four shapes | sure |
| O10 | REUSE `plate.row` | yes, three shapes | middling: not compared with the new plate |
| RI.22 | DROP | yes, upright | sure |
| RI.25 | PAINT | yes, all six, new | sure |
| RI.26 | PAINT | yes, all nine, new | sure |
