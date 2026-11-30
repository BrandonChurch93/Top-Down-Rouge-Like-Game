# Way-out re-check: bosses_a

Checker: `/root/gap_recheck_bosses_a`. Written Mon Nov 30, 2026. Rule checked against: LR458 (`dk_decisions/round7/lead/g23/RULING-D.md`).

## What was read

All read whole with `git -C /home/user/workspace/tdr_r6 show "origin/main:<path>"` at commit `beaeda0c`. Line numbers are of that output.

- B = `game-plan/ENEMIES-bosses.md` (1277 lines)
- LA1 = `game-plan/boss-cards/LA1-borderland-keep.md` (245 lines)
- LA2 = `game-plan/boss-cards/LA2-blackwood-weald.md` (238 lines)
- `game-plan/BOSS-CARD-FORMAT.md` (to know the card layout)
- F = `game-plan/BALANCE-feel.md`, only the lines B 165 and B 235 point to (pillar and body sizes)

Nothing in the plan was changed.

## How the widths were worked out

- Script: `gap_widths.py` in this folder. Its printed output: `gap_widths_out.txt`. Section numbers below ("script 3") are sections of that output.
- Labels. A width in the table is MEASURED (by the script). A quote is STATED (file and line given). A proposal is a PROPOSAL. UNKNOWN is marked.
- Clear width at a place = the widest round disk, centred there, that fits between the card shapes. For a wedge of angle A between two edges, at distance d from where the edges start, that is `2 * d * sin(A/2)`, less the line width for Bolt lines. It is also the straight line across the wedge at that distance.
- The plan itself measures a wedge along the arc (`d * A`). MEASURED: that is how LA4 line 42 gets "1.71 L clear" for a 45 degree wedge at 2.5 L. The arc figure is a little larger. The script prints both. Verdicts use the smaller one. No verdict below changes if the arc is used.
- Unpainted width = clear width less 0.94 L between two damage shapes, less 0.47 L against one solid.
- Reach = (tell less 0.3 s) times 4.0 L/s (B 144). 0.9 s gives 2.4 L. 1.0 s gives 2.8 L. 1.2 s gives 3.6 L. 2.0 s gives 6.8 L. 2.4 s gives 8.4 L.
- Boss and giant body. STATED: front edge 0.8 L from the centre on a 1.6 L body (B 153). STATED: body radius 0.60 L for feet and collision (F 225, F 469). Both are used where a body is the solid.
- Ring: 6 L radius, 12 L across (B 80). Runner's ring: 9 L (B 82).

## Short answer

- Two attacks have no way out that counts as they stand: Bolt Wall (M4) and Muster Line (W4, in three places). Both have small fixes.
- Seven sentences name a way out that does not count, while another one does. The largest is Fan Volley (M1) and the Keep signature built on it, Crank Wind.
- One sentence states the old number as the rule (B 144).
- Two cards give no angle or size, so they could not be measured.

## 1. Table, one row per place

"NAW" in the verdict column means NOT A WIDTH. "n/a" means no width is involved.

| # | File and line | Attack or rule | What the card says | Clear width between cards at the named place | Unpainted width | Verdict | Proposal (old -> new) or note |
|---|---|---|---|---|---|---|---|
| 1 | B 144 | Shared way-out rule | "Every tell leaves a way out at least 1.5 L wide (the same width the lords file uses, `boss_safe_gap_L` = 1.5 L)." | 1.5 L (STATED) | 0.56 L | OLD NUMBER | Not counted below. Old and new words are in section 2. |
| 2 | B 145 | Plain attack of each role | "always has a way out, because it aims at the knight and its safe ground is a sideways step" | n/a | n/a | NAW | The way out is open floor to the side, not a gap. For Knife Flick see row 26. |
| 3 | B 159, 296, 641, 1220, 1225, 1230, 1277 | Lines that call on the way-out check | for example "each later mark gets its own way-out check when it shows" (B 159) | n/a | n/a | NAW | They name the check and give no width. They take the new width from B 144. |
| 4 | B 165 (sizes in F 289, F 308) | Pillars | "no two solids pinch a `boss_safe_gap_L`" | 3.5 L least gap between two solids (STATED F 308). Least corridor round a pillar 4.95 L (STATED F 289). | 3.5 L (both sides solid) | PASS | Solid to solid needs 1.16 L. A 2.1 L gap also fits between two pillars. The corridor sum becomes 2.1 + 1.02 = 3.12 L, and 4.95 L still passes (script 1). The words of B 165 can stay. F 289 and F 308 quote the old figures; see section 2. |
| 5 | B 260, 264 | B1 Breaker Charge | "ride out of the lane sideways"; "stand between the Ogre and the wall to bait the stun" | n/a | n/a | NAW | Sideways step. The place between Ogre and wall is a bait, not a way out, and no width is given. |
| 6 | B 270, 274 | B2 Overhead Smash | "ride out of the ring" | n/a | n/a | NAW | Open floor round one ring. |
| 7 | B 280, 284 | B3 Quake Stomp, the gap | "one gap 70 degrees wide"; "If the way-out check finds the gap's near edge out of reach (2.8 L in 0.7 s for this 1.0 s tell), the gap turns toward the rider in 15 degree steps until it is in reach." | 1.15 L where the band starts (1 L out). 2.1 L from 1.83 L out (1.72 L by the arc). 6.88 L at 6 L. | 0.21 L at 1 L. 1.16 L from 1.83 L. | SENTENCE | The gap counts, but only from 1.83 L out from the Ogre's centre. That is inside the band's length. It is on the floor when the ring wall is about 2.4 L or more from the Ogre along the gap's middle. Reach is hardly touched: riders 3 L or more away ride the same distance as before; riders nearer ride at most 0.3 L more and stay inside 2.8 L (script 2). PROPOSAL: old "If the way-out check finds the gap's near edge out of reach (2.8 L in 0.7 s for this 1.0 s tell), the gap turns" -> new "The gap counts as the way out only where it is 2.1 L wide, which is 1.83 L or more from the Ogre's centre. If the way-out check finds that part of the gap off the floor or out of reach (2.8 L in 0.7 s for this 1.0 s tell), the gap turns". |
| 8 | B 280 | B3 Quake Stomp, against the Ogre | "The ground inside 1 L of the Ogre and beyond the ring wall's band is not hit, so standing against the Ogre is also safe." | 0.40 L from body (0.60 L) to band. 0.20 L from front edge (0.80 L) to band. Needs 1.63 L. | 0 L. The paint reaches in to 0.53 L, which is under the body. | SENTENCE | The pocket does not count. The gap (row 7) is the way out. PROPOSAL: old "is not hit, so standing against the Ogre is also safe." -> new "is not hit, but the strip against the Ogre is too narrow to count as a way out (LR458); the gap is the way out." |
| 9 | B 292 to 297 | B4 Twin Charge | "step out of the first lane" | n/a | n/a | NAW | Sideways step out of one lane at a time. |
| 10 | B 315, 320 | M1 Fan Volley | "five Bolt lines ... in a fan of 40 degrees ... each 0.25 L wide"; "ride across the lines through one of the gaps, or ride wide of the whole fan." | Between two neighbouring lines: 0.19 L at 2.5 L, 0.45 L at 4 L, 0.53 L at 4.5 L, 0.62 L at 5 L, 1.84 L at 12 L. 2.1 L only at 13.5 L, which is longer than the ring is wide. | Less than nothing until 6.83 L from the bow: the painted lines join into one sheet. 0.90 L at 12 L. | SENTENCE | No gap in the fan counts anywhere on the floor. Nearer than 5.1 L a gap is narrower than the rider's own hurt circle (0.64 L). The way out that counts is wide of the fan: a sideways ride of 1.81 L at 4 L and 2.16 L at 5 L, inside the 2.4 L reach while the rider is within 5.72 L of the bow (script 3). Farther than that the check fails and Tracking Burst plays, by the rule already in B 144. PROPOSAL: old "ride across the lines through one of the gaps, or ride wide of the whole fan." -> new "ride wide of the whole fan. The gaps between the lines are too narrow to count as a way out (LR458)." See row 38 for what this does to Crank Wind. |
| 11 | B 326, 330 | M2 Tracking Burst | "keep riding in one direction" | n/a | n/a | NAW | Single lines, one at a time. |
| 12 | B 336, 341 | M3 Fall Back | "four Landing rings ... of radius 0.7 L in a row ... 1.4 L apart"; "ride round the caltrops, not through them" | 0 L between rings (they touch) | n/a | NAW | The card sends the rider round the row, not between rings. |
| 13 | B 349, 353 | M4 Bolt Wall | "The fan spans 120 degrees ... 12 evenly spaced slots ...; two slots are left empty as the gaps, so ten lines show. Each gap is at least 1.6 L wide at the rider's distance (`marksman.wall.gap_L` = 1.6)"; "ride to a gap." | One empty slot: 1.45 L at 4.5 L, 1.26 L at 4 L, 0.70 L at 2.5 L. It reaches 1.6 L only from 4.89 L and 2.1 L only from 6.21 L. (If each slot is 10 degrees wide: 1.31 L at 4.5 L; 1.6 L from 5.33 L; 2.1 L from 6.77 L.) | 0.51 L at 4.5 L (0.37 L the other way) | CHANGE | A one-slot gap does not count at the distance the Marksman keeps (4 to 5 L, B 304). It does not even reach the card's own 1.6 L there. UNKNOWN: where the 12 slots sit (120/11 or 120/12 degrees apart), and whether the two empty slots may lie side by side. PROPOSAL, the smallest change: make the two empty slots one gap. Old "two slots are left empty as the gaps, so ten lines show. Each gap is at least 1.6 L wide at the rider's distance (`marksman.wall.gap_L` = 1.6); the gaps are the two empty slots nearest the rider that pass the way-out check" -> new "two slots side by side are left empty as the one gap, so ten lines show. The gap is at least 2.1 L wide between the lines at the rider's distance (`marksman.wall.gap_L` = 2.1); it is the pair of slots nearest the rider that passes the way-out check". Old "ride to a gap." -> new "ride to the gap." New numbers (script 4): 2.29 L clear at 4.5 L, 1.35 L unpainted; it counts from 4.17 L from the bow (2.08 L at 4.5 L and counts from 4.54 L if slots are 10 degrees wide). At 4.0 L it is 2.00 L, just short. To hold over the whole 4 to 5 L keep range, also widen the fan: `marksman.wall.fan_deg` 120 -> 126 (or 137 if slots are 10 degrees wide). Ten lines, tell, damage and reach stay. What else moves: one gap instead of two; B 1205 "ten lines with two gaps" -> "ten lines with one gap"; `BALANCE.md` line 1079 (1.6 -> 2.1); B 733 and B 1228 (the Hydra's "gaps", LA3, another group). LA1 62 and LA2 56 need no new words. Nearer than 4.17 L the wall has no gap that counts and the swap to Tracking Burst applies ("When: any range" then needs a word). Other ways, larger: keep two gaps of one slot each and widen the fan to 166 degrees (182 the other way) for 2.1 L at 4.5 L; or leave three slots empty side by side (nine lines, 2.1 L from 3.16 L). |
| 14 | B 375, 380 | Bo1 Keg Lob | "keep moving; each ring lands where he was" | n/a | n/a | NAW | Rings fall one at a time on where he was. |
| 15 | B 386, 391 | Bo2 Fuse Roll | "step out of the lane and away from its end" | n/a | n/a | NAW | Sideways step. |
| 16 | B 397, 401 | Bo3 Powder Ring | "four Landing rings of radius 1.5 L centred 2.5 L from the Bombardier ... The middle, at the Bombardier's feet, is safe."; "either ride out of the square, or ride in to the safe middle and strike the Bombardier while it cowers." | Middle: 2.00 L between opposite rings before the body is taken off. Body to ring on an axis 0.40 L (0.20 L from the front edge). Needs 1.63 L. Between two neighbouring rings on a diagonal 0.54 L. | None on the axes (paint reaches in to 0.53 L). On a diagonal a strip 0.30 L long beside the body (0.10 L from the front edge). | SENTENCE | The middle does not count. Out of the square does: at most 1.82 L to leave a ring, 2.20 L from the middle out along a diagonal, reach 6.8 L (script 5). A rider can still stand on a diagonal beside the body unhurt, with 0.12 L to spare (0.05 L from the front edge). PROPOSAL: B 397 old "The middle, at the Bombardier's feet, is safe." -> new "The middle, at the Bombardier's feet, is not hit, but it is too narrow to count as a way out (LR458); the way out is out of the square." B 401 old "either ride out of the square, or ride in to the safe middle and strike the Bombardier while it cowers." -> new "ride out of the square. A bold rider can ride in to the middle, which is not hit, and strike the Bombardier while it cowers." If the lead wants the middle to count instead, that is a CHANGE: ring centres 2.5 L -> 3.73 L out (3.93 L from the front edge), and the rings then reach 5.23 L (5.43 L) from the Bombardier, nearly the whole 6 L ring. I do not propose it. |
| 17 | B 409, 414 | Bo4 Great Barrel | "one Landing ring of radius 3.5 L"; "leave the ring" | 2.5 L from the ring's edge to the ring wall with the barrel at the ring's centre; more on the far side when it is off centre. Needs 1.63 L. | 2.03 L | PASS | There is always a side with 2.5 L or more. Longest ride out 3.82 L, reach 8.4 L (script 6). |
| 18 | B 432, 436 | S1 Swoop | "leave the lane sideways" | n/a | n/a | NAW | Sideways step out of one lane. |
| 19 | B 444, 447 | S2 Block Drop | "a solid obstacle 1 L across for 6.0 s"; "do not get pinned between a fallen block and the ring wall" | n/a | n/a | NAW | No width is given. The check already counts the block as solid; it now uses 1.16 L (two solids) and 1.63 L (a mark and a solid). |
| 20 | B 453, 457 | S3 Rookery Call | "be outside 3 L when it shrieks" | n/a | n/a | NAW | Open floor outside one band. |
| 21 | B 465, 470 | S4 Cross Swoop | "two Stampede lanes forming an X ... each 1.8 L wide, crossing at right angles"; "the safe floor is the four wedges between the arms of the X." | Each wedge is a quarter of the floor. It is 2.1 L wide from 2.76 L from the crossing point (1.48 L from the wedge's corner) and widens without end. | 1.16 L at that place | PASS | In reach: 3.6 L for the 1.2 s tell (script 7). The card names no distance. It could add "from about 2.8 L from where the lanes cross". |
| 22 | B 108, 485, 490 | Helpers and guards | "`boss_helper_clearance_L` = 2 L"; "none may cut off the rider's way out ... keep their distance (2 L)"; "at least 2 L from the rider" | n/a | n/a | NAW | A distance kept from the rider, not a gap he rides through. |
| 23 | B 500, 510 to 514 | W2 Rallying Roar, W3 Scimitar Reave | "ride round behind it, or out of the cone"; "It then steps back 1.5 L toward the banner." | n/a | n/a | NAW | No gap. The 1.5 L is the Warlord's step, not the safe gap. Leave it. |
| 24 | B 522, 524, 527 | W4 Muster Line | "has one gap 2 L wide"; "on both sides of one clear aisle 2 L wide"; "The row hurts ... the gap does not."; "ride to the gap." | 2.0 L (STATED) | 1.06 L | CHANGE | The row runs wall to wall, so the aisle is the only way out. It is 0.10 L short. PROPOSAL: old "one gap 2 L wide" -> new "one gap 2.1 L wide"; old "one clear aisle 2 L wide" -> new "one clear aisle 2.1 L wide". New unpainted width 1.16 L (script 8). What else moves: the row hurts over 0.1 L less of its length; tell, damage, reach (3.6 L) and the six guards stay. No setting name for this width was found (only `warlord.muster.tell_s`). The same words stand in LA1 145 and LA2 137 (rows 42, 53) and, in other groups' files, LA3 137, LA4 154, LA5 129, LA6 129, LA7 162, LA8 167 and `LEAD-RULINGS.md` 162. |
| 25 | B 557, 562 | R1 Caltrop Spill | "five Landing rings of radius 0.6 L in a line behind it"; "steer round the line, or cut across inside the Runner's curve." | UNKNOWN (ring spacing not given) | UNKNOWN | NAW | The card sends the rider round the line, not between rings. |
| 26 | B 568, 572 | R2 Knife Flick | "three Bolt lines in a fan of 30 degrees backward at the rider"; "the rider is behind it within 6 L"; "weave across the lines while keeping up the chase." | Between two lines at 6 L: 1.32 L if the lines are 0.25 L wide (width not stated), 1.57 L if they have no width. 2.1 L from 9.0 L (8.0 L). | 0.38 L at 6 L (0.63 L) | SENTENCE | No gap between the knives counts inside the 6 L the card gives, whatever the line width. Wide of the fan counts: a sideways ride of 2.00 L at 6 L, reach 2.4 L (script 9). The card's words do not say plainly whether "weave across" means through the gaps. PROPOSAL: old "weave across the lines while keeping up the chase." -> new "ride wide of the three lines while keeping up the chase; the gaps between them are too narrow to count as a way out (LR458)." This is also the Runner's plain attack (B 145); it still has its way out. |
| 27 | B 578 to 594 | R3 Wheel and Gore, R4 Cart Fishtail | "step out of the lane"; "hang back outside 3 L, or ride on the inside of the turn." | n/a | n/a | NAW | Open floor beside a lane or outside a cone. |
| 28 | B 628, 632 | G1 Warcry Rally | "be outside 2.5 L" | n/a | n/a | NAW | Open floor outside one band (3.5 L to the wall with the giant at the centre). |
| 29 | B 638 to 643 | G2 Pounce Chain | "turn hard after each lunge" | n/a | n/a | NAW | Lanes shown one after another; sideways step. |
| 30 | B 649 to 653 | G3 Wall Breaker | "leave the lane and its end ring" | n/a | n/a | NAW | Open floor beside one lane and ring. |
| 31 | B 659, 663 | G4 Bulwark Slam, the gap | "1 to 4 L ... with a gap 90 degrees wide behind the giant"; "ride round behind it before the slam." | 1.41 L where the band starts (1 L). 2.1 L from 1.49 L out (1.34 L by the arc). 5.66 L at 4 L. | 0.47 L at 1 L. 1.16 L from 1.49 L. | PASS | The gap counts over most of the band's length, from 1.49 L to 4 L (script 10). The card could add "from 1.5 L out". |
| 32 | B 659 | G4 Bulwark Slam, inside 1 L | "The ground inside 1 L and beyond 4 L is also safe" | 0.40 L from body to band (0.20 L from the front edge). Needs 1.63 L. | 0 L | SENTENCE | The strip against the giant does not count. PROPOSAL: old "The ground inside 1 L and beyond 4 L is also safe;" -> new "The ground inside 1 L and beyond 4 L is not hit; inside 1 L is too narrow to count as a way out (LR458);". |
| 33 | B 659 | G4 Bulwark Slam, beyond 4 L | "for a rider in front, riding out past 4 L is the way out the check finds (2.8 L in 0.7 s)." | 2.0 L from the band's end to the ring wall with the giant at the ring's centre. Needs 1.63 L. | 1.53 L | PASS | It counts on any side where the ring wall is 5.63 L or more from the giant. The check already tests the wall; it now tests for 1.63 L. A rider in front is in reach if he starts 1.52 L or more from the giant. |
| 34 | B 1204 to 1208 | Lists of poses to draw | "Quake: ... the shockwave path with its gap"; "Bolt Wall: ten lines with two gaps"; "the cower in the safe middle"; "the spectral row and its gap" | n/a | n/a | NAW | No widths. B 1205 changes only if row 13 is taken. |
| 35 | LA1 33 | Ogre, Quake Stomp row | "Shockwave ring FX6-8 with its gap placed by the LR29 rule" | as row 7 | as row 7 | NAW | No number of its own. Follows row 7. No words to change here. |
| 36 | LA1 39, 176 | Wrong Foot; `fox.headoff_range_L` | "Passing at 1.5 L at riding speed sweeps about 106 degrees"; "within `fox.headoff_range_L` = 1.5 L in front of it" | n/a | n/a | NAW | These 1.5 L are not the safe gap. Leave them. |
| 37 | LA1 62 | Quarrelmaster, Bolt Wall row | "Ten Bolt lines from the bow's mouth, as the kit's M4" | as row 13 | as row 13 | NAW | Follows row 13. No words to change here. |
| 38 | LA1 67 (also LA1 240, B 693, B 831) | Quarrelmaster signature, Crank Wind | "ride through a gap in the fan as the bolts pass, straight at the shooter, and arrive inside 2.5 L before the clatter stops. That turns the chase into a dash through the gap." | The same fan as row 10: 0.53 L at 4.5 L, 0.19 L at 2.5 L. Never 2.1 L on the floor. | None inside 6.83 L of the bow | SENTENCE | This is a reward, not the way out of the volley, so the rule does not forbid it. But the gap it names cannot be seen on the painted floor, and nearer than 5.1 L it is narrower than the rider's hurt circle. The lead should look at this one. PROPOSAL, if the words are to match the floor: old "ride through a gap in the fan as the bolts pass, straight at the shooter, and arrive inside 2.5 L before the clatter stops. That turns the chase into a dash through the gap." -> new "ride wide of the fan as the bolts pass, then straight at the shooter, and arrive inside 2.5 L before the clatter stops. That turns the chase into a dash round the fan." That turns round the lesson in LA1 240 ("go through a fan, not around it") and the summaries B 693 and B 831 ("dash through fan"). To keep "through" instead, Fan Volley itself would have to change: 2.1 L between lines at 4.5 L needs 30.3 degrees between lines, so five lines over 121 degrees or three over 61 (script 3). That is a larger change to M1 and I do not propose it. |
| 39 | LA1 89 | Powder-Badger, Powder Ring row | "it cowers in the safe middle"; "Four Landing rings at the square's corners" | as row 16 | as row 16 | NAW | Follows row 16. The middle is still not hit, so the words can stay. |
| 40 | LA1 118 | Gargoyle, Cross Swoop row | "Two Stampede lanes crossing at the rider's position at lock" | as row 21 | as row 21 | NAW | Follows row 21. |
| 41 | LA1 121 to 123 | Gargoyle signature, Stone on Stone | "stand so the fallen block is between you and the gargoyle ... The lane stops short of you" | n/a | n/a | NAW | The lane ends at the block. The rider stands on open floor behind it. No width is given. |
| 42 | LA1 145 | Warlord, Muster Line row | "on both sides of one clear aisle 2 L wide (the gap's path)" | 2.0 L (STATED) | 1.06 L | CHANGE | The same change as row 24. PROPOSAL: old "one clear aisle 2 L wide" -> new "one clear aisle 2.1 L wide". |
| 43 | LA1 195, 208, 221 | Giants G1, G2, G3 | "be outside the band"; "turn hard after each lunge"; "leave the lane and its end ring" | n/a | n/a | NAW | Follow rows 28 to 30. |
| 44 | LA2 7 | Land rule for the Weald's bosses | "reserve a path at least as wide as the shared safe gap" | n/a | n/a | NAW | No number of its own. It takes the new widths from B 144. |
| 45 | LA2 28 | Sentinel, Underroot Pulse row | "Shockwave ring FX6-8 with full route and LR29 gap"; "sockets on the open wedge" | as row 7 | as row 7 | NAW | Follows row 7. |
| 46 | LA2 32 to 35 | Sentinel signature, Crossed Graft | "seam ... 1.6 L long"; "within `sentinel.graft.reach_L` = 1.5 L of the rider"; "No damage, solid wall or slow." | n/a | n/a | NAW | Nothing hurts and nothing is solid. The 1.5 L is how near the seam is laid, not the safe gap. |
| 47 | LA2 56 | Huntmistress, Living Bow Wall row | "Ten fanned Bolt lines FX6-1 from bow, with two kit slots empty" | as row 13 | as row 13 | NAW | Follows row 13. "two kit slots empty" stays true if they lie side by side. |
| 48 | LA2 60 to 62 | Huntmistress signature, Thorn Stakes | "Stakes are solid"; "Keep the reachable gap away from the stakes."; "a legal aiming and exit route fits at lock" | n/a | n/a | NAW | No width is given. Stakes are solids: the check now needs 1.63 L between a line and a stake and 1.16 L between the two stakes. |
| 49 | LA2 82 | Sporemother, Four-Cap Plot row | "Four Landing rings FX6-7; no harmful centre" | as row 16 | as row 16 | NAW | Follows row 16. "no harmful centre" stays true. |
| 50 | LA2 87 to 89 | Sporemother signature, Backdraft Bloom | "1.4 L radius remains a cloud"; "or lead rider has no way out, use plain Bo2" | n/a | n/a | NAW | One cloud on open floor. No gap named. |
| 51 | LA2 108 | Owl, Deadfall Drop row | "`owl.drop.obstacle_length_L` = 2.0" | n/a | n/a | NAW | The size of a solid, not of a gap. |
| 52 | LA2 113 to 116 | Owl signature, Bare-Wing Volley | "Six FX6-1 Bolt lines open to the sides with a clear approach from one flank."; "three a side, `owl.feather.width_L` = 0.25 L"; "Approach through the clear flank wedge" | UNKNOWN: the card gives no angle for the wedge or the lines | UNKNOWN | UNKNOWN | The wedge cannot be measured. For the lead (script 11): a wedge of angle A between two 0.25 L lines is 2.1 L wide from 4.54 L out at 30 degrees, 3.07 L at 45, 2.35 L at 60, 1.66 L at 90, 1.36 L at 120, 1.18 L at 180. Reach is 2.4 L for the 0.9 s tell. PROPOSAL: the card states the wedge's angle and the distance from which it is 2.1 L wide. |
| 53 | LA2 137 | Wolfmother, Old Hunt Procession row | "on both sides of one clear aisle 2 L wide (the gap's path)" | 2.0 L (STATED) | 1.06 L | CHANGE | The same change as row 24. PROPOSAL: old "one clear aisle 2 L wide" -> new "one clear aisle 2.1 L wide". |
| 54 | LA2 141 to 143 | Wolfmother signature, Broken Hunt Count | "regular Cut-in lane 1.50 L by 0.52 L" | n/a | n/a | NAW | 1.50 L is a lane's length, not the safe gap. Leave it. |
| 55 | LA2 168, 170 | Hart signature, Bramble Cutoff | "The linked discs are solid ... for `hart.bramble.life_s` = 6.0 s."; "Keep a gap on the inside of the Hart's bend"; "Never places a solid disc under the knight or in the only exit." | UNKNOWN: no size is given for the gap or for the spacing of the five discs | UNKNOWN | UNKNOWN | The gap cannot be measured. PROPOSAL: the card states the gap's width: 1.16 L or more between a disc and another solid, 1.63 L or more between a disc and a danger mark. |
| 56 | LA2 209 | Giant Treant, G4 Bulwark Slam | "Shockwave ring from 1 to 4 L, rear gap 90 degrees"; "Take the reachable rear gap ... If rear cannot be reached, use the inherited attack." | as row 31: 2.1 L from 1.49 L out | 1.16 L from 1.49 L | PASS | Follows row 31. |

### Lines in B that only sum up another group's card (not counted)

They are for the groups that hold those cards. Widths MEASURED by script 12, for cross-checking.

- B 733 and B 1228: the Hydra's Bolt Wall "with the gaps fixed" (LA3). It follows row 13.
- B 741 and B 848: Venom Spray, "a wedge between eight venom lines" (LA4). A 45 degree wedge between 0.25 L lines is 1.66 L wide at 2.5 L (1.71 L by the arc, as LA4 line 42 says) and reaches 2.1 L at 3.07 L.
- B 794 and B 866: "shelter behind its fallen stone" (LA7). A mark against a solid: 1.63 L applies.
- B 822: Titan Quake "four 40 degree gaps" (LA8): 0.68 L at 1 L, 2.1 L from 3.07 L out. Arbiter Fan Volley "five lines 45 degrees apart": 2.1 L from 3.07 L out.
- B 887 to 892: the lords' plays ("dry notch", "wedge", "bend between two funnel mouths", "gap to gap"). No numbers here.
- B 1236: LA6 "a 20 degree wedge": 1.56 L wide at 4.5 L, 2.1 L from 6.05 L out.

## 2. Sentences that only quote the old numbers

In my three files:

- B 144. Old: "Every tell leaves a way out at least 1.5 L wide (the same width the lords file uses, `boss_safe_gap_L` = 1.5 L)." New (PROPOSAL): "Every tell leaves a way out at least 2.1 L wide between two damage shapes (the same width the lords file uses, `boss_safe_gap_L` = 2.1 L), 1.63 L wide between a damage shape and a solid, and 1.16 L wide between two solids, so that the floor that is neither painted nor solid is at least 1.16 L wide (`way_out_clear_L` = 1.16, lead ruling LR458)." Note: MEASURED by search, the lords file does not name `boss_safe_gap_L`; its corridors are 2.1 L (`ENEMIES-lords.md` line 363, "a 2.1 L clear middle corridor"). So "the same width the lords file uses" becomes true with the new number.
- B 165 names `boss_safe_gap_L` without a value. No words to change.
- LA1 and LA2 do not name `EscapeGap`, `boss_safe_gap_L`, or 1.25 L. Every 1.5 L in them is something else (rows 36, 46, 54).
- Two attack numbers are not the rule's old numbers but move with it: `marksman.wall.gap_L` = 1.6 (B 349, row 13) and the 2 L aisle (rows 24, 42, 53).

Seen outside my files while checking B 165 (for the integrator; PROPOSAL arithmetic from script 1):

- F 189. Old: "Verified against `EscapeGap = 1.25 L` and `ClearancePad = 0.15 L`: `2 * (0.36 + 0.15) = 1.02 L < 1.25 L`". New: the 1.02 L now sits against 1.16 L (two solids) and 2.1 L (`EscapeGap`). Both hold.
- F 289. Old: "exceeds `boss_safe_gap_L (1.50 L) + 2 * (rider_body_radius_L 0.36 L + 0.15 L) = 2.52 L`". New: "exceeds `boss_safe_gap_L (2.10 L) + 2 * (rider_body_radius_L 0.36 L + 0.15 L) = 3.12 L`". 4.95 L still exceeds it. The ruling's list of lines for the integrator names F 189 and F 308 but not F 289.
- F 308. Old: "(more than `2x` `boss_safe_gap_L = 1.5 L`, nearly `3x` `EscapeGap = 1.25 L`, and wider than a Giant's `1.20 L` body), guaranteeing no dead-end pockets and ensuring no `1.5 L` safe gap is ever blocked on both sides". New: 3.5 L is 1.67 times 2.1 L, so "more than `2x`" and "nearly `3x`" no longer hold; "(wider than `boss_safe_gap_L = 2.1 L` and `EscapeGap = 2.1 L`, about `3x` the `1.16 L` needed between two solids, and wider than a Giant's `1.20 L` body) ... ensuring no `2.1 L` safe gap is ever blocked on both sides".
- `BALANCE.md` line 1079 mirrors `marksman.wall.gap_L` = 1.6.
- `boss_safe_gap_L` is also named in LA4 42, LA7 53 and LA8 52 (other groups).

## 3. Counts

56 rows. Row 1 is the old-number sentence and is counted in section 2, not here.

| Verdict | Rows | Count |
|---|---|---:|
| PASS | 4, 17, 21, 31, 33, 56 | 6 |
| SENTENCE | 7, 8, 10, 16, 26, 32, 38 | 7 |
| CHANGE | 13, 24, 42, 53 | 4 |
| NOT A WIDTH | 2, 3, 5, 6, 9, 11, 12, 14, 15, 18, 19, 20, 22, 23, 25, 27, 28, 29, 30, 34, 35, 36, 37, 39, 40, 41, 43, 44, 45, 46, 47, 48, 49, 50, 51, 54 | 36 |
| UNKNOWN | 52, 55 | 2 |

The four CHANGE rows are two changes: Bolt Wall (row 13), and the Muster Line aisle in three places (rows 24, 42, 53).

## 4. What I could not check, and why

- Bolt Wall slots (B 349). The card does not say whether 12 "evenly spaced slots" over 120 degrees are 120/11 or 120/12 degrees apart, or whether the two empty slots may be neighbours. Both spacings are printed. The verdict is the same for both.
- Bolt Wall close in. "When: any range" and "at least 1.6 L wide at the rider's distance" cannot both hold with fixed slots: a one-slot gap is 0.70 L at 2.5 L. How the card means to keep 1.6 L there is UNKNOWN.
- Knife Flick line width (B 568). Not stated. Worked with 0.25 L and with 0. The verdict is the same for both.
- Caltrop Spill ring spacing (B 557). Not stated. Not needed for the verdict.
- Bare-Wing Volley (LA2 113 to 116). No angles. Row 52.
- Bramble Cutoff (LA2 168, 170). No gap size or disc spacing. Row 55.
- Whether a boss's body blocks the rider. STATED: "Walking into a resting boss gives a soft shove" (B 128); F 189 calls crowd collision "soft". Rows 8, 16 and 32 take the body as the solid. If the rider can ride into the body, those pockets are still under the paint, so the verdicts stand.
- Whether a Bolt line hurts along its whole length or only where the bolt is (B 317: "Each bolt that touches the knight is a Hit"). It decides whether a gap narrower than the hurt circle can be ridden at all (rows 10, 38). I did not judge it.
- Whether a rider who goes wide of the fan can still get inside 2.5 L in Crank Wind's 1.0 s (row 38). It depends on how the Quarrelmaster backs off, which the card does not time.
- How often the swap to the plain attack will now happen in play (Fan Volley beyond 5.72 L; Bolt Wall inside 4.17 L). Not knowable from the files; the ruling leaves it to the first build.
- Weapon points. Distances for bolt fans are from the point the lines leave ("the bow's mouth"). How far that is from the boss's centre is not given in these files.
- Other groups' cards (LA3 to LA8, lords). Only B's summary lines were looked at.
- The order tables B 1080 to 1167 hold no widths.

Seen in passing, in a sentence I propose to change: B 349 says "(2.8 L in 0.9 s for this 1.2 s tell)". By B 144, 0.9 s at 4.0 L/s is 3.6 L. The new words in row 13 leave that bracket as it is; the lead may want it corrected with the rest.

## Unclear in the brief

- How to measure the width of a wedge "across". I used the straight line across at a given distance and printed the arc as well (see above).
- Whether "reach a safe place" now means reaching the 2.1 L part of a gap, or any point where the hurt circle is clear. I took the first for row 7 and printed both.
- The message is to carry "the four counts", but there are five verdicts. I send all five.
- Row 38 (Crank Wind) is a reward and not a way out. I gave it SENTENCE because the card tells the rider to go between two shapes; the lead may read it as outside the rule.
