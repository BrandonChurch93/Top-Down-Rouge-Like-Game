# Way-out re-check: boss cards LA3, LA4 and LA5 against LR458

Checker: `/root/gap_recheck_bosses_b`. Written Mon Nov 30, 2026.

Files checked, read whole from `origin/main` (head `beaeda0c`):

- `game-plan/boss-cards/LA3-blighted-mire.md` (239 lines), called LA3 below.
- `game-plan/boss-cards/LA4-scorched-wastes.md` (299 lines), called LA4 below.
- `game-plan/boss-cards/LA5-frostpeak-pass.md` (244 lines), called LA5 below.

Read beside them, for the numbers the cards inherit: `game-plan/ENEMIES-bosses.md` (called "kit" below), `game-plan/ENEMIES-behaviours.md`, `game-plan/BALANCE-feel.md`, `game-plan/BOSS-CARD-FORMAT.md`.

Script: `widths.py` in this folder. Its printed result: `widths_output.txt`. Every width below marked MEASURED comes from that script. I changed nothing in the plan.

## How I measured

- A place counts when a disk 1.16 L across fits there and touches no paint and no solid. So its centre is 1.05 L from every damage card shape (0.58 + 0.47) and 0.58 L from every solid. This gives the brief's three figures: 2.1, 1.63 and 1.16 L.
- A wedge between two lines from one point: clear width at distance d is `2 x d x sin(half the angle) - line width`. This is the shortest way across. The cards use the longer arc figure (`d x angle - line width`). The script prints both. Verdicts use the shorter one.
- Unpainted width is clear width less 0.94 L between two damage shapes, less 0.47 L against one solid.
- A boss body that blocks is a circle of radius 0.60 L (STATED, `BALANCE-feel.md` lines 225 and 469). Reach is (tell less 0.3 s) x 4.0 L/s (STATED, kit line 144).
- Many rows in these three cards only name a kit attack (B3, M1, M4, Bo3, S4, W4, R2, G4). The kit owns those words and numbers. I still give each such row a verdict, because the card inherits the way out. Where the words to change sit in the kit, the row says "kit owns the words".

## 1. Table, one row per place

Widths are in L. "dd" means between two damage shapes (needs 2.1). "ds" means damage shape to solid (needs 1.63). "ss" means two solids (needs 1.16).

### LA3 Blighted Mire

| # | File and line | Attack or rule | What the card says | Clear width at the named place | Unpainted width | Verdict | Proposal or note |
|---|---|---|---|---|---|---|---|
| 1 | LA3 line 7 | Land rule, LR29 | "reserve a path at least as wide as the shared safe gap" | No figure given | n/a | NOT A WIDTH | Names the shared gap without a number. It takes the new 2.1 L by name. No words to change. |
| 2 | LA3 line 28 | Headwater Stamp (B3) | "Outward Shockwave ring FX6-8, with proper reachable gap" | MEASURED: 70 degree gap is 1.147 x d wide. 1.15 at the band's inner edge (1 L). 2.1 from 1.83 L from the boss centre. 6.88 at 6 L. | 0.21 at 1 L; 1.16 at 1.83 L; 5.94 at 6 L | PASS | The gap counts from 1.83 L out to the wall. Reach is 2.8 L. Kit line 280 tests "the gap's near edge"; see the kit notes in part 5. |
| 3 | LA3 lines 32 to 35 | Bellside Sinkhole (signature) | "the marked `colossus.sinkhole.lip_width_L` = 1.5 L-wide arc" beside "a harmless solid disk of radius 2 L" | STATED: 1.5 (ss; no damage is live, line 35 "no contact damage after B2") | n/a (no paint) | PASS | 1.5 is above 1.16. UNKNOWN: whether the 1.5 L is measured out from the disk or along the arc. It passes either way. MEASURED: the disk's edge touches the Colossus's feet circle (2.6 - 2.0 - 0.6 = 0), so the lip is the only way round on that side. |
| 4 | LA3 line 52 | Five-Throat Fan (M1) | Card names kit M1 only. Kit line 320: "ride across the lines through one of the gaps, or ride wide of the whole fan" | MEASURED: gaps are 0.174 x d - 0.25. 0.19 at 2.5 L; 0.80 at 6 L; 1.84 at 12 L. 2.1 only at 13.48 L. | Below 0 inside 6.83 L (paint joins); 0.90 at 12 L | SENTENCE | Kit owns the words. The gaps never reach 2.1 L inside a ring 12 L across. They never reached the old 1.5 L either (10.04 L). The real way out is to ride wide. No card words change in this row. |
| 5 | LA3 lines 55, 62 | Ten-Glob Wall (M4) | "two empty slots"; "with a gap reachable and open for both" | MEASURED: one empty slot is 1.45 wide at 4.5 L from the mouths; 2.1 from 6.21 L (or 1.31 and 6.77 L if the slots are 10 degree bins) | 0.51 at 4.5 L (or 0.37) | SENTENCE | Kit owns the words (kit line 349, `marksman.wall.gap_L` = 1.6). The gap counts only from 6.2 L out. A rider 4.5 L away rides 1.78 L to get there; reach is 3.6 L. It is on the floor only when the ring has that much room behind him. PROPOSAL in part 5: leave the two empty slots side by side. |
| 6 | LA3 line 60 | Hydra signature, "Can do" | "Dodge across M1, approach from the side opposite the pool" | Same as row 4 | Same as row 4 | SENTENCE | PROPOSAL: "Dodge across M1, approach" -> "Ride wide of the M1 fan, approach". |
| 7 | LA3 line 54 | Backwater Submerge (M3) | "Four Landing rings and striped patches as kit" | STATED: rings of radius 0.7 L set 1.4 L apart (kit; LA4 line 66). They touch. | 0 between rings | NOT A WIDTH | No way out goes between the rings. The kit's answer is "ride round the caltrops". |
| 8 | LA3 line 81 | Quayside Lamps (Bo3) | "Four Landing rings FX6-7, clear centre" | MEASURED: hollow is 2.0 across on an axis (dd). Body to ring is 0.40 (ds, needs 1.63). Neck between rings on a diagonal is 0.54 (dd). | 1.06 across; below 0 at the body and in the neck | SENTENCE | No counted place lies inside the plus (grid count 0). The counted way out is to ride out of the plus: nearest counted place is 3.62 L from the boss, reach is 6.8 L. PROPOSAL: "clear centre" -> "centre not hit, but the counted way out is to ride out of the plus". Kit owns the main words; see part 5. |
| 9 | LA3 lines 85 to 88 | False Moorings (signature) | "`ferryman.pocket_count` = 3 damp bubbling spots"; "`ferryman.pocket_radius_L` = 1.4 L"; "arc wide of both"; "If there is no legal path away from both warnings, leave the pair inert" | UNKNOWN | UNKNOWN | UNKNOWN | The card gives no rule for how far the three pockets stand from each other, the wall or pillars. I cannot work out a width. PROPOSAL, if the lead wants one: add to line 85 "The rims of the three spots stand at least 2.1 L apart and at least 1.63 L from the ring wall and from any pillar." |
| 10 | LA3 line 109 | Double-Whine Cross (S4) | "Two independent Stampede lane FX6-4/5 fills, outlined from first lock" | MEASURED: each wedge of the X is 1.414 x d - 1.8. 1.03 at 2 L; 2.1 from 2.76 L from the crossing. | 0.09 at 2 L; 1.16 at 2.76 L | PASS | The card names no place in the wedge. The wedges count from 2.76 L out; reach is 3.6 L. With only the first lane filled, the rider rides 1.95 L sideways. Kit line 470 could name the place; see part 5. |
| 11 | LA3 lines 115 to 116 | Feeding Reach (signature) | "Use it only when the rider can reach clear floor beyond the rim" | No figure given | n/a | NOT A WIDTH | Open floor beyond a neutral rim. No gap between two shapes. |
| 12 | LA3 line 137 | Lantern Procession (W4) | "on both sides of one clear aisle 2 L wide (the gap's path)" | STATED: 2.0 (dd) | MEASURED: 1.06 | CHANGE | The aisle is the only way out and is 0.10 L short. PROPOSAL: "one clear aisle 2 L wide" -> "one clear aisle 2.1 L wide". New unpainted width 1.16. What else moves: see part 5, W4. |
| 13 | LA3 lines 140 to 142 | Bank Bells (signature) | "Two neutral bell stands sit 1.5 L inside opposite sides of the ring (`bellcaptain.bank.inset_L`)"; "out of the exit corridor" | No way-out figure | n/a | NOT A WIDTH | 1.5 L is where the stands sit, not a gap the rider must pass. "exit corridor" has no number. UNKNOWN: whether the stands are solid. If they are, 1.5 L to the wall is above 1.16 (ss) but below 1.63 (ds). |
| 14 | LA3 line 162 | Spawn Spill (R1) | Card names kit R1 only. Kit: "steer round the line, or cut across inside the Runner's curve" | No gap named (ring spacing not stated) | n/a | NOT A WIDTH | The way out is round the line, not between the rings. |
| 15 | LA3 line 163 | Hook-Knife Flick (R2) | Card names kit R2 only. Kit line 572: "weave across the lines while keeping up the chase" | MEASURED: gaps are 0.261 x d - 0.25. 0.53 at 3 L; 1.32 at 6 L. 2.1 only at 9.0 L. | Below 0 at 3 L; 0.38 at 6 L | SENTENCE | Kit owns the words. The kit fires this with the rider within 6 L, where no gap counts. The real way out is to ride wide of the fan. UNKNOWN: how long the lines are. No card words change in this row. |
| 16 | LA3 lines 170 to 171 | Toad hop (signature) | "`smuggler.hop.catch_range_L` = 1.5 L catch zone"; "if the path around it fails LR29" | No way-out figure | n/a | NOT A WIDTH | 1.5 L is a catch range. The path round the end ring has no number and takes the shared width. |
| 17 | LA3 line 200 | Lingering Bile (giant, inherited) | "Use the unscaled rule in ENEMIES-behaviours.md" | No figure in the card | n/a | NOT A WIDTH | The behaviours file owns it. Not in my group. |
| 18 | LA3 line 210 | Bulwark Slam (G4) | "Shockwave ring from 1 to 4 L, rear gap 90 degrees"; "Ride through reachable rear gap to the mossy flank" | MEASURED: 90 degree gap is 1.414 x d. 1.41 at 1 L; 2.1 from 1.49 L from the giant's centre. | 0.47 at 1 L; 1.16 at 1.49 L | PASS | The gap counts from 1.49 L from the giant's centre (0.89 L from its body edge) out to 4 L. |

### LA4 Scorched Wastes

| # | File and line | Attack or rule | What the card says | Clear width at the named place | Unpainted width | Verdict | Proposal or note |
|---|---|---|---|---|---|---|---|
| 19 | LA4 line 14 | Land rule, pillars | "LR29 ensures no attack's only gap sits behind a pillar" | No figure given | n/a | NOT A WIDTH | Names the gap without a number. |
| 20 | LA4 line 37 | Carapace Quake (B3) | "1 L to ring wall with 70-degree safe gap placed by LR29" | Same as row 2 | Same as row 2 | PASS | Same as row 2. |
| 21 | LA4 lines 41 to 44 and 294 | Venom Spray (signature) | "At 2.5 L from the stinger tip, each 45-degree wedge between lines is 1.71 L clear, exceeding `boss_safe_gap_L` = 1.5 L." | MEASURED at 2.5 L from the tip: 1.66 straight (1.71 is the arc figure). 2.1 from 3.07 L (3.0 L by arc). 3.58 at the lines' end, 5 L. | 0.72 at 2.5 L; 1.16 at 3.07 L; 2.64 at 5 L | SENTENCE | The wedges count from 3.07 L from the tip. That is inside the 5 L lines. A rider outside B2's ring rides at most 1.46 L to a counted place; reach is 2.4 L. Counted places exist within 2.5 L of the flank for every turn of the lines I tried. Old and new words are below the table. |
| 22 | LA4 line 64 | Sun-Fan Volley (M1) | "Five Bolt lines (FX6-1) in a 40-degree fan, 0.25 L wide, reaching ring wall" | Same as row 4 | Same as row 4 | SENTENCE | Kit owns the words. Same as row 4. No card words change. |
| 23 | LA4 line 66 | Bronze Caltrop Vault (M3) | "Four Landing rings (FX6-7) radius 0.7 L starting at its feet, 1.4 L apart toward the rider" | MEASURED: 1.4 - 2 x 0.7 = 0. The rings touch. | 0 | NOT A WIDTH | Same as row 7. |
| 24 | LA4 line 67 | Ten-shaft wall (M4) | "two slots left empty as reachable gaps"; "12 even slots over 120 degrees centred on the rider, two left empty as gaps" | Same as row 5 | Same as row 5 | SENTENCE | Kit owns the words. Same as row 5. |
| 25 | LA4 lines 70, 73 | Sun-mirrors (signature) | "each keeps at least 2.0 L clear of the ring wall" | STATED: 2.0 (ss). MEASURED: 6 - 3.5 - 0.5 = 2.0. | n/a between two solids; 1.53 if a damage shape runs along the wall side | PASS | 2.0 is above 1.16 (ss) and above 1.63 (ds). UNKNOWN: the card does not say the mirrors are solid. Line 73 quotes the old number; see part 2. |
| 26 | LA4 line 95 | Buried Ember Ring (Bo3) | "curled tight in the safe centre"; "spinning fuse fills for 2.0 s; centre safe" | Same as row 8 | Same as row 8 | SENTENCE | Same as row 8. PROPOSAL: "spinning fuse fills for 2.0 s; centre safe" -> "spinning fuse fills for 2.0 s; centre not hit, but the counted way out is to ride out of the plus". The pose words "safe centre" speak of the boss and can stay. |
| 27 | LA4 line 125 | Sun-Cross Dive (S4) | "Two Stampede lanes in an X, both outlined from frame 1" | Same as row 10 | Same as row 10 | PASS | Same as row 10. |
| 28 | LA4 line 131 | Sand Downdraft (signature) | "never aims the Sand Downdraft straight into a wall or pillar with less than 2.0 L of clear approach" | A length along a harmless gust | n/a | NOT A WIDTH | The gust deals no damage (same line). 2.0 L is room in front of a wall, not a gap between shapes. |
| 29 | LA4 lines 151, 157, 160 | Sand Khan fork (W1 and signature) | "entry marks ... at least 2.0 L from rider"; "always 2.0 L clear" | Distance from the rider to a neutral mark | n/a | NOT A WIDTH | Entry marks are grey and harmless. |
| 30 | LA4 line 154 | Dune Phalanx (W4) | "with one 2.0 L reachable gap"; "one clear aisle 2 L wide (the gap's path)" | STATED: 2.0 (dd) | MEASURED: 1.06 | CHANGE | PROPOSAL: "with one 2.0 L reachable gap" -> "with one 2.1 L reachable gap"; "one clear aisle 2 L wide" -> "one clear aisle 2.1 L wide". See part 5, W4. |
| 31 | LA4 line 180 | Bronze Burr Spill (R1) | Card names kit R1 only | No gap named | n/a | NOT A WIDTH | Same as row 14. |
| 32 | LA4 line 181 | Back-Saddle Knives (R2) | "Three Bolt lines in a 30-degree fan backward toward rider, 0.9 s tell" | Same as row 15 | Same as row 15 | SENTENCE | Kit owns the words. Same as row 15. No card words change. |
| 33 | LA4 lines 186 to 188, 299 | Burrow (signature) | "reaching `goldthief.burrow_ring_L` = 1.5 L from the Strider, never the danger colour" | Size of a neutral swirl | n/a | NOT A WIDTH | Harmless swirl the rider rides into. Not a gap. |
| 34 | LA4 line 215 | Carapace Chitter (G1) | "dashed grey entry marks at six points of the ring wall at least 2.0 L from the rider" | Distance from the rider to a neutral mark | n/a | NOT A WIDTH | Same as row 29. |
| 35 | LA4 lines 233, 254 | Sand Ridges (giants, inherited) | "raising a 0.70 s warned, 2.00 s solid crosswise sand crest ... as in ENEMIES-behaviours.md" | No figure in the card | n/a | NOT A WIDTH | The behaviours file owns it (its line 554 names `EscapeGap`). Not in my group. |
| 36 | LA4 lines 257, 259 | Monolith Drop (G4) | "1 to 4 L, with a 90-degree safe gap behind the giant"; "into the 90-degree safe gap behind its back" | Same as row 18 | Same as row 18 | PASS | Same as row 18. |

Row 21, Venom Spray, exact words (PROPOSAL):

- LA4 line 42. Old: "At 2.5 L from the stinger tip, each 45-degree wedge between lines is 1.71 L clear, exceeding `boss_safe_gap_L` = 1.5 L." New: "From 3.1 L out from the stinger tip, each 45-degree wedge between lines is at least 2.12 L clear, meeting `boss_safe_gap_L` = 2.1 L; nearer the tip the wedges are tighter and do not count as the way out."
- LA4 line 43. Old: "ride inward into one of the eight safe wedges within 2.5 L of the Scorpion's flank". New: "ride inward into one of the eight safe wedges, at least 3.1 L from the stinger tip and within 2.5 L of the Scorpion's flank,". MEASURED: such places exist. The nearest is 0.4 to 0.6 L from the flank.
- LA4 line 44 and line 294: see part 2.
- UNKNOWN: how the eight lines are turned against the Scorpion's body. I tried three turns (0, 11.25 and 22.5 degrees); all give the same answer.
- UNKNOWN: line 43's "Retreating outside 4 L" does not say what the 4 L is measured from.
- MEASURED: if one line runs through the Scorpion's body, the passage between the body and the next line is 1.11 L (needs 1.63). It does not count. The rider does not need it.
- Fallback PROPOSAL, only if the lead wants the wedges to count at 2.5 L from the tip as the card now says: six lines 60 degrees apart in place of eight at 45. MEASURED: 2.25 L clear at 2.5 L (unpainted 1.31), counted from 2.35 L. Seven lines are not enough (1.92 L). This changes "eight" to "six" in lines 41 to 45 and 294 and paints two fewer lines. I do not recommend it over the sentence fix: the count of rays is part of the attack's look.

### LA5 Frostpeak Pass

| # | File and line | Attack or rule | What the card says | Clear width at the named place | Unpainted width | Verdict | Proposal or note |
|---|---|---|---|---|---|---|---|
| 37 | LA5 line 24 | Snowslide Stomp (B3) | "ring 1 to 6 L with 70 deg gap" | Same as row 2 | Same as row 2 | PASS | Same as row 2. |
| 38 | LA5 lines 28, 31 | Ettin ice chunks after B3 (signature) | "three falling ice-chunks also mark 1.2 L Landing rings (1.0 s tell, Hit) on the far side of the rider, leaving the 70 deg gap clear"; "never drops a B3 ice chunk inside the 70 deg gap" | UNKNOWN | UNKNOWN | UNKNOWN | No rule for how far the three rings stand from each other, from the gap's edges or from the wall. UNKNOWN also whether the band is still live when they fall. MEASURED: from the middle of one ring alone to a counted place is 2.25 L; reach is 2.8 L. PROPOSAL, if the lead wants one: add to line 28 "The three rings stand at least 2.1 L apart, rim to rim, and at least 2.1 L from the gap's edges." |
| 39 | LA5 lines 28 to 30 | Two-Head Quarrel (signature) | "The blind side (120 deg, 1.5 to 3.5 L off the bald left head's flank)" | Size of a neutral zone | n/a | NOT A WIDTH | A harmless zone the rider holds. No gap. |
| 40 | LA5 line 48 | Frost Fan (M1) | "5 Bolt lines, 40 deg fan, 0.25 L wide." | Same as row 4 | Same as row 4 | SENTENCE | Kit owns the words. Same as row 4. No card words change. |
| 41 | LA5 line 50 | Hoarfrost Vault (M3) | "4 rings 0.7 L" | Same as row 7 | Same as row 7 | NOT A WIDTH | Same as row 7. |
| 42 | LA5 line 51 | Rime Bolt Wall (M4) | "12 even slots with 2 empty gaps"; "cyan eyes sweeping the two gaps"; "with two clear gaps"; "(12 even slots, 2 left empty as gaps)" | Same as row 5 | Same as row 5 | SENTENCE | Kit owns the words. Same as row 5. |
| 43 | LA5 lines 54 to 56 | Wall-Shatter Ricochet (signature) | "two narrow reflected Bolt lines (... 2.30 L length, 0.18 L width, angled 35 degrees off the incoming line back into the ring)" | MEASURED: 70 degrees apart, 1.147 x d - 0.18. 2.1 from 1.99 L. Lines end at 2.30 L. | 1.16 at 1.99 L | NOT A WIDTH | No way out is said to lie between the two lines. They are short; the rider steps off their ends or sides. |
| 44 | LA5 line 76 | Rime-Mine Ring (Bo3) | "at 2.5 L, centre safe" (twice); "Held deep squat in the safe centre" | Same as row 8 | Same as row 8 | SENTENCE | Same as row 8. PROPOSAL, both places: "at 2.5 L, centre safe" -> "at 2.5 L, centre not hit, but the counted way out is to ride out of the plus". The pose words "safe centre" speak of the boss and can stay. |
| 45 | LA5 lines 80 to 82 | Ice-Spike Box-In (signature) | "leaves a solid 1.0 L cluster of jagged pale-blue ice spikes at its ring centre for 4.0 s" | UNKNOWN. MEASURED for Bo3's four clusters: if 1.0 L is the width, 2.54 between clusters and 1.40 to the boss's body (ss); if 1.0 L is the radius, 1.54 and 0.90. | n/a between two solids | UNKNOWN | "1.0 L" may be a width or a radius. Read as a radius, the gap between a cluster and the boss's body (0.90) is under 1.16. For Bo1 the clusters stand where the shells land, so their spacing depends on the rider's path. The card names no way out between them. |
| 46 | LA5 line 103 | Twin Crag Cross (S4) | "Two Stampede lanes (FX6-4/5), 1.8 L wide in an X, non-overlapping tells." | Same as row 10 | Same as row 10 | PASS | Same as row 10. |
| 47 | LA5 line 108 | Wyvern signature, "Can do" | "her grounded body is about 1.5 L across, so cutting past either cone edge to her rear flank takes at most 2.4 L" | A body size and a ride length | n/a | NOT A WIDTH | 1.5 L is the body, not a gap. The rider goes round the outside of the cone. |
| 48 | LA5 line 126 | Frost-Horn Muster (W1) | "4 dashed grey entry marks >=2 L from rider" | Distance from the rider to a neutral mark | n/a | NOT A WIDTH | Same as row 29. |
| 49 | LA5 line 129 | Shieldwall March (W4) | "with one 2 L gap"; "with a clear 2 L gap"; "one clear aisle 2 L wide (the gap's path)" | STATED: 2.0 (dd) | MEASURED: 1.06 | CHANGE | PROPOSAL: "with one 2 L gap" -> "with one 2.1 L gap"; "with a clear 2 L gap" -> "with a clear 2.1 L gap"; "one clear aisle 2 L wide" -> "one clear aisle 2.1 L wide". See part 5, W4. |
| 50 | LA5 lines 132 to 134 | Platform Crew (signature) | "a 0.90 s Bolt line (5.0 L range, 0.25 L wide, Hit) across a 240 deg forward-and-side arc, leaving a 120 deg blind spot directly behind the Mammoth's rump" | MEASURED, worst case with a line on each edge of the blind spot: 1.732 x d - 0.25. 1.79 at 1.18 L; 2.1 from 1.36 L. | 0.85 at 1.18 L; 1.16 at 1.36 L | PASS | The blind spot counts from 1.36 L from where the lines start. The rider's free disk can sit no nearer the Mammoth's centre than 1.18 L, so he loses only a thin strip at the rump. UNKNOWN: where each line is aimed and the exact point it starts from. |
| 51 | LA5 line 153 | Ice-Caltrop Toss (R1) | "5 rings 0.6 L behind" | No gap named | n/a | NOT A WIDTH | Same as row 14. |
| 52 | LA5 line 154 | Frost-Knife Fan (R2) | "3 Bolt lines, 30 deg fan backward." | Same as row 15 | Same as row 15 | SENTENCE | Kit owns the words. Same as row 15. No card words change. |
| 53 | LA5 line 194 | Shatter Shards (giant, inherited) | "carries Shatter Shards under LR74, using the sizes, caps and timing in ENEMIES-behaviours.md" | No figure in the card. MEASURED from behaviours lines 566 and 568: rays 35 degrees apart, 0.18 L wide, 2.30 L long; wedge is 1.20 L at the rays' end; 2.1 only at 3.79 L, past the end. | 0.26 at the rays' end | NOT A WIDTH | The behaviours file owns it. For that file's checker: its rider answer (line 571) says "ride diagonally into an open wedge", and the wedge never counts inside the rays' length. |

## 2. Sentences that only quote the old numbers

In my three cards (all PROPOSAL):

1. LA4 line 42: "exceeding `boss_safe_gap_L` = 1.5 L". Corrected inside the new sentence for row 21.
2. LA4 line 44. Old: "never places a bolt through the body's flank without a 1.5 L reachable wedge (LR29)". New: "never places a bolt through the body's flank without a 2.1 L reachable wedge (LR29)".
3. LA4 line 73. Old: "never places a mirror where it blocks a 1.5 L reachable path (LR29)". New: "never places a mirror where it blocks a 2.1 L reachable path (LR29)". Note: a path beside a solid mirror needs only 1.63 L, or 1.16 L between two solids. If the lead prefers no number: "never places a mirror where it blocks the only reachable way out (LR29)".
4. LA4 line 294 (decision table). Old: "with 1.71 L wedges at 2.5 L". New: "with 2.12 L wedges from 3.1 L out".

LA3 and LA5 have no sentence that quotes 1.25 L or 1.5 L as the gap's value. LA3 line 7 names "the shared safe gap" with no number and needs no change.

Numbers that equal 1.5 but are not the gap. Do not swap these in a blind search and replace:

- LA3 line 34 `colossus.sinkhole.lip_width_L` = 1.5 L (row 3; UNKNOWN whether it was set to match the old gap; it passes as it stands).
- LA3 line 140 `bellcaptain.bank.inset_L` 1.5 L. LA3 line 170 `smuggler.hop.catch_range_L` = 1.5 L.
- LA4 line 153 and LA5 line 128 "steps back 1.5 L" / "1.5 L step back". LA4 lines 186 to 188 and 299 `goldthief.burrow_ring_L` = 1.5 L and "1.5 s".
- LA5 line 28 "1.5 to 3.5 L" and `ettin.blind_hold_s` = 1.5. LA5 line 108 "about 1.5 L across". LA5 lines 132, 133 and 243, 1.5 s times.

Outside my three files, seen while reading (for the checkers and the integrator who own them):

- Kit line 144: "at least 1.5 L wide" and "`boss_safe_gap_L` = 1.5 L" (the ruling already names this line).
- Kit line 165 names `boss_safe_gap_L` with no number. With pillars, two solids need only 1.16 L.
- Kit line 349: "`marksman.wall.gap_L` = 1.6". It was built just above the old 1.5 L.
- Kit line 522 and `LEAD-RULINGS.md` line 162: the W4 "gap 2 L wide" and "aisle 2 L wide", twice each.
- W4 rows in the other lands' cards: LA1 line 145, LA2 line 137, LA6 line 129 (four quotes), LA7 line 162, LA8 line 167.
- `BALANCE.md` line 324: "2.0 s, with a 2 L gap always open" (a ring event, same 2 L figure).
- `BALANCE-feel.md` line 308: "(more than `2x` `boss_safe_gap_L = 1.5 L`, nearly `3x` `EscapeGap = 1.25 L` ...) ... no `1.5 L` safe gap". MEASURED: 3.5 L is 1.67 times 2.1 L, so "more than 2x" and "nearly 3x" stop being true.
- `ENEMIES-behaviours.md` line 38: "`EscapeGap` is 1.25 L".

## 3. Counts

53 rows.

| Verdict | Count | Rows |
|---|---:|---|
| PASS | 11 | 2, 3, 10, 18, 20, 25, 27, 36, 37, 46, 50 |
| SENTENCE | 14 | 4, 5, 6, 8, 15, 21, 22, 24, 26, 32, 40, 42, 44, 52 |
| CHANGE | 3 | 12, 30, 49 |
| NOT A WIDTH | 22 | 1, 7, 11, 13, 14, 16, 17, 19, 23, 28, 29, 31, 33, 34, 35, 39, 41, 43, 47, 48, 51, 53 |
| UNKNOWN | 3 | 9, 38, 45 |

How the SENTENCE rows split:

- Card words change: row 6 (LA3 line 60), row 21 (LA4 Venom Spray), rows 8, 26 and 44 (Bo3 "clear centre" and "centre safe").
- Kit words change, card words stay: rows 4, 22 and 40 (M1); rows 5, 24 and 42 (M4); rows 15, 32 and 52 (R2).

The three CHANGE rows are one change: the W4 aisle, 2 L to 2.1 L, in three cards.

## 4. What I could not check, and why

- Where a place is "on the floor". The cards do not fix where a boss stands in its ring. A place that counts on paper (for example 6.2 L from the Marksman's bow) may be past the wall. The game's own check at lock decides that. I give the distance; I cannot give how often it fits.
- Venom Spray (row 21): how the eight lines are turned against the body, and what "outside 4 L" is measured from.
- M4 (rows 5, 24, 42): how the "12 evenly spaced slots" sit on the 120 degrees. I give both readings (11 steps of 10.9 degrees, or 12 bins of 10 degrees).
- False Moorings (row 9), Ettin ice chunks (row 38), Ice-Spike Box-In (row 45): no spacing rule, or a size that reads two ways.
- Platform Crew (row 50): where the two lines are aimed and start.
- Bellside Sinkhole (row 3): which way the 1.5 L lip width is measured.
- Sun-mirrors (row 25) and bell stands (row 13): whether they are solid.
- R2 (rows 15, 32, 52): the length of the knife lines. The Runner's ring is 9 L in radius (kit line 540).
- S4 (rows 10, 27, 46): whether the second lane, "outlined" but not yet filling, is painted as danger during the first tell. I took the worst case, both lanes.
- "Reach a safe place" under the new rule. LR458 does not say whether the rider must only get his pivot off the paint (0.47 L past the card shape) or get the whole 1.16 L strip clear (1.05 L past). I give both where it matters (M1 and R2 in part 5).

Points of the brief that were unclear to me:

- Whether card rows that only name a kit attack belong to me or to the kit's checker. I listed them and marked who owns the words.
- Which wedge measure to use. I used the shortest way across, not the arc. With the arc figure, Venom Spray's wedges count from 3.0 L instead of 3.07 L; nothing else changes verdict.

## 5. Kit notes behind the inherited rows

These concern `game-plan/ENEMIES-bosses.md`, which is not my file. They are here because my rows rest on them. They are not in my counts.

**W4 Muster Line (kit line 522). CHANGE.**

- STATED: "one gap 2 L wide" and "one clear aisle 2 L wide". The fill covers the ring on both sides, so the aisle is the only way out. MEASURED: unpainted 1.06 L; needs 1.16 L.
- PROPOSAL: "one gap 2 L wide" -> "one gap 2.1 L wide"; "one clear aisle 2 L wide" -> "one clear aisle 2.1 L wide".
- What else moves. The painted floor shrinks by a strip 0.1 L wide along the row's path (0.8% of a 12 L ring's width). The mark reaches no farther and cannot leave the floor. The tell (1.2 s), damage and reach (3.6 L) stay. The six guards stand with a gap 0.1 L wider; how they are spaced is not stated. Every quote in part 2 moves with it.
- MEASURED: if the aisle ever lies along the ring wall, 2.0 L would already pass there (damage to solid, unpainted 1.53 L).

**M4 Bolt Wall (kit line 349). SENTENCE, with a CHANGE offered.**

- STATED: "Each gap is at least 1.6 L wide at the rider's distance (`marksman.wall.gap_L` = 1.6)".
- MEASURED: one empty slot is 0.379 x d - 0.25 wide (11 steps reading). 1.45 L at 4.5 L from the bow. 1.6 L from 4.89 L. 2.1 L from 6.21 L. With 10 degree bins: 1.31 L, 5.33 L and 6.77 L.
- So a single empty slot counts only when the rider can get to about 6.2 L from the bow, inside the gap. From 4.5 L that is a 1.78 L ride; reach is 3.6 L. Riding wide of the whole fan from 4.5 L needs 5.07 L and is out of reach.
- PROPOSAL A (sentence only): "Each gap is at least 1.6 L wide at the rider's distance (`marksman.wall.gap_L` = 1.6)" -> "Each gap is at least 2.1 L wide at the place the way-out check finds for the rider (`marksman.wall.gap_L` = 2.1); with one slot empty that is from about 6.2 L from the bow". The attack is then swapped more often when the bow stands near the middle of the ring.
- PROPOSAL B (change, smallest I found that keeps ten lines): leave the two empty slots side by side, as one gap. MEASURED: 2.29 L wide at 4.5 L and 2.1 L from 4.17 L (11 steps reading); 2.08 L at 4.5 L and 2.1 L from 4.54 L (10 degree bins). Kit words: "two slots are left empty as the gaps" -> "two neighbouring slots are left empty as one gap"; "the gaps are the two empty slots nearest the rider" -> "the gap is the pair of neighbouring slots nearest the rider". Card words that would follow: LA4 line 67 "two slots left empty as reachable gaps" -> "two neighbouring slots left empty as one reachable gap", and "two left empty as gaps" -> "two neighbouring slots left empty as one gap"; LA5 line 51 "2 empty gaps" -> "2 neighbouring slots empty as one gap", "sweeping the two gaps" -> "sweeping the gap", "two clear gaps" -> "one clear gap", "2 left empty as gaps" -> "2 neighbouring slots left empty as one gap"; LA3 lines 55 and 62 stand. Same ten lines, same painted area, same tell, damage and reach.
- Seen in passing, not a width: kit line 349 says "2.8 L in 0.9 s for this 1.2 s tell". MEASURED: 0.9 s at 4.0 L/s is 3.6 L.

**Bo3 Powder Ring (kit lines 397 and 401). SENTENCE.**

- STATED: "The middle, at the Bombardier's feet, is safe." and "ride in to the safe middle and strike the Bombardier while it cowers".
- MEASURED: the hollow is 2.0 L across with a 1.2 L body standing in it. Body to ring is 0.40 L on an axis. The neck between two rings is 0.54 L. No place inside the plus counts. A rider touching the boss on a diagonal is not hit (0.12 L to spare). A rider touching the boss on an axis is hit (his hurt circle overlaps the ring by 0.28 L).
- PROPOSAL: line 397 "The middle, at the Bombardier's feet, is safe." -> "The middle, at the Bombardier's feet, is not hit on the four diagonals between the rings, but it is too tight to count as the way out." Line 401 "either ride out of the square, or ride in to the safe middle and strike" -> "ride out of the square, which is the counted way out; or, as a risk, ride in on a diagonal to the middle and strike".
- If the lead wants the middle to count instead (a CHANGE, his to weigh): MEASURED ring centres would have to stand 3.25 L out for one counted pocket on each diagonal, 3.61 L out for a counted neck to ride in by, or 3.73 L out for 1.63 L all round the body. At 3.73 L the rings' outer edge is 5.23 L from the boss in place of 4.0 L, so they would often be cut by the wall of a 6 L ring. Shrinking the rings in place does not work (radius 0.27 L).

**M1 Fan Volley (kit line 320) and R2 Knife Flick (kit line 572). SENTENCE.**

- M1. PROPOSAL: "ride across the lines through one of the gaps, or ride wide of the whole fan" -> "ride wide of the whole fan". MEASURED: riding wide is in reach while the rider is within 5.28 L of the bow (pivot just off the paint) or 3.58 L (whole 1.16 L strip clear). Farther out, nothing counts. This was already so under the old rule (gaps reached 1.5 L only at 10.04 L).
- R2. PROPOSAL: "weave across the lines while keeping up the chase" -> "ride wide of the fan while keeping up the chase". MEASURED: riding wide is in reach within 6.97 L (pivot off the paint) or 4.73 L (whole strip). The kit fires R2 within 6 L.

**B3 Quake Stomp (kit line 280) and G4 Bulwark Slam (kit line 659). Card rows PASS; two kit sentences to look at.**

- B3: the reach test names "the gap's near edge". A rider at the edge is not in a counted place. PROPOSAL: "If the way-out check finds the gap's near edge out of reach" -> "If the way-out check finds no place in the gap, at least 1.83 L from the Ogre and 1.05 L inside both edges, in reach".
- B3: "so standing against the Ogre is also safe". MEASURED: body to band is 0.40 L (needs 1.63), and a rider touching the Ogre has a hurt circle reaching 1.28 L from its centre, past the band's inner edge at 1 L. None of my three cards repeats that sentence.
- G4: the rear gap counts from 1.49 L from the giant's centre. "The ground inside 1 L ... is also safe" has the same 0.40 L problem.

**S4 Cross Swoop (kit line 470). Card rows PASS.**

- PROPOSAL, to name the place: "the safe floor is the four wedges between the arms of the X" -> "the safe floor is the four wedges between the arms of the X, from 2.8 L out from the crossing".
