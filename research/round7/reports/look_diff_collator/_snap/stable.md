# Stable (UI76): composed against the painted references

Writer: /root/stable_layout_writer. Written Mon Nov 30, 2026, 9:37 PM MT. Composed pictures: the render that ended 9:13 PM MT, Text size 100%, real pieces.
Labels: MEASURED (I opened the sheet, or read the size off a 10 pt grid laid on the reference, or read it in my layout file; painted sizes are "about"), STATED (a named file says it), UNKNOWN, PROPOSAL (mine).
Letters: R a ruling says so; F a floor cannot be held otherwise; C the plan corrects the painting's content; K the kit or the art lacks the piece; B to be rebuilt to the reference. One letter per line is counted (the first).

## Sheets (MEASURED: 12 made, all opened)

| Sheets in out/stable/look/ | Reference (Round 6 clean) | What the painting shows |
| --- | --- | --- |
| stall_save_a_computer, mutation_preview_computer, locked_mount_computer | UI76-1_m1, 1671x941 | Destrier in the stall and in use, the Giant Boar tile selected with its lock plate, Fire and Storm at stage 2 |
| the same three, _ipad | UI76-2_m1, 1448x1086 | the same |
| the same three, _sideways_phone | UI76-4_m1 take 2, 1846x852 | the same |
| the same three, _upright_phone | UI80-3_m4 take 2, 852x1847 | the Stable dimmed under the lock prompt (there is no upright UI76 sheet) |

One painting holds three of my moments at once (stall, preview, lock), so each of the three is set beside it.
No reference of their own: horse_cloth, horse_cloth_stepper, earned_mount, tiles_scrolled, focus_tile_row, focus_tile_row_b (see the last section).

## Arrangement (what stands where)

| # | Shape | Reference | Composed | Letter | Reason, or how I rebuild and what I need |
| --- | --- | --- | --- | --- | --- |
| A1 | all | Header a thin bar (iPad about 47 pt): title centred, crest at its left, sprigs and gold rules at both sides | Title at the left beside Back, no crest, no rules | B | STATED LOOK.md: LR332 (6) L4 is the lead's to change. Rebuild with the new header. Need: the header part with centred title, crest and rules |
| A2 | all | No gold counter | Wallet pill at the right | R | RULINGS-6 rule WL |
| A3 | all | The mount's name on a plate at the stall's top left, `Equipped` in a pill beside it (upright: under it) | Name and status on a line under the stall (upright: at the page's foot) | B | Rebuild: name plate on the stall's top left; beside or under it the status: the `Equipped` pill, the two-line lock line, or `EQUIP`. Need: a name plate part that sits on a picture, and `w.pill` |
| A4 | all | Horse cloth as a strip closing the stall's foot: `HORSE CLOTH`, a rule, swatch, cloth name, `Equipped` pill | A separate row under the stall (phones: a row in the list) | B | Rebuild: the strip is the stall card's foot. M64 stays: with two cloths owned the strip is the stepper. Need: a strip plate that takes `w.stepper_row`'s arrows, and the swatch art (T7) |
| A5 | all | The stall keeps the Destrier while the locked Giant Boar tile is selected | The stall shows the selected Giant Boar, darkened, with a padlock | C | STATED SCREENS-menus.md line 545: the locked mount selected `is drawn darkened with the padlock` |
| A6 | all | No turn arrows, no plinth: the mount stands on the stall's straw | Two turn arrows in the stall's lower corners, a plinth mark | C | STATED line 509: the plinth turns in the Stable, arrows step 45 degrees. B inside it: the plinth is the stall's floor, not a slab |
| A7 | computer | Left column: stall, cloth strip, tiles in two rows (5 and 4) with the lock plate at their right, no-stats line at the foot. Right column: the preview at full height, legend box under the rows | Nine tiles in one row across the foot; preview a short column; detail line and cloth row under the stall | B | My proposal 3 departs here and I take it back for the computer. Rebuild as painted |
| A8 | iPad | Stall and preview; nine tiles in one row; no-stats line; lock plate centred at the foot | Stall and preview; detail line and cloth row; nine tiles; no-stats line | B | Same order as painted once A3, A4 and A12 are built |
| A9 | sideways | Three columns in view at once: stall with cloth strip; 3 by 3 tiles, no-stats line, lock plate; preview with six rows. No tabs | Stall, and one list at a time under two tabs (my proposal 1) | C | STATED line 502: `Stall beside one active list at a time`. F as well: the painted rows are about 41 pt high; six at the 48 pt touch floor are 288 pt, with the heading about 328, and the body is 301 pt. PROPOSAL: three columns as painted, tiles 3 by 3 always in view, the six rows scrolling inside the preview's frame (LR304, about 4 in view), no tabs. It needs line 502's `one active list at a time` ruled away |
| A10 | upright | Under the stall and the cloth strip: tiles 3 by 3, the no-stats line, the preview with six rows and its legend, all in view | Tiles in a strip that scrolls sideways; cloth row, heading and rows in a frame that scrolls (my proposal 2) | C | STATED line 502: `Stack stall, mount strip and mutation details`; the rows scroll inside a fixed frame (LR304). F as well: the painted rows are about 17 pt high and the legend about 9 pt; the floors are 48 pt touch and 11 pt type. PROPOSAL: the 3 by 3 grid as painted (all nine in view, no sideways scroll; by my sum about 232 pt high, to be proved in the build), then the no-stats line, then the preview frame with about 3 rows in view. It needs `mount strip` read as the grid |
| A11 | upright | The lock as a prompt over the screen with `BACK` | The two-line lock line on the pinned name line | R | RULINGS-6 M65; line 545 `Nothing pops up and no word BACK is drawn`. With A3 the pinned line becomes the name plate on the stall |
| A12 | iPad, computer, sideways | The lock in a framed plate with rivets: large padlock, a rule, name, two lines (iPad at the foot, about 650 by 105 pt; computer right of the tiles, padlock on top; sideways under the grid) | Name at the left and a small lock line at the right, no plate, no large padlock | B | Rebuild: the plate as painted. An owned mount: the plate holds the name and `EQUIP` (M64); the one in use: `Equipped` pill. Need: a detail plate part (panel frame, large padlock, `chrome.lock_line` at the painted sizes) |
| A13 | all | Heading, six rows and legend inside one iron panel with rivets | A heading strip, loose rows and loose legend lines | B | Rebuild: one panel. Need: `w.panel` with the shared section head inside it |
| A14 | all | Legend in an inset box at the panel's foot | Three plain lines under the rows | B | Rebuild: an inset box inside the panel. Need: an inset (well) part |
| A15 | iPad, upright | No-stats line centred between gold rules with diamonds | A small dim line at the foot | B | Rebuild with the shared ruled line. Need: a centred line between rules |
| A16 | computer | No key legend | Caps legend at the foot, left | R | RULINGS-6 M25 |
| A17 | all | Rows in the order Fire, Storm, Steel, Frost, Holy, Blight | Fire, Storm, Steel, Blight, Frost, Holy | C | STATED GAME-PLAN-text.md line 71 lists the elements in my order. UNKNOWN: I found no line that orders the Stable's rows; the lead rules |

## Size and weight

| # | Shape | Reference | Composed | Letter | Reason, or how I rebuild and what I need |
| --- | --- | --- | --- | --- | --- |
| S1 | all | The mount fills the stall: about 0.55 to 0.6 of its width, head near the top, flame over the frame's foot | 0.54 iPad, 0.48 sideways, 0.41 computer, 0.24 upright (88 pt wide in a 361 pt stall) | B | Rebuild: stall taller on the upright phone (painted about 130 pt), mount sized to the stall's height. F on the computer only: RULINGS-5 L14, the source is 515 px wide (drawn 408 now). K: larger mount pictures |
| S2 | all | `STABLE` capitals about 25 pt high on the iPad | 28 pt type, capitals about 19 pt | B | Size by G2R-13 |
| S3 | all | Row words bold white serif, about 22 pt on the iPad | 14 pt, regular, dim when the line is off | R | STATED LR317: the stage line `stays at 14 pt`. B if G2R-13 lifts it; weight and tone are B now |
| S4 | all | Row height about 33 pt iPad, 41 sideways, 17 upright; about 83 px computer | 52 pt and up on touch shapes; 73 px computer | F | STATED LR317: a tapped row is at least 52 pt high, touch space 48. The computer is B: painted rows are higher than mine |
| S5 | all | Tile (iPad about 110 by 133 pt): the picture fills the top two thirds edge to edge, name bold white about 16 pt in the foot | Tile 128 by 169 pt with a 104 by 58 pt picture and empty room | B | Rebuild: picture to the frame, name in the foot, no spare room. Need: the picture-tile form of the shared card |
| S6 | all | A locked tile keeps its picture's colour (computer: dimmed), a padlock about a third of the tile high on the picture's centre | Whole tile greyed, a small padlock in the top right corner | B | Need: a locked state of the card that keeps the colour and centres a large padlock |
| S7 | all | `MUTATION PREVIEW` gold capitals about 20 pt, centred, rules with diamonds at both sides | 16 pt at the left on an iron strip | B | The shared section head of G2R-13 |
| S8 | iPad | Lock plate: padlock about 50 pt, name about 24 pt bold, two lines about 18 pt | Name 18 pt, lines 14 pt, a padlock the size of a letter | B | Sizes by G2R-13 |
| S9 | all | Legend about 15 pt, white serif | 14 pt, dim | B | Face and tone by G2R-13 |
| S10 | all | `Equipped` in a gold-rimmed pill (stall, cloth strip, Destrier tile) | A gold word on the tile (my proposal 6); a word on the detail line | B | I take proposal 6 back. Rebuild: `w.pill`. To check at 150%: the pill inside the narrowest tile |

## Trim

| # | Shape | Reference | Composed | Letter | Reason, or how I rebuild and what I need |
| --- | --- | --- | --- | --- | --- |
| T1 | all | The stall is a painted stable: beams, lantern, straw | A placeholder field | K | Art owed: the stall backdrop |
| T2 | all | Flame at the hooves, lightning at mane and tail, painted on the mount | A stage painting laid on the Destrier; placeholder marks for a second line | K | Art owed: the 18 stage layers on a clear ground (M63) |
| T3 | all | Element medallions: a gold-rimmed disc with a painted icon | Lettered discs; Storm and Steel both read ST | K | `icon.element.*` is not in the kit |
| T4 | all | Stage selector: three round gems at the row's end (iPad about 18 pt across, 27 pt apart), lit gold up to the stage | Three chips lettered 1 2 3, 56 by 36 pt (my proposal 4) | B | Rebuild: three gems with `w.pips`. F if each gem is its own control (48 pt touch each). PROPOSAL: the row is the one control, a tap steps off, 1, 2, 3, so the gems keep the painted spacing. Need: round gem pips, lit and unlit |
| T5 | all | A row that is on: gold rim and glow | The same | MATCH | |
| T6 | all | A thin gold rule between the medallion and the words | None | B | With the rebuilt row |
| T7 | all | A cloth swatch picture in the cloth strip | None | K | Art owed: cloth swatches. The room is kept |
| T8 | all | Back: a gold arrow in a long notched plate | A pale arrow in a square box | K | The header's Back plate, for the lead's kit list |
| T9 | all | Stall, panel and plate in frames with corner rivets | Stall in a thin card frame without rivets | B | Rebuild: the panel frame for the stall and the preview |
| T10 | all | Selected tile: bright gold rim and glow | The same | MATCH | |

## My proposals against the painting

| Proposal | Departs from the painting? | Letter |
| --- | --- | --- |
| 1 sideways tabs | yes (A9) | C, F; replaced by the PROPOSAL in A9 if line 502 is ruled |
| 2 upright: detail line at the foot, cloth row in the scrolling frame, tile strip | yes (A3, A4, A10) | detail line and cloth row B; strip C |
| 3 nine tiles in one row | iPad no; computer yes (A7) | B on the computer |
| 4 stage chips 1 2 3; off line dim | yes (T4, S3) | B |
| 5 mount keeps one size; a tenth of the stall free over it | the size no; the free tenth yes (S1: the painted head is near the top) | B for the head room |
| 6 Equipped as a gold line | yes (S10) | B |
| 7 scrolling rows keep 8 pt from a button or tabs | not seen in the painting | F (8 pt touch gap) |
| 8 selection follows focus | not seen in the painting | stands |
| 9 Mount won | see out/mount_won/look/DIFF.md | |

## Moments and shapes with no reference: what I carry

- Upright phone, all moments: UI80-3_m4 take 2 for the Stable under the prompt (A10, A11), without the prompt.
- horse_cloth, horse_cloth_stepper: the cloth strip of UI76 (A4); the stepper's arrows at the strip's ends.
- earned_mount: the lock plate of UI76 (A12) with the name and a gold `EQUIP` (M64); upright: the name plate on the stall with `EQUIP`.
- tiles_scrolled: falls away on the upright and sideways phone if A9 and A10 are ruled (nine tiles in view).
- focus_tile_row, focus_tile_row_b: UI76 on each shape with the focus ring and the caps legend (M25).

## Counts (37 lines, by first letter)

B 20, R 4, C 5, F 1, K 5, MATCH 2.

## After G2R-13 Part 1 (added 10:20 PM MT; STATED: RULINGS-G2.md from "## G2R-13, Part 1"; role and kind sizes are the named values of points 7 and 13, in the order upright phone, sideways phone, iPad, computer)

Each B line, with the part and the size it will be built with:

| # | Part | Size and point |
| --- | --- | --- |
| A1 | `chrome.header()` in the crest form | Point 23: plate 72, 52, 96 w, 128 w; seal 30, 30, 40 w, 56 w; wallet plate 34, 34, 46 w, 64 w with `number`. Sideways: the short form of point 24 (seal at the word's left, no rule). Title in `title` by its steps (points 7, 8, 25) |
| A3 | A name plate on the stall (library; not in Part 1), `w.pill` | Name in `head` 24, 24, 40, 55 (a detail's name, point 7); pill word in `fine`. The gold-rimmed pill is not in the kit: `pill.dark` as STAND-IN (point 1, K) |
| A4 | A strip plate closing the stall, with `w.stepper_row`'s arrows | `HORSE CLOTH` in `label` 20, 18, 26, 32; the cloth's name in `value` 16, 16, 22, 34; arrows 48 pt touch |
| A7, A8 | Arrangement only | Point 1: each shape as its own painting |
| A12 | A detail plate (panel frame, large padlock; library) | Name in `head`; the two lock lines in `body` 16, 16, 20, 28, Bold (point 6); frame slice 29 (point 43) |
| A13 | `w.panel` holding head, rows and legend | Head by S7 |
| A14 | An inset box (content well, library) | Lines in `small` 14, 14, 18, 26, Bold, stacked at 1.1 (point 10) |
| A15 | A centred line between two rules (library) | `body`, Bold |
| S1 | Stall sized so the mount fills it | Point 1; F on the computer at 515 px (L14) |
| S2 | Header title | `title` 28, 28, 48 w, 72 w (point 7) |
| S5 | The picture tile | Point 29: one thin rim, the picture to the rim less half of `S.pad_s`, no second frame; name in `name` 18, 18, 26, 42 |
| S6 | The tile's locked state | Point 30: full colour, the padlock at its foot, a light dim of the ground at most. The stall follows it too (see OPEN.md, line 1) |
| S7 | `w.section_head(form='rules')` | Point 33 names the Stable's `MUTATION PREVIEW`: `section` 16, 16, 26, 39 |
| S8 | With A12 | |
| S9 | With A14 | |
| S10 | `w.pill` | Word in `fine` 12, 12, 16, 22; STAND-IN `pill.dark` |
| T4 | `w.pips` (round) | Point 31: 14, 14, 21, 26 at a pitch of 19, 19, 28, 36 (see OPEN.md, line 4) |
| T6 | A hairline in the row after the medallion (library row) | |
| T9 | The panel frame on stall, preview and plate | Point 43 |

Changed letters:
- S3 (row words): Part 1 sets every word in Vollkorn Bold (point 6), so weight and face are settled. The size stays R (LR317, 14 pt) until Part 2 answers OPEN.md line 5.
- A5: point 30 re-rules LR243 (1) `drawn darkened`. The locked mount is no longer darkened. Whether the stall shows it at all is OPEN.md line 1.

My proposals after point 2:
- Fall: 1 (sideways tabs) and the tile strip of 2, unless Part 2 keeps line 502 as it reads (OPEN.md lines 2 and 3); 2 (detail line at the foot, cloth row in the scrolling frame); 3 on the computer (withdrawn); 4 (chips 1 2 3; off line dim); 5's free tenth over the mount; 6 (withdrawn).
- Stand as floors, not as look: 7 (8 pt between a scrolling row's touch space and a button).
- Not about the look and not named by Part 1, so still a PROPOSAL: 8 (selection follows focus).
