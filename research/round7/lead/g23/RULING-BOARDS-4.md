# Overlapping marks after the second reading, and the Bolt track's eight strengths

Project Planner (lead). Written 1:38 PM MT, Mon Nov 30, 2026 (clock read). PROPOSAL of the lead throughout, under Brandon's words of about 12:30 AM MT, Nov 30, 2026: "any decisions that come up? Let's go with your best recommendation. Just make sure you actually think it through and make the right decision. Remember the easiest fastest option isn't always the best." Replaces BD4 of `RULING-BOARDS-3.md`, which I ruled at 12:32 PM MT today and now withdraw. BD1's rule and BD5 (a) stand. Adds BD6 (the table of eight). Orders two proofs that block nothing (`ORDER-6-builder.md`).

## The second reading (MEASURED)

Twelve fresh seats; the four scenes of the first reading reduced to half size as the phone's stand-in; four ways; each page read by three seats. Counted by me from the seats' own `answers.txt` against the builder's key (`honest_paint_4/overlap2_lead/`). My count and the builder's `score.py` agree on every right answer.

| Way | DANGER right | RIDE right | UNDER right | FIRST right | Called easiest | Called hardest |
|---|---|---|---|---|---|---|
| 1: every mark painted over the last, washes stack, every dark rim whole | 12 of 12 | 12 of 12 | 11 of 12 | 12 of 12 | 19 of 24 | 0 of 24 |
| 2: one wash over the union, every dark rim whole | 12 of 12 | 12 of 12 | 10 of 12 | 12 of 12 | 5 of 24 | 0 of 24 |
| 3: one outline round the union, pale inner lines 3 px (my ruling of 12:32 PM) | 12 of 12 | 12 of 12 | 11 of 12 | 12 of 12 | 0 of 24 | 23 of 24 |
| 4: as 3, the pale inner line 6 px | 12 of 12 | 12 of 12 | 11 of 12 | 12 of 12 | 0 of 24 | 1 of 24 |

- Each seat voted on two last pages (S1 and S3, the four ways side by side), so there are 24 votes.
- Every UNDER miss is in S1, in every way alike, and every one is a Hook cone left out: the two small cones lie under the rider, the Bolt's band and the disk. That is the scene, not the paint.
- By the rule I wrote before any seat read (`RULING-BOARDS-3.md`, "How it is judged"), way 3 stands only if it is called easiest more often than ways 1 and 2 together. Nobody called it easiest. It falls, and way 4 does not rescue it.
- The readers' reasons agree with one another. Seat 2: "D keeps a full dark edge on every area and darkens where they stack, so I can see both each shape and how many cover the rider; B's inside edges are thin pale lines that vanish against the pink and the grass". Seat 3: "the bright pink inner lines look like the bright timing bar". Seat 8, the one dissent on the stacking: "B's darker stacking gets muddy where four overlap".
- Seen by me at the seats' size: `overlap_seats_2/pictures/last_picture_1.png` (S1) and `last_picture_5.png` (S3), and the sixteen pages in four montages. I agree with the seats. In way 3 the small cone inside the disk of S3 is a thin pale thread and nearly gone; in way 4 the thick pale lines read as loops of the Bolt's bright bar.

## What the two readings say together

- Reading 1 (nine seats, one picture pixel to one screen pixel; asked how many attacks, is he in danger, which way out; the vote asked "in the middle of play"): way 3 called easiest 9 of 9, way 1 hardest 7 of 9. Their reason: one dark edge is the edge of safe floor, and heavy dark lines crossing under the rider look like edges that are not there.
- Reading 2 (half size; asked also which attacks cover him and which lands first; the vote asked "in the middle of play on a phone"): the table above. Their reason: thin pale lines vanish, and a small attack without its own dark edge is lost.
- Right answers do not separate the ways in either reading. The votes do, and they point opposite ways. Three things changed between the readings: the size, the questions, and the words "on a phone" in the vote. Which of them turned the votes is UNKNOWN.
- Why it matters: the game is "Browser first; phone (upright by default, sideways available), iPad as its own layout, computer" (`game-plan/SPINE.md` line 57, Brandon's). The plan draws 96.4 px per L on both phones, 98.5 on the iPad and 80.0 on a 1920 x 1080 computer screen (`game-plan/SCREENS-run.md` lines 56 to 59). My arithmetic, with start values of my own (phone at 30 cm, iPad at 40 cm, a 24 inch screen at 60 cm): 1 L is about 5.3 mm on the phone and about 22 mm on the computer screen, so a mark looks about twice as large to the eye on a computer as on a phone, and about 1.3 times as large on an iPad. Reading 2 stands in for the phone. Reading 1 is nearer the computer.
- The two failures are not equal. At the phone's size way 3 loses a whole attack from sight. At full size way 1 shows everything and is called busy. A paint may be busy; it may not hide an attack.

## Ruled

BD4 (second ruling). Overlapping marks are painted way 1, with the wash's stacking stopped at two. Short name: 1c.
1. Every mark that hurts is painted whole, exactly as it is painted alone (LR333, BD1, BD3): its wash, its fronts, its dark outer line, its pale inner line. Nothing of a mark is left out or drawn differently because another mark lies over or under it.
2. Marks are painted one over another in the order they land: the one that lands last is painted first, the one that lands soonest is painted last, on top. Ties keep the order the attacks began in. (Point 4 of the first BD4, unchanged.) A later mark's wash therefore lies over the fronts and lines of the marks under it, as on the pages the seats read; the mark that lands soonest is never tinted by another.
3. The wash stacks once. Floor under two marks carries the wash twice. Floor under three or more also carries it twice, never more. In painting order: a mark's wash is not laid on a pixel where two washes already lie.
4. Fronts, lines and the Bolt's track are not counted or capped: each mark's are painted at full strength in its turn.
5. When a mark lands and leaves, no other mark's shape or lines change.
6. Only marks that hurt the rider are painted this way (point 7 of the first BD4, unchanged).
7. Settings: `mark_overlap_paint = stacked`, `mark_overlap_wash_cap = 2`, `mark_draw_order = soonest_on_top`. Retired: `mark_overlap_paint = union`, `mark_overlap_inner_line`.
8. For the build, a way to do it and not a rule: one counter per pixel (a stencil). A mark's wash is drawn where the counter is under two and raises it; then that mark's fronts and lines are drawn. That is the picture's painting order exactly.

Why way 1 and not way 3:
- At the phone's size 19 of 24 votes call it the easiest and none the hardest; way 3 is called the hardest in 23 of 24.
- It is what the action games that could be seen do. STATED by `/root/overlap_practice_reader` (`research/round7/reports/overlap_practice_reader/practice.md`; I did not open its sources): World of Warcraft 11.1, WildStar, Soulstone Survivors and Hades II paint each warning whole, Final Fantasy XIV keeps whole rims; Vampire Survivors and Survivor.io UNKNOWN; one outline round a union is strategy-game practice. Brandon, Nov 28, 2026: "You do research and do what our competitors do."
- A player who rides out of the first attack onto floor the second has not reached yet needs each attack's own edge and its own clock. That is the better game, and one outline gives it up at the phone's size.
- One paint for every device. A player who plays in the browser and on a phone should not learn the warnings twice.

Why the wash stops at two (my own probe, `g23/probe_cap/`, seen by me; not a blind reading):
- MEASURED by arithmetic on the builder's numbers: one wash weighs 0.30, two 0.51, three 0.657, four 0.76, five 0.832. A solid front weighs 0.82. The solid front is the sign that an attack is about to land, so a pile of attacks that have only just begun must never look like one.
- The plan lets two, three or four warnings run at once by land (`game-plan/ENEMIES-behaviours.md`, the table "Across all eight lands": LA1 to LA3 two, LA4 to LA7 three, LA8 four), boss patterns apart. Four deep reads 0.76 without the cap.
- Seen: eight marks piled on LA1 (`probe_cap/cap_dense_half.png`, `cap_dense_full.png`). Uncapped, the middle is as dark as the Ram lane's charged band beside it and the lines inside it sink. Capped at three the pile is still close to the solid's colour. Capped at two the pile is plainly a wash and every line reads.
- A player does the same thing under two attacks as under four: he leaves. Nothing he acts on is lost.
- What the seats read is untouched where it counts: in S3 nothing changes (two deep at most); in S1 12,238 px change (three and four deep). My painter with no cap is the builder's way 1 byte for byte on S1 and S3 (0 px differ).
- Why not way 2 (no stacking at all): 19 votes to 5, and the reasons name the darker fill where marks stack.

## The case against, and the reading ordered for it (reading 3)

- At full size nine of nine preferred one outline, and seven called way 1 the hardest. On a computer that complaint may hold.
- A candidate that answers it without hiding anything, seen by me only (`probe_cap/five_S1_half.png`, `five_S3_half.png`, `five_S1_full.png`, `five_S3_full.png`, and the S3 cone enlarged three times): 1c, except that a mark's dark outer line is drawn thinner where it lies inside another mark's painted footprint. The outline round everything stays the heaviest line; every attack keeps its own dark edge. At 4 px (way 5) it is to my eye nearly as firm as 1c at half size and plainly calmer at full size. My eye is not a proof.
- Its cost, said now: when a mark lands and leaves, a stretch of another mark's dark line grows from the thin width back to 6 px. That is a small change beside way 3's, where the whole dark line comes and goes, but it is a change.
- Reading 3: the same four scenes and the same four questions, at both sizes, twelve fresh seats at each, the vote worded the same at both sizes with no device named ("in the middle of play"), so that the size is the only thing that differs. Four ways, a ladder of the inner dark line: 6 px (1c), 4 px (way 5), 2 px (way 5c), and none with one wash (way 3, as read twice already, the anchor).
- How it is judged, written before any seat reads. Half size stands for the phones and the iPad, full size for the computer; each size is judged apart.
  1. At a size, a way is out if on any of the four questions it has two or more right answers fewer than 1c (of twelve), or if it is called hardest in more than six of the 24 votes.
  2. Of ways 5 and 5c still in, one replaces 1c at that size only if it is called easiest at least six times more often than 1c (of 24). If both do, the one with more votes; level, way 5, the smaller change.
  3. If way 3 is called easiest more often than 1c, 5 and 5c together at a size, the readers at that size want the inner dark lines gone: the thinnest of 5c and 5 still in is taken there, and Brandon is told so with the picture.
  4. The same way at both sizes is one number for every device. Different ways are one paint with one number by device: the inner dark line's share of the outer line's width (1, two thirds or one third), phones and iPad from half size, computer from full size.
  5. Whatever the votes, way 3 is not ruled by this reading: it is the one way that hid an attack at the phone's size.
- Until reading 3 is scored, 1c is the ruling everywhere. The candidates differ from it only in the width of a dark line inside another mark, so a lay painted by code in between is run again, not lost.
- For the build's first looks, on a phone at arm's length and on a computer at the desk: overlapping marks.

## BD6. The Bolt track's faint stretch, eight lands (Board C4)

Seen by me: `honest_paint_4/boardC4_first_frame.png`, `boardC4_half_way.png`, `boardC4_raised_by_eye.png`, and the half-way cells of LA4, LA5, LA8 and LA1 at one to one. MEASURED by the builder (`boardC4_table.csv`: the faint stretch's mean L* less the wash beside it at the first frame).

| Land | `bolt_track_ghost_strength` | Reads at the first frame | How it was set |
|---|---|---|---|
| LA1 | 0.34 | +7.96 | the rule (8.0 L* over the wash) |
| LA2 | 0.24 | +10.46 | raised by eye from the rule's 0.18: the floor's own pattern is as strong as the track |
| LA3 | 0.30 | +11.08 | raised by eye from the rule's 0.22, for the same reason |
| LA4 | 0.50 | +6.23 | the cap |
| LA5 | 0.50 | +6.74 | the cap |
| LA6 | 0.22 | +7.97 | the rule |
| LA7 | 0.28 | +10.78 | raised by eye from the rule's 0.20, for the same reason |
| LA8 | 0.50 | +7.08 | the cap |

- The three raises are the builder's proposals. I looked at each beside the rule's cell and take them.
- These are the numbers for the floors measured, one crop per land. BD1's rule governs a floor that differs.
- The weak place, said plainly: on the three pale lands the lit stretch stands only 6.62 (LA4), 8.54 (LA5) and 7.83 (LA8) L* over the faint stretch at half way, against 14.95 on LA1 and 27.6 to 28.6 on the dark lands. At one to one I can find the tip on all three; on LA4 it is soft. The tip carries the Bolt's clock, so soft is not good enough on three lands of eight.
- The cause is head room: on a pale floor the pale colour stands only some 13 to 15 L* over the wash, and the faint stretch takes half of it. Lightness alone cannot give both the faint stretch and the lit one their step.
- Ordered (Board C5): the lit stretch drawn two more ways beside the present one. (a) A dark surround, as the cone's travelling arc already has: the kit's own way of making a line read on any floor, and what the plan asks of pale lands ("pale snow require the same dark red border, not a white-only warning", `ENEMIES-behaviours.md`, LA5). (b) A near-white core. Judged, written now: a way passes if the largest step in L* met along the track's middle across the tip is at least 12 on every land shown; among those that pass I rule by eye at both sizes; if my eye cannot separate them, the dark surround, which adds no colour. One way for all eight lands. Until then the Bolt's track is as BD1 has it, with this table.
