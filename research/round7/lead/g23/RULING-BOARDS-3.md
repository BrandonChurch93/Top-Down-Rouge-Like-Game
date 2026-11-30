# Board C3, the overlap reading and Brandon's picture: what the lead saw and ruled

Note added 1:40 PM MT, Mon Nov 30, 2026 (clock read): BD4 as written below (one outline round the union, way 3) is WITHDRAWN. The second reading, judged by the rule this file itself sets, failed it. The ruling in force is in `RULING-BOARDS-4.md` (way 1 with the wash stopped at two). BD1's rule and BD5 (a) below stand; BD5 (b) waits for the third reading.

Project Planner (lead). Written 12:32 PM MT, Mon Nov 30, 2026 (clock read). PROPOSAL of the lead throughout; start values until the proofs named at the end are in. Adds to LR333 (`RULING.md`) and to `RULING-BOARDS-2.md` (BD1 to BD3). Made under Brandon's words of about 12:30 AM MT, Nov 30, 2026: "any decisions that come up? Let's go with your best recommendation. Just make sure you actually think it through and make the right decision."

## Seen by me (pictures opened)

- `honest_paint_3/boardC3_LA8_palest.png` and `boardC3_LA2_darkest.png` (1348 x 770 each). LA8 at 0.35, first frame: the faint track can be found but is the weakest thing on the board; at 0.50 it is plain, and at half way the lit bar is still plainly the brighter. LA2 at 0.35: plain; at 0.50 the faint track is close to a bar in its own right.
- `overlap_seats/pictures/last_picture_1.png` (S1 painted three ways, A B C = ways 1, 2, 3) and `picture_07.png` (S3, way 3). Way 3: one dark outline round everything that hurts; inside it each mark's own edge is a thin pale line; every front stays as on a single mark (the disk's solid centre with its dark ring, the lane's band with its dark front line, the cones' dark arcs, the Bolt's lit beam without a dark edge). The safe floor is one plain shape.
- `honest_paint_3/brandon_honest_paint.jpg` (1318 x 1802). The four pairs read. The page has two widths (the cone and lane pairs are narrow and centred, the Bolt and way-out pairs full width), so the text has two left edges; the shooter's cross hides the thin mark's end in the left Bolt cell; the lance tip touches a rim in the left way-out cell.

## The overlap reading (MEASURED by the builder's `overlap_lead/score.py` on nine blind seats; each seat read four scenes, each of the twelve pictures was read by three seats)

| Way | ATTACKS right | DANGER right | RIDE right | Called easiest | Called hardest |
|---|---|---|---|---|---|
| 1: every mark painted over the last, washes stack, every dark rim whole | 12 of 12 | 12 of 12 | 12 of 12 | 0 of 9 | 7 of 9 |
| 2: one wash over the union, every dark rim whole | 12 of 12 | 12 of 12 | 12 of 12 | 0 of 9 | 2 of 9 |
| 3: one wash over the union, a dark rim left out where it lies inside another mark | 12 of 12 | 12 of 12 | 11 of 12 (one seat one step off, S3) | 9 of 9 | 0 of 9 |

- What the reading shows: studied without a clock, all three ways can be read right, so the right answers do not separate them. The votes do: nine of nine found way 3 the easiest "in the middle of play", and seven of nine found way 1 the hardest. The readers' reasons agree with one another: one dark edge is the edge of safe floor; many dark edges crossing under the rider look like edges of danger where there are none.
- What it does not show: the pictures were read at one picture pixel to one screen pixel. A phone shows the same pixels about three times smaller, so whether the thin pale lines survive on a phone is UNKNOWN (proof owed, below). The count of attacks could be read from the grey disks that stand for the attackers, in every way alike (STATED by the builder; the readers' HOW lines say they counted disks), so the count does not test the paint. That is true to the game: the attackers' bodies are on the field.

## Practice (STATED by `/root/overlap_practice_reader` in `overlap_practice_reader/practice.md`, with its sources; I did not open the sources myself)

- Where it could see a clear picture, action games paint way 1 (World of Warcraft 11.1, WildStar, Soulstone Survivors, Hades II; Final Fantasy XIV keeps whole rims). Vampire Survivors and Survivor.io: UNKNOWN (no floor warnings seen in the first; one picture with two whole rings in the second).
- Way 3 is deliberate practice in strategy games' range rings (Beyond All Reason, Sanctuary: Shattered Sun, Planetary Annihilation) and in two small developers' write-ups.
- Players of the way 1 games complain of exactly the clutter the readers named; praise goes to a clear edge and to a front that moves.
- Its lean: way 3, if each area keeps its own moving front and the area that lands soonest is on top.

## Ruled now

BD4. Overlapping marks are painted way 3.
1. One wash over the union of every painted footprint that hurts, at one mark's strength. The wash does not stack.
2. One dark outline, round the union only. A mark's dark outer line is left out wherever it lies inside another mark's painted footprint. Its thin pale line stays whole, so each attack's own reach can still be found inside the union.
3. Every mark keeps its own front at full strength, drawn as LR333 and BD3 draw it on a single mark: the disk's solid centre with its ring, the lane's band with its front line, the cone's arc, the Bolt's lit beam on its faint track (the beam has no dark edge, LR333 point 6). The fronts carry the time, and they are not merged.
4. The mark that lands soonest is drawn last, on top of the others: its front and its pale line are never hidden by a later mark's solid. Ties keep the order the attacks began in.
5. Two solids that overlap are one solid strength (no stacking).
6. When a mark lands and leaves, the outline is drawn round what remains in the same frame. Everything LR333 says of a single mark (the outset of 0.47 L, the front on the footprint, the hit flash) is unchanged.
7. Only marks that hurt the rider join the union. A mark that does not hurt (a lesson's pointer, a pickup's ring) keeps its own look.
8. Settings for the plan: `mark_overlap_paint = union` with `mark_overlap_inner_line = pale`, `mark_draw_order = soonest_on_top`.
- Why, and where this leaves the bar "do what our competitors do" (Brandon, Nov 28, 2026): the two baselines show nothing usable on overlap; the action games that could be seen stack and cross, and their own players complain of it; nine of nine fresh readers found the joined outline easiest and none found it hardest; and guidance on colour says not to carry "two areas here" by a darker shade alone. The way that reads best won, not the commonest. The case against: no action game was found that ships way 3 for enemy warnings, so there is no player verdict on it; and a player who wants to stand in the later of two marks while the first goes off has only the pale line and the fronts to find the first mark's reach. The fronts answer the second: by the time a mark is about to land its solid has grown to its whole footprint. This is one of the decisions Brandon is shown, with the three-way picture.

BD1, closed as a rule; the numbers follow Board C4. The Bolt track is way 4, and its faint stretch is set by what is seen, not by one strength. MEASURED by the builder on Board C3 (first frame; faint track's mean L* less the wash beside it): strength 0.35 reads +4.87 on LA8, +8.17 on LA1 and +14.59 on LA2; strength 0.50 reads +7.08, +11.49 and +20.14; the lit stretch reads L* 75.49 on every floor. One strength is three different pictures.
- Rule: on each land the faint stretch is drawn at the strength, to 0.01, at which it measures 8.0 L* above the wash beside it at the first frame, by the builder's own measure on that land's floor; and never above 0.50, so that the lit beam stays plainly the brighter of the two.
- What that gives, from the three floors measured (my arithmetic between the builder's two strengths; the builder's bisection on Board C4 is the number): about 0.34 on LA1, which is the 0.35 picked by eye on Board C2; 0.50 on LA8, where the cap holds it at +7.08; about 0.19 on LA2.
- `bolt_track_ghost_strength` becomes a table of eight lands, written from Board C4 after I have looked at all eight. Where a floor's own pattern is as strong as the track (the builder saw LA8's tile seams compete at +4.87, and a pale stone showing through on LA2), the land's number is raised by eye on the board, and the board says so.
- Why: the player must find the whole track on the palest floor at the first frame, and must not take it for a lit beam on the darkest. Eight numbers in a table cost the build nothing.

BD5. Brandon's pictures.
(a) "Where the rider is hurt": one cell size for all four pairs (640 x 340), one left edge for all text, a caption over each column on every row that needs one; the shooter's cross in the left Bolt cell drawn small enough that the thin mark's round end shows beside it; the rider in the left way-out cell moved so the lance does not touch a rim. No word changes.
(b) A second picture, "When attacks overlap": the scene S1 painted the three ways, lettered A, B, C, with two lines laid by code: "Nine fresh readers were asked which they would find easiest to read in the middle of play. All nine chose C." and "Seven of the nine called A the hardest." and, small, "A is how most action games paint it."

## Proofs owed (order 5 to the builder, `ORDER-5-builder.md`)

- Board C4: the faint stretch by the rule above on all eight lands, first frame and half way, with the measured L* of the track, the wash and the lit bar, the floor's own unrest, and the table of strengths.
- The overlap reading again at half size. Why: the game's pixels on a phone are about 460 to the inch (STATED in the plan: 96.4 px per L is the upright phone at 3 px per point), so the eye gets about half of them at arm's length; each page is painted at 1:1 and reduced by a 2 x 2 average as a stand-in. Twelve new seats, four ways: 1, 2, 3 as ruled, and 4 (as 3 with the pale inner line at twice the width). Two new questions: UNDER (the letters of every attack that would hurt him where he stands), which needs one mark's own edge inside the union, the one thing way 3 gives up; and FIRST (which attack goes off first), which needs the fronts.
- How it is judged, written before any seat reads: way 3 stands if its DANGER and RIDE are not more than one answer behind way 1's, its UNDER is not more than two answers (of twelve) behind way 1's, and it is called easiest more often than ways 1 and 2 together. If way 3 falls short on UNDER and way 4 does not, way 4's line is ruled. If both fall short and way 2 does not, way 2 is ruled. If no way reads UNDER, the votes decide.
- The second picture for Brandon (BD5 b) is built after that reading, with its numbers.
- UNKNOWN until a build runs on a phone: how the pale line reads in the hand. A line for the build's first phone look: overlapping marks at arm's length.

## What goes to the reference chat now

Marks that overlap are laid by BD4 from now on; the label "overlap paint not ruled" comes off new lays. The Bolt's faint stretch uses 0.35 on every land until the table of Board C4 lands.
