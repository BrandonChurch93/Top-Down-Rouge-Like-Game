# Gap re-check: the lords

File checked: `game-plan/ENEMIES-lords.md`, whole file, 998 lines, read with `git -C /home/user/workspace/tdr_r6 show "origin/main:game-plan/ENEMIES-lords.md"`. Every line number below is a line of that output. Every row is in that file unless it says otherwise.

Rule applied: LR458 (`/home/user/workspace/dk_decisions/round7/lead/g23/RULING-D.md`). A way out counts only where the clear width between the cards' shapes is at least 2.1 L (two damage shapes), 1.63 L (damage shape to solid) or 1.16 L (two solids). Unpainted width = clear width less 0.94 L, or less 0.47 L against one solid.

Scripts and their output, all in this folder:

- `widths.py` -> `widths_output.txt` (every card with a width).
- `b4_extra.py` -> `b4_extra_output.txt` (B4 pocket, and what wider turn angles would give).

Labels: MEASURED = computed by those scripts, or read by me at the line given. STATED = the plan says so at the line given. PROPOSAL = my suggestion. UNKNOWN = the card or the ruling does not say.

## How I gave verdicts

- One row per place the card names as a way out.
- PASS: that place meets the width.
- SENTENCE: that place does not meet the width (or meets it only from some distance on), but the same card names another way out that does. I give the words.
- CHANGE: no way out on the card meets the width. I found none.
- For three SENTENCE rows (V3, D1, A5) the failing gap is what the card teaches. For those I also give a one-number option that makes the gap itself count. The lead chooses.
- A wedge that the card names without saying where it starts ("a clear wedge", "any blank quadrant") is PASS, with the start distance in the note. A wedge with a where-claim ("from seal to outside", "from 3.1 L outward", "beyond the shared start") is SENTENCE.
- Wedge widths use the strict measure: the largest circle that fits between the two edges. The script also prints the looser "chord" measure. The card for W6 used the strict one (its "more than 1.5 L from 3.1 L" checks out as 1.57 L, MEASURED), so I kept it.
- Reach = (tell - 0.3 s) x 4.0 L/s. The first-loop +0.20 s is not used.
- Solids in this file: only the arena rim (line 27, "solid and harmless") and V3's standing pikes (line 88). The lord's body does not block (line 28, "without blocking an escape"). Helpers do not block outside their own window (line 41). All STATED.

## 1. Table

### 1a. Places where a way out depends on a width

All "clear" and "unpainted" figures are MEASURED (`widths_output.txt`). All card quotes are STATED at the line given.

| Line | Attack | What the card says | Clear width, and where | Unpainted width | Verdict | Proposal (old words -> new words) or note |
|---|---|---|---|---|---|---|
| 85, 86, 90 | V3 Pike Wall, the gap | "leaving a 2.0 L gap at the center"; "The gap stays clear"; "the safe gap" | 2.0 L between the two segments while they are damage marks (need 2.1). 2.0 L once the pikes stand as harmless solids (need 1.16). | 1.06 L during the tell (short by 0.10). 2.0 L once solid. | SENTENCE | The gap does not count during the tell. It counts after the hit, which is when line 91 uses it. PROPOSAL, preferred (one number): line 85 "leaving a 2.0 L gap at the center" -> "leaving a 2.1 L gap at the center". Each segment ends 0.05 L further from the centre. Nothing else moves. PROPOSAL, if the number stays: line 86 "The gap stays clear." -> "The gap stays clear, but while the pikes rise it is a tight gap and not the counted way out." Line 58 ("an obvious open middle") then rests on a gap that does not count. |
| 91 | V3, out of the band | "Step sideways out of the thin band" | Open floor on both sides of a 0.8 L band. | 1.45 L to ride from the band's centre line to counted floor. Reach 3.80 L. | PASS | |
| 142, 147 | W1 Antler Rush, the notch | "two 0.45 L tips with a 1.5 L notch between them"; "If already in the marked terminal notch, ride on through" | 1.5 L between the tips, for the last 1.25 L (need 2.1). | 0.56 L (short by 0.60). | SENTENCE | PROPOSAL: line 147 "If already in the marked terminal notch, ride on through while the raised tips pass outside it;" -> "If already in the marked terminal notch, ride on through while the raised tips pass outside it, but never plan on it: the notch is a tight gap and not the counted way out;". A notch of 2.1 L would make the fork 3.0 L wide (MEASURED), so I do not propose a number. UNKNOWN: line 142 puts the tips "inside a 1.8 L strip", but 0.45 + 1.5 + 0.45 = 2.4 L. If the tips sit inside 1.8 L the notch is 0.9 L and no floor is unpainted. The card must say which. |
| 147 | W1, across the strip | "Cross the solid part of the strip." | Open floor on both sides. | From the notch centre across a tip to counted floor: 2.25 L. Reach 4.00 L. | PASS | |
| 153, 158 | W2 Crooked Axe, the pocket | "the unfilled pocket under the haft"; "ride inside the hook radius if already close" | 1.05 L from the pivot to the inner arc. No shape behind the pivot. | 0.58 L deep in front of the pivot. A 1.16 L circle fits only when centred on the pivot (exact tie) or behind it. | SENTENCE | The pocket in front of the lord is a tight gap. The counted floor is at his feet and behind him. PROPOSAL: line 158 "or ride inside the hook radius if already close and the body leaves a legal route. The inner pocket stays harmless." -> "or, if already close, ride in under the hook and on past the lord if the body leaves a legal route. The inner pocket stays harmless, but it is a tight gap and not the counted way out." UNKNOWN: the lord's body radius. This is my least sure SENTENCE. |
| 158 | W2, the outside | "Step around the outside" | Open floor past the 2.5 L tip. | Counted floor from 3.55 L from the pivot. | PASS | |
| 196, 202 | W6 Crown in the Oak, the notch | "From 3.1 L outward the notch between the branches provides more than 1.5 L of clear width" | Reaches 2.1 L at 3.79 L from the root (3.58 L by the chord measure). 1.57 L at 3.1 L. 3.18 L at the branch ends. | 1.16 L at 3.79 L; 0.63 L at 3.1 L. | SENTENCE | That place is inside the fork's length (the branches flank the notch out to 5.20 L) and inside the reach (4.80 L) from the root. PROPOSAL: line 196 "From 3.1 L outward the notch between the branches provides more than 1.5 L of clear width" -> "From 3.8 L outward the notch between the branches provides at least 2.1 L of clear width". UNKNOWN: where the rider stands against the fork, and whether 3.8 L is on the floor when the root is near the rim. The card already orders "validate a route into it or outside the fork". |
| 231, 236 | B2 Bog Gates, the wedge | "the 70-degree missing wedge stays clear along its whole length" | 2.29 L at its tightest (inner mouth, radius 2.0 L). | 1.35 L. | PASS | Margin 0.19 L. |
| 236 | B2, outside the start | "stay outside the start" | 2.5 L from radius 5.5 L to the rim (need 1.63). | 2.03 L. | PASS | |
| 236 | B2, inside the finish | "already be inside the finish" | 4.0 L across (radius 2.0 L). | 3.06 L. | PASS | |
| 252, 258 | B4 Undertow Mooring, the pocket | "Leave a reachable crescent-shaped dry pocket between the arcs"; "Step into the crescent pocket beyond the shared start" | The lanes overlap for the first 3.12 L. The pocket reaches 2.1 L only 4.83 L from the shared start, beside the last 0.8 L of the wakes. | None wider than 1.16 L before 4.83 L. | SENTENCE | PROPOSAL: line 258 "Step into the crescent pocket beyond the shared start or cut outside the nearer curve." -> "Cut outside the nearer curve, or step into the crescent pocket where it has opened wide, from 4.8 L past the shared start." Line 252 "Leave a reachable crescent-shaped dry pocket between the arcs or a legal exterior route." -> "Leave a legal exterior route, or a reachable part of the dry pocket between the arcs that is at least 2.1 L wide (from 4.8 L past the flukes)." Wider turns help little: 80 and 60 degrees still give 4.0 L (MEASURED, `b4_extra_output.txt`). UNKNOWN: the card does not say the two arcs turn opposite ways. I read "the wakes peel apart" (line 255) that way. If both turn the same way there is no pocket at all (MEASURED). |
| 252, 258 | B4, the exterior | "a legal exterior route"; "cut outside the nearer curve" | Open floor outside each lane. | Counted floor 0.79 to 1.42 L from a rider on the bearing, at the four distances tried (0.5 to 3.5 L from the start). Reach 4.20 L. | PASS | |
| 263, 269 | B5 The Toll Returns, the notch | "Keep a 75-degree notch dry from seal to outside" | Reaches 2.1 L at 1.73 L from the seal (1.37 L by the chord measure). 3.65 L at radius 3.0 L. | 1.16 L at 1.73 L; 0.28 L at 1.0 L. | SENTENCE | The notch counts over 1.73 to 3.0 L, not "from seal". PROPOSAL: line 263 "Keep a 75-degree notch dry from seal to outside, selecting the nearest legal axis." -> "Keep a 75-degree notch dry from seal to outside, selecting the nearest legal axis; the notch counts as the way out only from 1.75 L from the seal outward." Line 269 sends the rider "back toward the Baron" down the notch. That inner part is a tight gap: rideable, not counted. |
| 269 | B5, outside | "stay outside the outer rim" | 5.0 L from radius 3.0 L to the arena rim (need 1.63). | 4.53 L. | PASS | |
| 274, 280 | B6 Empty Basin, round the crossbar | "Round the end of the crossbar" | 1.735 L from the crossbar's end corner to the rim (need 1.63). | 1.265 L. | PASS | Margin 0.105 L. It holds only if the crossbar is centred on the stem's far end and the seal is at the arena centre (line 209, "central drain seal", STATED). If the crossbar lies wholly beyond the far end the figure is 1.29 L and fails (MEASURED). The card should say "centred on its far end". |
| 274, 280 | B6, off the stem | "move off the stem to the reachable dry floor" | Open floor. | At most 1.35 L from any point of the T to counted floor. Reach 4.20 L. | PASS | |
| 298, 303 | D1 Twin Pillar Sight, the seam | "Keep 1.8 L unfilled between inner edges"; "Hold the unfilled seam" | 1.8 L (need 2.1). | 0.86 L (short by 0.30). | SENTENCE | The rider at lock stands in this seam (line 297, lines "toward the locked rider bearing"). Line 292 calls it "a long clear midline". It does not count. PROPOSAL, preferred (one number): line 298 "Keep 1.8 L unfilled between inner edges." -> "Keep 2.1 L unfilled between inner edges." What moves: each line's origin 0.15 L further from the midline; outer edges 3.4 -> 3.7 L apart. Same corridor as D7. PROPOSAL, if the number stays: line 303 "Hold the unfilled seam or move out to either side." -> "Move out to either side; the unfilled seam is a tight gap and not the counted way out." |
| 303 | D1, either side | "move out to either side" | Open floor outside each beam. | 2.75 L from the seam centre to counted floor. Reach 4.40 L. | PASS | |
| 309, 314 | D2 Sandstorm Wall, the flanks | "both flanks remain possible exits" | 6.8 L from the lane edge to the rim at the widest (need 1.63). | 6.33 L. | PASS | Open floor. The flank closes to nothing where the lane meets the rim; the card does not send the rider there. |
| 341, 347 | D5 Crossed Horizons, the wedges | "Stay in a clear wedge for both beats." | Each wedge reaches 2.1 L at 2.19 L from the crossing (1.76 L by the chord measure). | 1.16 L at 2.19 L. | PASS | The card names no distance. Note for the build: a wedge counts only from 2.2 L from the crossing. Reach 5.20 L. UNKNOWN: how the bands lie against the rider. |
| 352, 358 | D6 The Two Sand Glasses, the dry middle | "two 1 L radius disks across the rider's travel line at offsets of 2.4 L"; "Take the dry middle" | 2.8 L if each disk centre is 2.4 L from the locked point. 0.4 L if the centres are 2.4 L apart. | 1.86 L, or none. | UNKNOWN | The card does not say which. The first reading passes. The second cannot be meant: 0.4 L is narrower than the hurt circle. PROPOSAL, wording only, if the first reading is the intent: line 352 "Mark two 1 L radius disks across the rider's travel line at offsets of 2.4 L." -> "Mark two 1 L radius disks on a line across the rider's travel line, one each side, each centre 2.4 L from the locked point." |
| 363 | D7 Pillars of the Last Door, the corridor | "a 2.1 L clear middle corridor" | 2.1 L. | 1.16 L. | PASS | No margin at all. |
| 363, 369 | D7, the intersection | "a reachable shared intersection"; "Stay in the intersection" | 2.1 L by 2.1 L. | A 1.16 L circle fits exactly. | PASS | No margin at all. |
| 397, 403 | F2 Needles in the Snow | "Move along the locked steer line ... or take a visible diagonal." | Open floor ahead and behind. The 0.5 L gaps between rings are not offered. | Counted floor 1.90 L along the steer line, 2.65 L on a diagonal. Reach 2.72 L. | PASS | The diagonal fits the reach by 0.07 L. |
| 419, 425 | F4 Low Diamonds, between the cuts | "The near points stand 1.8 L apart"; "use the widening space between the cuts" | Throat 1.09 L. Reaches 2.1 L at 1.89 L along (cuts spread evenly) or 2.29 L (first cut straight). | 0.15 L at the throat. | PASS | The card names no distance and already calls the throat "narrow" (line 419). Note: the space counts only from about 1.9 to 2.3 L along. Reach 2.72 L. UNKNOWN: whether "1.8 L apart" is centre to centre or edge to edge (then the throat is 1.8 L, still short), and where the rider stands. |
| 425 | F4, across a cut | "Cross a short edge" | Open floor outside each 0.75 L cut. | 1.43 L from a cut's centre line to counted floor (0.375 + 0.47 + 0.58, by hand). | PASS | |
| 441, 447 | F6 Avalanche Gate, the gate | "a 36-degree opening along a legal exit"; "Use the gate while it is broad" | 1.98 L at the inner mouth (radius 3.2 L). 2.1 L from radius 3.40 L. 3.71 L at radius 6.0 L. | 1.04 L at the mouth (short by 0.12). | PASS | The card tells the rider to use the broad part, and that part counts (radius 3.40 to 5.67 L on the centre line). The inner 0.2 L does not. PROPOSAL, optional: line 441 "36-degree opening" -> "39-degree opening" makes the whole gate count (38.3 degrees is the least, MEASURED). The 0.25 L strip between the arc and the 6.25 L rim is not a way out; the card does not offer it. |
| 452, 458 | F7 Crown of Rime, the wedge | "a continuous 75-degree clear wedge"; "Ride the wedge inward" | 2.19 L at its tightest (radius 1.8 L). | 1.25 L. | PASS | Margin 0.09 L. |
| 452 | F7, the refuge | "a center refuge radius 1.8 L" | 3.6 L across. | 2.66 L. | PASS | Worst ride from the bands to counted floor 4.56 L. Reach 5.40 L. |
| 498, 503 | A3 Bellows Close, the belt | "the unfilled middle band"; "Settle in the unfilled belt" | 2.3 L (radius 2.2 to 4.5 L). | 1.36 L. | PASS | Margin 0.20 L. The centre hole (radius 1.0 L, 2.0 L across, 1.06 L unpainted) is not named by the card and does not count. |
| 519, 525 | A5 Ember Litany, the diagonals | "Turn diagonally off the cross of marked rings" | Forward diagonal, between the ring ahead and a side ring: 1.35 L (need 2.1). Rear diagonal and straight back: open floor. | 0.41 L on a forward diagonal. | SENTENCE | Only the rear half passes: counted floor 2.0 L straight back, 2.79 L on a rear diagonal. Reach 5.60 L. PROPOSAL: line 525 "Turn diagonally off the cross of marked rings" -> "Turn back, or onto a rear diagonal, off the cross of marked rings". PROPOSAL, option (spacing): line 519 both "2.3 L" -> "2.85 L". Then a forward diagonal is 2.13 L clear and all four diagonals count. |
| 530, 536 | A6 Hung Chain, the side | "Keep a reachable side route clear of both."; "Ride into the clean side" | Open floor beside the disk and the cone. | A 1.16 L circle fits 2.45 L off the bearing at every rider distance tried. Reach 4.80 L. | PASS | |
| 541, 547 | A7 Last Draught, between the funnels | "Lock an unfilled outer route"; "Use the bend between the two offset mouths" | 4.55 L between the funnel tips on the short side. | 3.61 L. | PASS | |
| 541, 542 | A7, the hub | "the permanently dry center"; "The dry hub never fills." | Funnels stop at radius 2.8 L. | A 4.66 L circle fits at the centre. | PASS | |
| 586, 587, 592 | G3 Bad Ground for Dancing, the gap | "a 65-degree gap"; "radius 2.4 L and band width 0.65 L"; "pass through the blank gap" | 2.23 L if 2.4 L is the band's centre line. 1.88 L if it is the outer edge. 2.58 L if it is the inner edge. | 1.29 L, 0.94 L or 1.64 L. | UNKNOWN | The card does not say which radius. Line 28 says only "a ring by radius". One reading fails by 0.22 L. PROPOSAL: line 587 "radius 2.4 L and band width 0.65 L" -> "centre-line radius 2.4 L and band width 0.65 L", if that is the intent. If 2.4 L is the outer edge: line 586 "65-degree gap" -> "74-degree gap" (73.7 degrees is the least, MEASURED). |
| 592 | G3, the middle | "Stay in the open middle" | 3.5 L across at the least (all three readings). | 2.56 L at the least. | PASS | |
| 641, 647 | G8 Last Court, the narrow seam | "Rotate to keep a reachable clear seam through both."; "Use the clear seam for both fronts" | The two seams are 35 and 105 degrees. The 35-degree seam is 0.99 L at its mouth and reaches 2.1 L at 3.49 L from the rosette. | 0.05 L at the mouth. | SENTENCE | The placement check must not count the narrow seam's first 3.5 L. PROPOSAL: line 641 "Rotate to keep a reachable clear seam through both." -> "Rotate to keep a reachable clear seam through both; the 35-degree seam counts only from 3.5 L from the rosette outward, the 105-degree seam along its whole length." |
| 641, 647 | G8, the wide seam | same words | 2.62 L at its tightest (radius 1.65 L). | 1.68 L. | PASS | |
| 641, 647 | G8, the refuge | "center refuge radius 1.65 L"; "or refuge if already close" | 3.3 L across. | 2.36 L. | PASS | Outside the sectors, 5.5 L to the rim: 2.5 L clear, passes. Worst ride to counted floor 2.39 L. Reach 5.80 L. |
| 676, 681 | R2 Divide the Terrace, the quadrants | "Step into any blank quadrant." | Each quadrant reaches 2.1 L at 2.09 L from the centre (1.65 L by the chord measure). | 1.16 L at 2.09 L. | PASS | The card names no distance. Note: a quadrant counts only from 2.1 L from the centre. Worst ride 1.45 L. Reach 5.20 L. |
| 687, 692 | R3 Procession of Blades, the aisle | "The wide middle aisle stays clear." | 2.75 L. | 1.81 L. | PASS | |
| 692 | R3, outside | "or outside both lanes" | 5.4 L from a lane's outer edge to the rim at the deepest (need 1.63). | 4.9 L. | PASS | |
| 697, 703 | R4 Marble Sentence, the exterior | "keep a verified exterior route"; "Staying outside all four is always valid." | Open floor round a 4.5 L block. | 3.30 L from the block's centre to counted floor. Reach 5.20 L. | PASS | |
| 709, 714 | R5 The Three Edicts, the interior | "the stable triangle interior" | 3.95 L across (largest circle). | 3.01 L. | PASS | |
| 709, 714 | R5, the exterior | "Triangle interior and exterior are unfilled." | 2.97 L from a side's far corner to the rim (need 1.63). | 2.50 L. | PASS | |
| 719, 725 | R6 First Light, the refuge | "a refuge of radius 1.5 L at the center, never marked" | 3.0 L across. | 2.06 L. | PASS | |
| 719, 720, 725, 868 | R6, the first gaps | "outline the later opposite pair with separate dashes"; "step into a first gap and cross back over a spent edge"; line 868 "Neither a faster mount nor the central refuge is required for the outer exchange." | If only the first pair is paint during beat one: each first gap reaches 2.1 L at 1.49 L from the centre and is 2.12 L at the refuge edge. If the outlined second pair is paint too: no clear width; every first gap is marked floor. | 1.18 L at the refuge edge, or none. | UNKNOWN | Neither LR333 nor LR458 says whether a mark outlined for a later beat is painted floor during the earlier beat. If it is, the refuge is the only counted floor, and a rider more than 7.43 L from the centre cannot reach it (6.61 L needed at worst, reach 6.40 L, MEASURED). Line 868 rests the outer rider on the first gaps. This needs a ruling before the card can be judged. |
| 741, 747 | R8 A Terrace Apart, the connectors | "Empty connecting quarters stay open"; "Take the empty connector." | 3.33 L at the tightest (radius 2.1 L). | 2.39 L. | PASS | The 0.2 L strip between 7.8 L and the rim is not a way out; the card does not offer it. |
| 741, 742 | R8, the centre | "hollow-centered" | 4.2 L across. Here "2.1" is a radius, not a gap. | 3.26 L. | PASS | |

### 1b. Places that are not a width

| Line | Attack or rule | What the card says | Verdict | Why |
|---|---|---|---|---|
| 27 | Arena | "The locked rider must be at least 2 L inside" | NOT A WIDTH | A distance from the rim for placing the arena. Not a gap between shapes. |
| 33 | Tell floors, follow-up pairs | "Recheck LR29 at the follow-up lock against the full current mark" | NOT A WIDTH | No number of its own. It takes the width of line 30. See list 2. |
| 40 | Loops | "within a 2 L ride from a legal safe route" | NOT A WIDTH | A ride length. |
| 41 | Helpers | "`lord_helper_clearance_L` = 2 L from the rider" | NOT A WIDTH | A spawn distance. Entry circles are harmless. |
| 136 | Warden, first read | "leave a clear lane back to the axe wielder" | NOT A WIDTH | No number. Spawn circles are harmless. |
| 61 | V1 Gate Sweep | "Ride across the thin side of the fan or out past the tip." | NOT A WIDTH | One shape. The way out is open floor. |
| 72 | V2 Gate Thrust | "Take one clean turn across the lane." | NOT A WIDTH | One shape. |
| 94 | V4 Last Gate | "Cross to either side" | NOT A WIDTH | One shape. Its "1.5 L wide lane" (line 99) is the attack's own width. |
| 105 | V5 Banner Reversal | "take the unfilled rear angle" | NOT A WIDTH | One shape. Open floor behind. |
| 116 | V6 To the Gate | "Two neutral spawn marks" | NOT A WIDTH | No damage shape. |
| 161 | W3 Root Snare | "Leave the circle" | NOT A WIDTH | One shape. |
| 172 | W4 Call the Hunt | "Two neutral spawn marks" | NOT A WIDTH | No damage shape. |
| 183 | W5 Cut Down the Trail | "Turn out of the narrow trail" | NOT A WIDTH | One shape. |
| 217 | B1 Anchor Fall | "Leave sideways" | NOT A WIDTH | One shape. |
| 239 | B3 Mire Breath | "Turn across the line" | NOT A WIDTH | The 0.6 L gap between the two rings (MEASURED) is not offered. The way out is open floor to the side. |
| 317 | D3 Beneath the Crown | "Step off the marked mouth" | NOT A WIDTH | One shape. |
| 328 | D4 Sarcophagus Mouth | "Cross the short edge." | NOT A WIDTH | One shape. After D6 it falls under line 33. |
| 384 | F1 Boreal Sweep | "Leave the marked fan at the closest side" | NOT A WIDTH | One shape. |
| 406 | F3 Glacier Draws In | "A non-damaging future Arena rim" | NOT A WIDTH | No damage shape. |
| 428 | F5 Glass Faults | "Preserve at least one reachable route to the outside of the elbow." | NOT A WIDTH | Two joined lines, one shape, no gap. No number; it takes line 30. |
| 473 | A1 Furnace Lance | "Cross the lane early" | NOT A WIDTH | Lane and rear cone join. Open floor to the side. |
| 484 | A2 Iron Thurible | "Behind the lance arm is an opening." | NOT A WIDTH | One shape. Open floor behind. |
| 506 | A4 Rake the Furnace | "Cross the short side." | NOT A WIDTH | One shape. After A5 it falls under line 33. |
| 562 | G1 Thorn Courtesy | "Take the nearer side of the fan" | NOT A WIDTH | One shape. |
| 573 | G2 Mirror Court | "Step away from it" | NOT A WIDTH | One real shape. The copies mark nothing. |
| 595 | G4 Loose the Pale Hunt | "Two neutral spawn marks" | NOT A WIDTH | No damage shape. |
| 606 | G5 Kindly Lie | "step out" | NOT A WIDTH | One real shape. |
| 617 | G6 Thorn Through Glass | "Ride across the actual floor mark" | NOT A WIDTH | One real shape. |
| 628 | G7 Silver Footfall | "take the valid path around the life of the disk and the next fan" | NOT A WIDTH | One real shape. With G1 it falls under line 33. |
| 662 | R1 Justiciar Point | "Cross the line" | NOT A WIDTH | One shape. |
| 697, 703 | R4 Marble Sentence, the off-beat squares | "as well as the marked off-beat squares" | NOT A WIDTH | Each off-beat square is marked floor, open to the exterior on two sides. It is not a gap between shapes. The exterior row above is the counted way out. The paint question of R6 touches it too. |
| 728 | R7 Hinge Line | "leave at least one clear side" | NOT A WIDTH | One shape. No number; it takes line 30. |
| 754-761, 790-797, 886, 902, 914-965 | Summary tables and decision records | For example line 914 "a definite gap", line 928 "leave a seam between them", line 955 "Enter the widening notch" | NOT A WIDTH | They name the gaps of the cards above and give no number. They follow their cards. If V3, D1 or W6 change, lines 754, 790, 914, 928 and 955 still read true. |

## 2. Sentences that only quote the old numbers

MEASURED: I searched the whole file for 1.25, 1.5 and 1.50. `EscapeGap` and `boss_safe_gap_L` are never named in this file.

1. Line 30, Room to answer. Old: "Preserve a full 1.5 L clear floor route, including the rider footprint, from the actual point at lock to safety at normal starting speed." PROPOSAL, new: "Preserve a clear floor route, including the rider footprint, from the actual point at lock to safety at normal starting speed. It must be at least 2.1 L wide between two damage shapes, 1.63 L between a damage shape and a solid, and 1.16 L between two solids (`way_out_clear_L` = 1.16 L of unpainted floor, LR458). A narrower gap or pocket may be shown and ridden, but never satisfies this check." These lines ask for a legal or reachable route and give no number of their own, so I read them as resting on this sentence: 33, 196, 252, 363, 430, 530, 641, 719, 730.
2. Line 196, W6. Old: "more than 1.5 L of clear width". It is also a row in table 1a, because the distance changes with the number (3.1 L -> 3.8 L). New words are in that row.

The other places where 1.25 or 1.5 appears are not gap values (MEASURED, read at each line): tell and strike times (lines 43, 64, 86, 108, 197, 200, 455, 457, 476, 487, 498, 531, 622, 624, 633, 635); V4's "1.5 L wide lane" (99); W1's "last 1.25 L" (142, 144); W1's "1.5 L notch" (142, card shape, row in 1a); W3 and D3 "1.25 L radius" (164, 320); D5 "1.5 L ahead" (341); D7 and R3 "1.25 L" line widths (363, 686); R6 "radius 1.5 L" refuge (719, row in 1a).

Outside my file, for the integrator: `game-plan/ENEMIES-bosses.md` line 144 says "the same width the lords file uses, `boss_safe_gap_L` = 1.5 L" (STATED there). The lords file does not use that name; its own statement is line 30.

## 3. Counts

Table 1a, 49 rows:

- PASS: 37
- SENTENCE: 9 (V3 gap, W1 notch, W2 pocket, W6 notch, B4 pocket, B5 notch, D1 seam, A5 diagonals, G8 narrow seam)
- CHANGE: 0
- UNKNOWN: 3 (D6 dry middle, G3 gap, R6 first gaps)

Table 1b, 33 rows:

- NOT A WIDTH: 33

List 2: 2 sentences (line 30; line 196, also counted as a SENTENCE row).

Things the lead should know behind these counts:

- CHANGE is 0 only because every failing gap sits on a card that names a second way out that passes. For V3, D1 and A5 I give a one-number option as well.
- RULING-D point 2 says "The lords' corridors are 2.1 L already and stand." MEASURED: that is true of D7 only. D1's seam is 1.8 L (line 298). V3's gate is 2.0 L (line 85). R3's aisle is 2.75 L.
- Two PASS rows have no margin: D7 corridor and D7 intersection (2.1 L exactly). B6's crossbar end has 0.105 L. F7's wedge has 0.09 L.

## 4. What I could not check, and why

- R6 first gaps and R4 off-beat squares. The rulings do not say whether a mark outlined for a later beat is painted floor during the earlier beat. R6 turns on it.
- G3. The card does not say whether "radius 2.4 L" is the band's inner edge, centre line or outer edge.
- D6. "across the rider's travel line at offsets of 2.4 L" has two readings.
- B4. The card does not say the arcs turn opposite ways, nor how far apart the two flukes are. I took one shared start (line 258, "the shared start").
- W1. The 1.8 L strip and the 0.45 + 1.5 + 0.45 L fork do not agree.
- F4. "1.8 L apart" may be centre to centre or edge to edge. The rider's place against the cuts is not given.
- B6. The card does not say the crossbar is centred on the stem's far end. I took it so.
- W6, D5. How the fork and the bands lie against the rider is not given, so I measured reach from the root or crossing only.
- W2. The lord's body radius is not in the file.
- Follow-up pairs on line 33 (D6 to D4, F5 to F2, A5 to A4, G7 to G1, R8 to R7). Each depends on where the rider is at the second lock. They carry no number of their own. One figure I could take: a D4 disk on a rider who has not moved since the D6 lock leaves 0.3 L to the lingering disk (MEASURED); the card does not offer that gap. R8 to R7 I could not measure at all: the hinge positions are not in the file.
- Any placement near the rim, a wall or the phone HUD. Line 30 leaves these to the placement check at run time. I checked only fixed shapes.
- The first-loop +0.20 s (line 33) is not in my reach figures. It only adds reach.
- Round arcs are drawn as many-sided shapes in the script. Figures are good to about 0.005 L. Where a figure ties the rule exactly (D7, W2 at the pivot) I say so.

Points in the brief I found unclear, and what I did:

- A card that names two ways out, one failing and one passing. I called it SENTENCE, not CHANGE.
- "Unpainted width" of a wedge. I used the largest circle that fits, and print the chord as well.
- Whether the shared rule on line 30 belongs in the table or in list 2. I put it in list 2 only.
