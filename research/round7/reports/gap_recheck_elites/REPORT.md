# Way-out re-check: `game-plan/ENEMIES-elites.md` against LR458

Checker: `/root/gap_recheck_elites`. Written Mon Nov 30, 2026.
Folder: `/home/user/workspace/dk_decisions/round7/gap_recheck/elites/`

- `widths_elites.py`: the script. Pure Python. Reads the plan only with `git show`. Run: `python3 widths_elites.py > results.txt`.
- `results.txt`: what the script printed. Every MEASURED figure below is in it.
- `check_quotes.py`: checks that every "exact old words" quote below stands on the line named (78 quotes, 0 not found).
- `REPORT.md`: this file.

Nothing in the plan was changed. Every change below is a PROPOSAL.

## How to read this

- "L339" means line 339 of `git -C /home/user/workspace/tdr_r6 show "origin/main:game-plan/ENEMIES-elites.md"`. Another file is named where it is meant.
- I read the whole file (640 lines), the shared rules at the top and all sixteen elites with their Level 6 trims.
- Widths needed, between card shapes (LR458): 2.1 L between two damage shapes, 1.63 L between a damage shape and a solid, 1.16 L between two solids. Unpainted floor must be 1.16 L.
- Unpainted width = clear width less 0.94 L (two damage shapes) or less 0.47 L (one damage shape and one solid).

How I measured:

- Clear width at a place = the width of the largest circle centred there that touches no card shape. In a wedge that is the width across the wedge on its middle line. This is the plan's own measure: it gives the plan's own 1.37 L at 3.00 L and 2.51 L at 5.20 L for the Blizzard fan (STATED L339, reproduced by the script).
- A wedge between two rays of disk width w, opened by angle A, is `2 x r x sin(A/2) - w` wide at distance r. The script also builds the shapes and measures the distance directly. The two agree to 0.001 L everywhere or the script stops.
- A Bolt line is the path swept by its disk (LR333 point 6). A lane or fissure arm is a rectangle. A Cone is a sector.
- "In time" notes are a rough aid only: straight ride at 4.0 L/s plus 0.08 s to start (`rider_accel_s`, `BALANCE-feel.md` L246). They are not the plan's 16-bearing probe.

Things I had to decide, because the brief does not say:

1. SENTENCE or CHANGE. Open floor round the outside of an elite's attack nearly always exists. By the brief's letter that would make almost nothing a CHANGE. I marked CHANGE where the card's named pocket fails and the card either has no place where the pocket is wide enough (Huntsman) or tells the rider not to use the other way (Countess). Each CHANGE also carries a sentence-only fallback. If the lead takes the fallbacks, the counts become CHANGE 0, SENTENCE 5.
2. An elite's body. I treated it as "a body that blocks" (0.43 L, STATED L20; `ENEMIES-behaviours.md` L25 "heavies block the direct path", L38 "solid bodies"). It is not painted, so 1.63 L applies whether it counts as a solid or as an unpainted contact shape.
3. Run-time placement checks. Many lines say an effect is placed only if it passes `EscapeGap`. The probe tests the real floor then. The card fixes no width I can compute. I marked those NOT A WIDTH and put the number swap in list 2.
4. `EscapeGap` now has three values by what stands beside the gap. LR458 says "`EscapeGap` rises from 1.25 L to 2.1 L". List 2 uses 2.1 L and flags the lines where the neighbour may be a solid or a slow patch.

## 1. Table: every place found

### 1a. Places where a width decides the way out

| # | Line | Attack or rule | What the card says | Clear width between cards | Unpainted width | Verdict | Proposal or note |
|---|---|---|---|---|---|---|---|
| 1 | L339, L344 (also L332, L600) | Blizzard Caller, Crystal Hail Fan: wedges between the five rays | "at 3.00 L range, clear gap between 0.18 L disks is 1.37 L >= 1.25 L `EscapeGap`" (L339). "From 3.00 L onward the 30-degree wedges exceed `EscapeGap` 1.25 L" (L344). | MEASURED. 0.96 L at 2.20 L. 1.37 L at 3.00 L. 2.10 L first at 4.41 L (exactly 4.405). 2.51 L at 5.20 L. | 0.43 L at 3.00 L. 1.16 L at 4.41 L. 1.57 L at 5.20 L. Painted bands touch inside 2.16 L. | SENTENCE | The wedge counts only from 4.41 L out. That is inside the fan's 5.20 L length and inside the trigger range (2.20 to 5.00 L, STATED L338), on the floor, and a rider on the centre ray reaches it in time from any range (MEASURED: at most 0.67 s of 1.63 s). Outside the outer 60-degree ray is open floor and also in time from every range. PROPOSAL, words below (P1). An optional change that keeps the lesson at 3.00 L is given there too. |
| 2 | L345 | Blizzard Caller, Level 6 Staggered Twin-Wave | "always verifying a clean step between waves" | MEASURED. Wave 1 (rays at -60, 0, +60): wedge 2.02 L at 2.20 L, 2.10 L from 2.28 L, 2.82 L at 3.00 L. Wave 2 (rays at -30, +30): the same between them; open floor outside them. | 1.16 L from 2.28 L. | PASS | No width is named on the card. The wedges count from 2.28 L; the near 0.08 L of the trigger range is 0.08 L short. The step from a wave 1 wedge to between the wave 2 rays is in time (0.38 to 0.73 s of 0.90 s). Note: if L344 is reworded to "4.41 L", that figure is for the base fan only. |
| 3 | L484, L489 (L483) | Armillary Countess, Ring-Volley: the central archway | "a deliberate 36-degree open central archway" (L484). "hold your line or ride straight forward down the wide 36-degree central archway" (L489). | MEASURED. 1.14 L at 2.20 L. 1.63 L at 3.00 L. 2.10 L first at 3.76 L (exactly 3.754). 2.87 L at 5.00 L. | 0.20 L at 2.20 L. 0.69 L at 3.00 L. 1.16 L at 3.76 L. Painted shut inside 1.88 L. | CHANGE | The card sends the rider into the archway at any range from 2.20 L and tells him not to go round. Over 2.20 to 3.76 L the archway does not count. At 2.20 L it was already under the old 1.25 L (1.14 L; the old width was first met at 2.38 L). PROPOSAL, words below (P2). |
| 4 | L484, L489 | Armillary Countess, Ring-Volley: the two tight outer pairs | "two tight outer pairs" 12 degrees apart; "Resist the reflex to swerve blindly sideways into the tight outer pairs" | MEASURED. 0.83 L at 5.00 L, their widest. | Below zero (painted shut). | NOT A WIDTH | The card says they are not a way out. Nothing rests on them. |
| 5 | L451, L453, L456 | Huntsman, Chain-Snare Orbit: hollow centre | "giving 1.37 L clear radial width outside his 0.43 L body radius, exceeding `EscapeGap` 1.25 L" (L451). "dive inside 1.80 L beside his boots" (L456). | MEASURED. 1.80 - 0.43 = 1.37 L, the same all round. Needs 1.63 L (damage band against his body). | 0.90 L. | CHANGE | The pocket is 0.26 L short and has no wider place. LR458 names this card as its example. PROPOSAL, words below (P3): hollow 1.80 L becomes 2.10 L. |
| 6 | L456 | Huntsman, Chain-Snare Orbit: the outside | "Either ride clean past 3.10 L" | Open floor past 3.10 L (painted to 3.57 L). | Open. | PASS | MEASURED: a rider touching his body rides 2.82 L in 0.79 s; the tell is 0.95 s. |
| 7 | L457 | Huntsman, Level 6 Inward Chain Snap | "a clean outward exit past 1.60 L passes `EscapeGap` 1.25 L" | Open floor past 1.60 L (painted to 2.07 L). The outer band has struck and gone. | Open. | PASS | MEASURED: 1.32 L in 0.41 s; the tell is 0.85 s. Number swap in list 2. |
| 8 | L519, L524 (also L501, L605) | Judicator, Halberd-Cross: the four corners | "leaving all four diagonal quadrants completely clear" (L519). "Step a half-length diagonally into any of the four wide-open corner quadrants" (L524). | MEASURED, on the diagonal from his boots: 0.06 L at 0.50 L. 0.76 L at 1.00 L. 2.10 L first at 1.95 L (exactly 1.945). 3.03 L at 2.60 L. | None inside 1.12 L. 1.16 L at 1.95 L. | SENTENCE | The corners take no harm, as the card says. But near his boots the paint of two arms (1.59 L wide each) closes the corner. The corner counts from 1.95 L out, inside the 2.60 L arms, and is reached in time (1.51 L, 0.46 s of 1.00 s). PROPOSAL, words below (P4). |
| 9 | L525 | Judicator, Level 6 Star-Turn | "teaching one crisp step from diagonal back onto cardinal" | MEASURED. Arms 2.40 by 0.60 L on the diagonals. The cardinal corner reaches 2.10 L at 1.91 L from his boots. | 1.16 L at 1.91 L. | PASS | No distance is named. Inside the 2.40 L arms. From the diagonal at 1.95 L to the cardinal line is 1.49 L, 0.45 s of 0.95 s. |
| 10 | L309, L312, L313 | Frost Giant Jarl, Jarl Frost-Splinters | "locks 3 narrow 2.30 L ... lines ... forward and 35 degrees left and right" (L309). "step diagonally off the three sequential Frost-Splinter lines once the wave finishes" (L312). | MEASURED, between two lines: 1.20 L at the 2.30 L tips, their widest. 2.10 L would need 3.79 L, past the lines' end. | 0.26 L at the tips. Painted shut inside 1.86 L. | SENTENCE | The wedges between the lines never count (they did not under 1.25 L either). The real way out is beyond the tips (paint ends 2.86 L from the axe spot; a rider past the 3.00 L wave is 0.46 L or more beyond it) or outside an outer line (290 degrees open; 220 degrees with the Level 6 five rays). The words can be read as "go between two lines". PROPOSAL, words below (P5). This is the mildest of the three SENTENCE rows. |
| 11 | L541, L546 | Chime Caller, Resonant Chime-Staff: the 120-degree notch | "leaving a wide 120-degree unfilled open entrance wedge" (L541, bold marks left out). "ride straight down the wide 120-degree open notch to shatter the planted Chime-Staff" (L546). | MEASURED. 2.10 L first at 1.22 L from the staff (exactly 1.212). 2.60 L at 1.50 L. 4.50 L at 2.60 L. | 1.66 L at 1.50 L. | PASS | The staff is planted "at least 1.50 L from rider" (STATED L540), so the rider starts where the notch counts. Nearer than 1.22 L to the staff it narrows and does not count; it is painted shut inside 0.54 L. How near the rider must come to break the staff is UNKNOWN (see part 4). "or ride past 2.60 L" is open floor. |
| 12 | L547 | Chime Caller, Level 6 Harmonic Echo-Ring | "always verifying `EscapeGap` 1.25 L outside 2.60 L" | One Cone, 120 degrees, 2.60 L. Open floor outside it. | Open. | NOT A WIDTH | A run-time check on open floor. Number swap in list 2. |
| 13 | L384, L389 | Dread Champion, X-Cleave Finish: rear pocket | "two fixed 2.40 L crimson Cones of 65 degrees each ... (from 10 degrees to 75 degrees off his forward centreline on both sides), leaving a clear 90-degree rear safe pocket directly behind his heels" | MEASURED, two readings. By the stated cone angles the floor behind is 210 degrees wide, not 90: a line across it meets no cone; open floor. If the pocket were truly 90 degrees it would reach 2.10 L at 1.49 L behind his boots (cones 2.40 L long). | Open (first reading). 1.16 L at 1.49 L (second reading). | UNKNOWN | The card's angles and the word "90-degree" do not agree. I cannot tell which is meant. First reading: PASS. Second reading: the pocket counts only from 1.49 L behind his boots, and "Ride straight behind his heels" would need that distance. |
| 14 | L384 | Dread Champion, X-Cleave Finish: nose notch | "and a narrow nose notch" | MEASURED. 20 degrees; 0.83 L at 2.40 L, its widest. | Below zero. | NOT A WIDTH | Never offered as a way out. |
| 15 | L290 | Sun-Priestess, Level 6 Four-Way Solar Cross | "adds 1.80 L forward and backward rays alongside the two 2.20 L side rays ... leaving all four diagonal corners wide open" | MEASURED. A corner reaches 2.10 L at 1.63 L from the stop point with 0.20 L disks (1.73 L with 0.34 L disks). | 1.16 L there. | PASS | Inside the shorter 1.80 L rays, by a small margin, and open floor beyond the tips. No distance is named. The size of the forward and backward disks is not stated (UNKNOWN); it passes for either size the card uses. |
| 16 | L141, L146, L147 | Elder Briar Witch, Crossed Hex-Wands and Level 6 Double-X Volley | "Ride diagonally outside the X before the bolts cross" | MEASURED. The side opening of the X is 141 to 163 degrees wide. 2.10 L clear from 1.18 to 1.24 L sideways of the crossing (Level 6: 1.19 to 1.30 L; 1.61 L if the rider is only 1.00 L from her). | 1.16 L there. | PASS | In time in every case (0.38 to 0.48 s of 0.90 or 0.82 s). The lower range of Double-X is not stated ("if rider stays in 4.80 L"). |
| 17 | L479 | Countess, Level 6 Closing Rim Echo: outside | "safe inside 1.40 L or outside 2.10 L" | Open floor outside 2.10 L (painted to 2.57 L). | Open. | PASS | Number swap in list 2. |
| 18 | L479 (L472) | Countess, Level 6 Closing Rim Echo: inside | "safe inside 1.40 L" | MEASURED. The empty hole is 2.80 L across. With her body in it: 1.62 L if "0.65 L ahead of her gown hem" is measured from her ground pivot, 2.05 L if from the front of her body. | 1.86 L empty. 1.15 L or 1.58 L beside her body. | UNKNOWN | "gown hem" is not defined. Up to three Redcaps also rise inside the hole and she glides away (L476). The free width inside cannot be fixed from the card. The outside (row 17) passes on its own. |
| 19 | L177, L180 | Bile-Belly Troll, Troll Bile Pools on the Stampede wake | "samples candidate trail spots at 1.80 L and his final stop endpoint ... obeying `LandRule.SiteRest` 1.50 s, no overlap and `EscapeGap` 1.25 L" | MEASURED. Pools 1.00 L across at 1.80 L and 3.60 L: 0.80 L between them. | Below zero: the painted pools overlap by 0.14 L. | NOT A WIDTH | The gap between the two pools is never the way out; the card sends the rider round the flank (L180). Note for the integrator, outside my task: LR333 point 8 judges "no overlap" on the painted footprint. Painted, these two spots overlap, so both pools may never be placed together. They would need to be 2.07 L apart to read apart. |
| 20 | L192 (L191) | Bile-Belly Troll, Level 6 Flank Bile Spill | "on opposite flanks of the 2.00 L ring edge (left and right of rider bearing)" | MEASURED. If each pool is 90 degrees off the rider bearing: 3.00 L between pools. Pool to his body: 1.07 L. | 2.06 L between pools. 0.60 L pool to body. | UNKNOWN | The angle is not given. The rider's answer is to ride out past 2.00 L (L191), which may pass between the two pools. They are 2.10 L apart or more only if each is at least 50.8 degrees off the rider bearing. PROPOSAL: say "90 degrees left and right of rider bearing". |
| 21 | L218, L223, L224 | Coven Mire-Witch, Mire Grasp and Level 6 Three-Ring Snare | "clamped to valid clear ground ensuring 1.25 L `EscapeGap` sideways" (L218). "always verifying a clean 1.25 L sideways exit" (L224). | MEASURED. The rings (1.35 L radius, centres 1.20 L apart) overlap by 1.50 L: one shape, no gap between them. Sideways exit 1.78 L. | Not a gap between two fixed shapes. | NOT A WIDTH | The sideways strip is tested on the real floor at run time. In time (0.52 s of 0.95 s). Number swap in list 2, with a flag. |
| 22 | L243, L246, L254 | Obsidian Scarab-Guard, Sand Ridge after Lance-Charge and Horn-Toss | "open-floor clearance for both tips ... and `EscapeGap` 1.25 L around a tip" (L243). "swing wide around the tip of the Sand Ridge" (L246). | Not fixed by the card: the ridge is a solid 1.50 by 0.45 L and what stands beside its tip is tested at run time. | Not fixed. | NOT A WIDTH | Number swap in list 2, with a flag: a ridge is a solid, so the new width round a tip is 1.16 L to another solid and 1.63 L to a damage shape, not 2.1 L. |
| 23 | L111, L143 | Alpha Dire Wolf, Briar Snag after the lunges; Elder Briar Witch, Hex-Cross Root Glyph | "no overlap with walls or other snags, and `EscapeGap` 1.25 L" (L111). "no overlap and `EscapeGap` 1.25 L" (L143). | Not fixed by the card. | Not fixed. | UNKNOWN | These patches slow and do not hurt. LR333 point 9 paints them at card size. LR458 names widths for damage shapes and solids only. Which width a slow patch needs beside it is not in the ruling. |
| 24 | L20 | Shared rule: field pillars | "no attack's only escape gap is ever behind a pillar" | No number. | No number. | NOT A WIDTH | A rule about where, not how wide. |

### 1b. Cards read and found to have one shape on open floor

Each of these warns one damage shape at a time. The rider's answer is to leave it sideways or past its end onto open floor. No gap between two shapes, or between a shape and a solid, is named. Where a line names `EscapeGap` it is a run-time check; the swap is in list 2.

| # | Line | Attack | What the card says | Verdict |
|---|---|---|---|---|
| 25 | L59, L60 | Ironclad Captain, Heavy Cleave and Level 6 Backhand Follow-Through | "Ride past his shield flank or back outside 2.50 L" | NOT A WIDTH |
| 26 | L91, L92 | Houndmaster, Chain-Collar Lash and Level 6 Cross-Snap | "Step sideways across the narrow 0.55 L lane". The second lane comes after the first has struck. | NOT A WIDTH |
| 27 | L108, L114, L115 | Alpha Dire Wolf, Triple Briar Lunge and Level 6 fourth lunge | "Cross sideways out of Lunge 1" | NOT A WIDTH |
| 28 | L177, L180 | Bile-Belly Troll, Acid Stampede lane | "Cut sideways across the wide lane early" | NOT A WIDTH |
| 29 | L191 | Bile-Belly Troll, Belly Belch | "ride clean past 2.00 L before it pops" | NOT A WIDTH |
| 30 | L246, L247 | Obsidian Scarab-Guard, Lance-Charge and Level 6 Turnback Lance | "Cross sideways out of the lane early" | NOT A WIDTH |
| 31 | L257 | Obsidian Scarab-Guard, Horn-Toss Fissure | "Step across the narrow 0.85 L side of the fissure strip" | NOT A WIDTH |
| 32 | L284, L286, L289 | Sun-Priestess, Sunburst Split-Orb (base) | "ride forward or backward off its 3.00 L split depth". The two side rays lie on one straight line. | NOT A WIDTH |
| 33 | L312 | Frost Giant Jarl, Glacial Cleave ring | "Ride clean past 3.00 L" | NOT A WIDTH |
| 34 | L323 | Frost Giant Jarl, Frost-Wake Drag | "Turn wide around his back shoulder" | NOT A WIDTH |
| 35 | L378 | Dread Champion, Twin-Blade Rush | "sidestep the 0.95 L lane early" | NOT A WIDTH |
| 36 | L390 | Dread Champion, Level 6 Ashen Finality | "a 1.10 L radius double-rimmed crimson Landing ring (0.90 s tell, verifying `EscapeGap` 1.25 L" | NOT A WIDTH |
| 37 | L404, L410, L411 | Brimstone Warlock, Tri-Orb Barrage and Level 6 burst | "Maintain a smooth continuing curve across all three locks". The shots lock one after another; no gap between two of them is named. | NOT A WIDTH |
| 38 | L440, L445 | Huntsman, Glamour Spear-Vault | "cross the narrow 0.60 L crimson lane sideways". The 0.96 L between him and his copy is the spacing of two bodies, not a way out. | NOT A WIDTH |
| 39 | L478 | Countess, Fairy Ring Snare | "Cross outside the 1.40 L crimson rim" | NOT A WIDTH |
| 40 | L507, L513 | Judicator, Cardinal Bastion March | "step off the compass axis into a diagonal quadrant" | NOT A WIDTH |
| 41 | L48, L80, L125, L157, L212, L278, L355, L421, L557; and L21, L74, L151, L206, L349, L415, L472, L540 | The nine support cards (rallies and summons), and the summon rule "at least 1.50 L from rider" | No damage shape. The 1.50 L is a distance from the rider, not a gap. Do not change it. The same holds for `LandRule.SiteRest` 1.50 s and the ridge size "1.50 by 0.45 L". | NOT A WIDTH |

### Proposals in full (exact old words, exact new words)

**P1. Blizzard Caller, Crystal Hail Fan (row 1). SENTENCE. PROPOSAL.**

- L339, old: ``(at 3.00 L range, clear gap between 0.18 L disks is 1.37 L >= 1.25 L `EscapeGap`, widening to 2.51 L at 5.20 L)``
- L339, new: ``(clear gap between 0.18 L disks is 1.37 L at 3.00 L range, reaches `EscapeGap` 2.1 L at 4.41 L range and widens to 2.51 L at 5.20 L)``
- L344, old: ``From 3.00 L onward the 30-degree wedges exceed `EscapeGap` 1.25 L: align into an open wedge and charge straight inward (at point-blank under 2.80 L, circle outside the outer 60-degree ray).``
- L344, new: ``From 4.41 L onward the 30-degree wedges meet `EscapeGap` 2.1 L: align into an open wedge there, let the shards pass, then charge straight inward (nearer than 4.41 L, back out along a wedge to that range or circle outside the outer 60-degree ray).``
- L332 and L600, old: `align into one of its 30-degree open wedges at mid-range` ; new: `align into one of its 30-degree open wedges at long range (4.41 L or more)`
- If a rounder figure is wanted it must round up (4.45 or 4.50 L), not down.
- What this costs: the wedge lesson then holds only over the last 0.59 L of the 2.20 to 5.00 L trigger range. For most of the range the answer becomes "back out or go round".

Optional change instead, if the lead wants the wedge lesson kept at 3.00 L (PROPOSAL, the lead's choice):

- Rays 45 degrees apart instead of 30. MEASURED: the wedge is then 2.12 L at 3.00 L (unpainted 1.18 L) and counts from 2.98 L.
- L339: `spanning 120 degrees total at equal 30-degree intervals (centre 0 degrees aimed at rider, plus 30 and 60 degrees left and right)` becomes `spanning 180 degrees total at equal 45-degree intervals (centre 0 degrees aimed at rider, plus 45 and 90 degrees left and right)`; `wide 30-degree navigable wedges` becomes `wide 45-degree navigable wedges`; the figures become ``(at 3.00 L range, clear gap between 0.18 L disks is 2.12 L >= 2.1 L `EscapeGap`, widening to 3.80 L at 5.20 L)``.
- L344: ``From 3.00 L onward the 45-degree wedges meet `EscapeGap` 2.1 L: align into an open wedge and charge straight inward (at point-blank under 3.00 L, circle outside the outer 90-degree ray).``
- What else moves: the fan is 10.40 L across at its widest instead of 9.01 L (painted 11.52 L; the upright phone is 12.23 L wide, `BALANCE-feel.md` L51). Reach stays 5.20 L. Level 6 bearings (L345) become -90, 0, +90 then -45, +45. "120" and "30" also stand at L332, L577, L600, L610 and `ENEMIES-rosters.md` L585. Spacings between: 36 degrees counts from 3.69 L, 40 degrees from 3.33 L.

**P2. Armillary Countess, Armillary Ring-Volley (row 3). CHANGE. PROPOSAL.**

Recommended: open the archway from 36 to 44 degrees and raise the near end of the trigger from 2.20 to 3.20 L.

- L483, old: `Rider within 2.20 to 5.00 L` ; new: `Rider within 3.20 to 5.00 L`
- L484, old: `framing a deliberate 36-degree open central archway pointed straight at the rider's locked bearing (18 degrees and 30 degrees left; 18 degrees and 30 degrees right; zero centre ray)`
- L484, new: `framing a deliberate 44-degree open central archway pointed straight at the rider's locked bearing (22 degrees and 34 degrees left; 22 degrees and 34 degrees right; zero centre ray)`
- L489, old: `the wide 36-degree central archway` ; new: `the wide 44-degree central archway`
- New numbers, MEASURED: the archway counts from 3.10 L. At 3.20 L it is 2.18 L clear, 1.24 L unpainted. The pairs stay 12 degrees apart.
- What else moves: the outer rays stand 5.59 L apart at 5.00 L instead of 5.00 L (painted about 6.75 L; the phone is 12.23 L wide). Reach stays 5.00 L. Tell, damage and cooldown do not move. Her other attack already triggers at 3.20 to 5.00 L (STATED L472), so both then share one range. What she does when the rider is nearer than 3.20 L is not for me to say. "36" also stands at L581, L610 and `ENEMIES-rosters.md` L811.

Other ways, each MEASURED:

- Angle only, trigger kept at 2.20 L: inner rays 32 degrees, outer 44 degrees (archway 64 degrees). Counts from 2.19 L. The outer rays stand 6.95 L apart at 5.00 L. It reads less like an archway.
- Trigger only, angles kept: `Rider within 2.20 to 5.00 L` becomes `Rider within 3.80 to 5.00 L`. At 3.80 L the 36-degree archway is 2.13 L clear, 1.19 L unpainted. The trigger window shrinks to 1.20 L.
- Sentence only (the fallback): L489 new words `hold your line in the wide 36-degree central archway 3.76 L or more from her (nearer, back straight out along it to that range), then ride in once the bolts have passed.` MEASURED: from 2.20 L the rider backs out 1.55 L in 0.47 s; the tell is 0.95 s. This turns "close in on her" into "back away first".

**P3. Huntsman of the Glade, Chain-Snare Orbit (row 5). CHANGE. PROPOSAL.**

The hollow grows from 1.80 L to 2.10 L. The least that passes is 2.06 L (0.43 + 1.63).

- L451, old: ``harmless safe centre from 0.00 L to 1.80 L around his boots (giving 1.37 L clear radial width outside his 0.43 L body radius, exceeding `EscapeGap` 1.25 L and more than twice the 0.64 L rider diameter), harmful outer crimson band from 1.80 L to 3.10 L radius``
- L451, new: `harmless safe centre from 0.00 L to 2.10 L around his boots (giving 1.67 L clear radial width outside his 0.43 L body radius, meeting the 1.63 L way-out width against a solid body and more than twice the 0.64 L rider diameter), harmful outer crimson band from 2.10 L to 3.10 L radius`
- L453, old: `harmful outer crimson band from 1.80 L to 3.10 L radius (inner 0.00 to 1.80 L circle around his boots deals zero attack damage, leaving a 1.37 L radial melee counter-pocket`
- L453, new: `harmful outer crimson band from 2.10 L to 3.10 L radius (inner 0.00 to 2.10 L circle around his boots deals zero attack damage, leaving a 1.67 L radial melee counter-pocket`
- L455, old: `clipped strictly between 1.80 L and 3.10 L` ; new: `clipped strictly between 2.10 L and 3.10 L`
- L456, old: `dive inside 1.80 L beside his boots` ; new: `dive inside 2.10 L beside his boots`
- L457 and L435, old: `inside the 1.80 L hollow centre` ; new: `inside the 2.10 L hollow centre`
- L433 and L603, old: `the wide 1.80 L hollow centre` ; new: `the wide 2.10 L hollow centre`
- L580, old: `Hollow Donut ring 1.80 to 3.10 L, safe inside 1.80 L` ; new: `Hollow Donut ring 2.10 to 3.10 L, safe inside 2.10 L`
- L613, old: `a wide 1.80 L melee-safe inner pocket giving 1.37 L radial clearance` ; new: `a wide 2.10 L melee-safe inner pocket giving 1.67 L radial clearance`
- L623, old: `the hollow 1.80 L melee pocket` ; new: `the hollow 2.10 L melee pocket`
- `ENEMIES-rosters.md` L803, old: `(1.80 to 3.10 L hollow donut ring with a wide 1.80 L safe inner melee pocket)` ; new: `(2.10 to 3.10 L hollow donut ring with a wide 2.10 L safe inner melee pocket)`
- New numbers, MEASURED: pocket 1.67 L clear, 1.20 L unpainted.
- What else moves: the band thins from 1.30 L to 1.00 L. Its card area falls from 20.01 to 16.34 L2, its painted area from 34.48 to 31.69 L2. The outer reach stays 3.10 L (painted to 3.57 L), so nothing new can leave the floor or the screen. Trigger, tell, damage and cooldown do not move. The Level 6 inner ring stays 1.60 L; a rider anywhere in the 2.10 L hollow is still inside its reach (1.78 L against 1.92 L). L623 already calls the 1.80 L pocket a starting setting to verify in play.
- Sentence only (the fallback): keep 1.80 L and stop counting the hollow. L451 ``exceeding `EscapeGap` 1.25 L and more than twice the 0.64 L rider diameter`` becomes `more than twice the 0.64 L rider diameter; it can be ridden but is not counted as the way out, which is past 3.10 L`. The outside passes on its own (row 6). The lesson at L433 ("dive inside") then rests on a pocket the player may not see as open.

**P4. Judicator of the Gate, Judgment Halberd-Cross (row 8). SENTENCE. PROPOSAL.**

- L524, old: `Step a half-length diagonally into any of the four wide-open corner quadrants before the prongs strike stone`
- L524, new: `Ride out diagonally into any of the four corner quadrants, 1.95 L or more from his boots, before the prongs strike stone`
- Nothing else moves. L519 and L521 ("diagonal quadrants take zero harm") stay true of the card shapes.

**P5. Frost Giant Jarl, Jarl Frost-Splinters (row 10). SENTENCE. PROPOSAL.**

- L312, old: `step diagonally off the three sequential Frost-Splinter lines once the wave finishes`
- L312, new: `stay beyond the 2.30 L reach of the Frost-Splinter lines once the wave finishes (or step out past an outer line, never between two lines)`
- Nothing else moves.

## 2. Sentences that only quote the old number

The file never names `boss_safe_gap_L` and never uses 1.5 L as a gap value (MEASURED: `results.txt` part 11). It quotes 1.25 L in 34 places on 32 lines (MEASURED: `check_quotes.py`). Three of those lines are reworded in part 1 (L339 and L344 in P1, L451 in P3). The other 29 lines (31 places) are below. L20 has the words "escape gap" with no number (row 24).

Plain swap, old `EscapeGap` 1.25 L, new `EscapeGap` 2.1 L:

| Line | Where | Exact old words | Exact new words |
|---|---|---|---|
| L17 | Cadence and overlap | `` `EscapeGap` 1.25 L route check `` | `` `EscapeGap` 2.1 L route check `` |
| L23 | Constant tells | `` preserves `EscapeGap` 1.25 L `` | `` preserves `EscapeGap` 2.1 L `` |
| L24 | Level 6 veteran trim | `` the 1.25 L `EscapeGap` `` | `` the 2.1 L `EscapeGap` `` |
| L26 | Land rules vs elite-only effects | `` and `EscapeGap` 1.25 L, never consuming `` | `` and `EscapeGap` 2.1 L, never consuming `` |
| L108 | Triple Briar Lunge, When | `` clear lane and `EscapeGap` 1.25 L from real landed feet `` | `` clear lane and `EscapeGap` 2.1 L from real landed feet `` |
| L115 | Triple Briar Lunge, Changes | `` safe `EscapeGap` 1.25 L `` | `` safe `EscapeGap` 2.1 L `` |
| L177 | Acid Stampede, Troll Bile Pools | `` no overlap and `EscapeGap` 1.25 L `` | `` no overlap and `EscapeGap` 2.1 L `` |
| L192 | Belly Belch, Flank Bile Spill | `` no overlap and `EscapeGap` 1.25 L `` | `` no overlap and `EscapeGap` 2.1 L `` |
| L284 | Split-Orb, Tell | `` open ground and `EscapeGap` 1.25 L `` | `` open ground and `EscapeGap` 2.1 L `` |
| L286 | Split-Orb, Strike | `` clear floor and `EscapeGap` 1.25 L `` | `` clear floor and `EscapeGap` 2.1 L `` |
| L290 | Split-Orb, Solar Cross | `` re-probing `EscapeGap` 1.25 L `` | `` re-probing `EscapeGap` 2.1 L `` |
| L309 | Glacial Cleave, Frost-Splinters | `` re-checking `EscapeGap` 1.25 L `` | `` re-checking `EscapeGap` 2.1 L `` |
| L313 | Glacial Cleave, Changes | `` always verifying `EscapeGap` 1.25 L `` | `` always verifying `EscapeGap` 2.1 L `` |
| L390 | X-Cleave, Ashen Finality | `` verifying `EscapeGap` 1.25 L `` | `` verifying `EscapeGap` 2.1 L `` |
| L404 | Tri-Orb, When | `` range and `EscapeGap` 1.25 L `` | `` range and `EscapeGap` 2.1 L `` |
| L411 | Tri-Orb, Changes | `` passing `EscapeGap` 1.25 L `` | `` passing `EscapeGap` 2.1 L `` |
| L440 | Spear-Vault, Tell | `` plus `EscapeGap` 1.25 L from the copy's spot `` | `` plus `EscapeGap` 2.1 L from the copy's spot `` |
| L457 | Chain-Snare Orbit, Changes | `` passes `EscapeGap` 1.25 L `` | `` passes `EscapeGap` 2.1 L `` |
| L479 | Fairy Ring Snare, Closing Rim Echo | `` verifying `EscapeGap` 1.25 L `` | `` verifying `EscapeGap` 2.1 L `` |
| L507 | Cardinal Bastion March, When | `` obeying `EscapeGap` 1.25 L `` | `` obeying `EscapeGap` 2.1 L `` |
| L540 | Resonant Chime-Staff, When | `` passing `EscapeGap` 1.25 L `` | `` passing `EscapeGap` 2.1 L `` |
| L547 | Resonant Chime-Staff, Changes | `` always verifying `EscapeGap` 1.25 L outside 2.60 L `` | `` always verifying `EscapeGap` 2.1 L outside 2.60 L `` |
| L636 | Comparison table, place 1 | `1.25 L escape checks` (after "0.70 s elite / 0.80 s Heavy floors and") | `2.1 L escape checks` |
| L636 | Comparison table, place 2 | `1.25 L escape checks` (after "0.70 s / 0.80 s floors or") | `2.1 L escape checks` |
| L636 | Comparison table, place 3 | `` and `EscapeGap` 1.25 L (`ENEMIES-behaviours.md`) `` | `` and `EscapeGap` 2.1 L (`ENEMIES-behaviours.md`) `` |

Not a plain swap: the lead must choose the width, because the neighbour may be a solid or a slow patch (PROPOSAL words given; see rows 21 to 23):

| Line | Where | Exact old words | New words (PROPOSAL) | Why flagged |
|---|---|---|---|---|
| L218 | Mire Grasp, Tell | `` ensuring 1.25 L `EscapeGap` sideways `` | `` ensuring `EscapeGap` sideways (2.1 L to another damage shape, 1.63 L to a solid) `` | The strip beside the rings may end at a wall. |
| L224 | Mire Grasp, Changes | `a clean 1.25 L sideways exit` | `a clean sideways exit of the same width` | Follows L218. |
| L243 | Lance-Charge, Sand Ridge | `` and `EscapeGap` 1.25 L around a tip `` | `` and `EscapeGap` around a tip (1.16 L to another solid, 1.63 L to a damage shape) `` | A ridge is a solid. 2.1 L would be more than the ruling asks. The ridge's owner rule is in `ENEMIES-behaviours.md` (L554 names `EscapeGap`); the two should match. |
| L254 | Horn-Toss Fissure, Sand Ridge | `` open-floor tip clearance and `EscapeGap` 1.25 L `` | `` open-floor tip clearance and `EscapeGap` (1.16 L to another solid, 1.63 L to a damage shape) `` | As L243. |
| L111 | Triple Briar Lunge, Briar Snag | `` and `EscapeGap` 1.25 L `` | UNKNOWN | A slow patch is neither a damage shape nor a solid. LR458 gives it no width. |
| L143 | Crossed Hex-Wands, Root Glyph | `` no overlap and `EscapeGap` 1.25 L `` | UNKNOWN | As L111. |

Lines elsewhere that repeat a figure a proposal would move (they quote no gap number): `ENEMIES-rosters.md` L585 (fan "120-degree spread at 30-degree gaps", only if the optional 45-degree change is taken), L803 (Huntsman "1.80"), L811 (Countess "36-degree"). I found no line in the `BALANCE` files that owns these elite figures.

## 3. Counts

41 rows.

- PASS: 8 (rows 2, 6, 7, 9, 11, 15, 16, 17)
- SENTENCE: 3 (rows 1, 8, 10)
- CHANGE: 2 (rows 3, 5)
- NOT A WIDTH: 24 (rows 4, 12, 14, 19, 21, 22, 24, and 25 to 41)
- UNKNOWN: 4 (rows 13, 18, 20, 23)

If the lead takes the sentence-only fallbacks for rows 3 and 5: CHANGE 0, SENTENCE 5.

List 2: 31 places on 29 lines that only quote the old number. 25 are plain swaps. 4 need a choice of width. 2 are UNKNOWN.

## 4. What I could not check, and why

- Walls, pillars, ring walls and other enemies' marks. Elites fight on open floor at no fixed place. Whether a wall or a second attack narrows a way out is tested by the probe at run time (`ENEMIES-behaviours.md` L38). I checked each card's own shapes only.
- Slow patches (L111 Briar Snag, L143 Hex-Cross Root Glyph). LR458 gives no width for a shape that slows and does not hurt. UNKNOWN.
- Dread Champion's rear pocket (L384). "65 degrees each (from 10 degrees to 75 degrees ...)" leaves 210 degrees behind him; the same line says "90-degree rear safe pocket". UNKNOWN which is meant. It passes on the stated angles.
- Countess's Closing Rim Echo, inside the ring (L479, L472). "0.65 L ahead of her gown hem" does not say which point of her the 0.65 L is measured from. Redcaps rise inside the hole and she moves. UNKNOWN.
- Flank Bile Spill (L192). "left and right of rider bearing" gives no angle. UNKNOWN.
- Solar Cross (L290). The disk size of the forward and backward rays is not stated. It passes for 0.20 L and for 0.34 L.
- Chime-Staff notch near the staff (L546). The notch does not count within 1.22 L of the staff. How near the rider must ride to break the staff depends on his weapon's reach, which this file does not give. UNKNOWN.
- Double-X Volley (L147). No lower range is stated. I checked from 1.00 L.
- Whether an elite's body is "a body that blocks" in the ruling's sense. I assumed so (see "Things I had to decide", point 2). If it were treated as nothing at all, the Huntsman hollow would be 3.60 L across and pass.
- Reach. My "in time" notes are straight rides at full speed. They are not the probe and do not allow for crowd slow, Briar Snags or turning.
- The pictures. I did not look at how any of this paints on screen. The widths are numbers only.
- Other files. I read `ENEMIES-rosters.md` and `ENEMIES-behaviours.md` only to find lines that repeat these cards' figures. I did not re-check them; they belong to other checkers.
