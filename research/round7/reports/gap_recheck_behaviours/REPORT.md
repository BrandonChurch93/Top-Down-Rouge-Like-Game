# Way-out re-check (LR458): ENEMIES-behaviours.md and BALANCE-feel.md

Checker: `/root/gap_recheck_behaviours`. Written Mon Nov 30, 2026.
Plan read at `origin/main` (commit `beaeda0c`). Nothing in the plan was changed.

- B = `game-plan/ENEMIES-behaviours.md` (821 lines, read whole).
- F = `game-plan/BALANCE-feel.md` (540 lines, read whole).
- Line numbers are those of `git show origin/main:<path>`.
- Script: `widths.py` in this folder. Its output: `widths_output.txt`. Every MEASURED width below is printed there.

## The short answer

- No CHANGE is needed in these two files. Every regular attack leaves a way out that counts. It is always round the outside of the shape.
- Two cards tell the rider to go into a wedge between rays that never counts: Fan Shot and Shatter Shards. Their sentences need new words.
- Three rule sentences need new words because `EscapeGap` is now three widths, not one: the definition (B 38), Sand Ridges (B 554), and the two parallel Lancers (B 598).
- The three checks in F (rider's body in a corridor, pillar corridors, prop spacing) still hold. Their quoted numbers are out of date.

## How I measured (read this before the table)

- Clear width at a place = the widest circle of free floor centred there (twice the distance to the nearest card shape). MEASURED by `widths.py`.
- For a wedge between two rays the place is on the line halfway between them, at a distance s from the point the rays start. A second measure, straight across from one ray to the other, is 1 to 6 % smaller. The verdicts are the same under both.
- Unpainted width = clear width less 0.94 L between two damage shapes, less 0.47 L against one solid. A minus number is shown as "none".
- Needed (STATED, LR458): 2.1 L between two damage shapes, 1.63 L damage to solid, 1.16 L solid to solid.
- Many lines name the way out only by pointing at the shared rule ("if a safe route remains"). They state no width of their own. I gave these NOT A WIDTH with the note "by reference": they take the new widths from B 38 and need no new words. The brief has no verdict for this case; see part 4.
- PASS rows whose words still quote an old number are also in part 2.

## 1. Table

### ENEMIES-behaviours.md

| Line | Attack or rule | What it says | Clear width between cards at the named place | Unpainted width | Verdict | Proposal (old -> new) or note |
|---|---|---|---|---|---|---|
| B 24 | Ground rule, pillars | "An attack cannot rely on a gap that a pillar blocks." | None stated | n/a | NOT A WIDTH | By reference. A pillar is a solid, so the gap beside it is the 1.63 L or 1.16 L case of B 38. |
| B 36, 37 | Lock and resolve; warning budget | "readable along the rider's reachable escape route"; "its area still counts in the safe route test" | None stated | n/a | NOT A WIDTH | By reference to B 38. |
| B 38 | Keep a way out (the shared rule) | "`EscapeGap` is 1.25 L of genuinely open route measured across its tightest point." | STATED 1.25 L (old). MEASURED: at 1.25 L between two marks the paint leaves 0.31 L | 0.31 L at the old number; 1.16 L at each new number | SENTENCE | PROPOSAL. Old: "`EscapeGap` is 1.25 L of genuinely open route measured across its tightest point." New: "`EscapeGap` is 2.1 L of genuinely open route between two damage shapes, measured between card shapes across its tightest point; between a damage shape and a solid it is 1.63 L, and between two solids 1.16 L (LR458: `way_out_clear_L` 1.16 L of floor neither painted nor solid)." The rest of the line stands. MEASURED: the pads still fit inside each width (hurt circle and pad on both sides 0.94 L; body and pad on both sides 1.02 L, 0.14 L to spare under 1.16 L, was 0.23 L under 1.25 L). |
| B 51 | Warning table, boss or lord Shockwave ring | "The fixed footprint includes the entire path and leaves any safe wedge unfilled." | None stated here | n/a | NOT A WIDTH | A painting rule. The wedge sizes are on the boss cards (other groups). |
| B 85 | Hook | "In a crowd, clear a riding lane rather than entering a second body." | None stated | n/a | NOT A WIDTH | Small bodies yield to the mount (F 233). No mark and no solid bound the lane. |
| B 90 | Raking Pair | "the new fan passes the safe-route check" | None stated | n/a | NOT A WIDTH | By reference. The two fans come one after the other. |
| B 101, 149, 186, 223 | Giant Hook, Giant Cut-in, Giant Shield Shove, Giant Ram | "route safe"; "a safe route" | None stated | n/a | NOT A WIDTH | By reference. |
| B 107 | Giant Hook answer | "stay close on the unmarked flank if there is room" | None stated | n/a | NOT A WIDTH | Outside the one fan. No second shape. |
| B 112, 118 | Crow Sweep | "a safe crossing is available"; "Cross the nearest side edge of the lane" | None stated (lane 1.40 L wide, F 115) | n/a | NOT A WIDTH | By reference. The rider leaves one lane sideways into open floor. |
| B 138, 144 | Crossing Pair | "recheck range, terrain and safe route"; "Ride across each lane" | None stated | n/a | NOT A WIDTH | By reference. The two lanes come one after the other. |
| B 201 | Ram cap | "two thereafter if non-crossing and safe" | None stated | n/a | NOT A WIDTH | By reference. Two side-by-side lanes fall under B 38 (2.1 L between them). |
| B 212, 218 | Turnback Ram | "skip the return if the rider, terrain or safe route fails" | None stated | n/a | NOT A WIDTH | By reference. One lane at a time. |
| B 238 | Single Bolt cap | "three from LA6 when the safe gap remains" | None stated | n/a | NOT A WIDTH | By reference. |
| B 244 | Single Bolt answer | "Do not stand on an apparent safe spot against the wall if it also lies on a shot line." | None stated | n/a | NOT A WIDTH | A warning about a spot on a line, not a gap. |
| B 249-255, 752 | Fan Shot (elite Skirmisher) | "three separate Bolt lines ... centre, 18 degrees left and 18 degrees right"; "0.22 L diameter each, 5.00 L maximum travel"; "Ride across the outer line before arrival, or turn into a clearly open gap" | MEASURED wedge between two neighbouring lines: 0.56 L at 2.5 L out, 1.28 L at 4.8 L, 1.34 L at 5.0 L (widest 1.36 L). It reaches 2.1 L only at 7.42 L out, past the 5.00 L the lines run. | None out to 3.71 L (the painted bands are one red area). At most 0.42 L. Never 1.16 L. | SENTENCE | The gap between the rays never counts. The way out that counts is across an outer line. MEASURED: a rider on the centre line 2.5 / 3.65 / 4.8 L out rides 1.35 / 1.71 / 2.06 L sideways in 0.42 / 0.51 / 0.60 s; the tell is 0.92 s. PROPOSAL. Old: "Ride across the outer line before arrival, or turn into a clearly open gap; do not count on all rays sharing the centre path." New: "Ride across the outer line before arrival and out of the fan; the wedges between the rays can be threaded but never count as the way out; do not count on all rays sharing the centre path." No number moves. B 249 ("lacks a safe route") is by reference and then tests the floor outside the fan. For the lead only, not proposed: the wedge would count at 5.0 L only with 27 degrees between lines, at 2.5 L only with 55 degrees. |
| B 261 | Acid Glob and Puddle | "Recheck the safe route at that lock" | None stated | n/a | NOT A WIDTH | By reference. One patch. |
| B 275, 286 | Lit Fuse and Deep Fuse cap | "two from LA6 only if their disks do not overlap"; "two may not overlap" | STATED: card shapes may touch, so 0 L between | None when touching | NOT A WIDTH | A cap, not a way out. No card sends the rider between two disks; each answer is "ride out of the ring". MEASURED for the lead: the floor between two disks counts only from centres 4.80 L apart (Lit Fuse), 5.10 L (tougher), 5.70 L (Deep Fuse). The cap allows 2.70 / 3.00 / 3.60 L. B 38 decides each case. |
| B 318 | Shell Snap | "Do not stay in the central channel" | n/a | n/a | NOT A WIDTH | The channel is inside the damage box. It is the place to leave. |
| B 323 | Elite Shell Snap | "needs the front box to read along an open route" | None stated | n/a | NOT A WIDTH | By reference. |
| B 340 | Split | "Take the safe gap instead of circling back into the wake." | None stated between marks. MEASURED between child bodies: 1.30 L (two children), 1.07 L (three), from `split_child_offset_L` 0.85 L (B 334) | n/a (no floor mark) | NOT A WIDTH | By reference. The children are small bodies that yield to the mount (F 233), not marks and not blocking solids. LR458 gives no width for them. |
| B 360, 382, 393 | Raise, Fairy-ring Raise, Rank Raise | "Never place a spot closer than 1.50 L to the rider" | STATED 1.50 L spawn distance | n/a | NOT A WIDTH | A distance from the rider, not a gap. Same figure as the old boss gap by chance. B 393 "safe route" is by reference. |
| B 404 | War Banner movement | "Stop outside the rider's 1.25 L circle if allies block retreat" | STATED 1.25 L stand-off | n/a | NOT A WIDTH | A stand-off circle round the rider. UNKNOWN whether it was sized from `EscapeGap`; the file does not say. Left alone. |
| B 434, 445, 451 | Dive and Echo Dive | "two from LA4 if rings do not overlap"; "same non-overlap cap"; "if there is a clean way out" | STATED: rings may touch, 0 L between | None when touching | NOT A WIDTH | A cap; the answer is "leave the circle". MEASURED for the lead: floor between two rings counts only from centres 3.90 L (Dive), 4.20 L (tougher), 4.40 L (Echo Dive first ring). |
| B 460, 471-477 | Erupt and Double Break | "two later only if the strips do not overlap"; "Cross each strip's narrow side" | STATED: strips may touch, 0 L between | None when touching | NOT A WIDTH | A cap. Double Break's two strips come one after the other. MEASURED for the lead: floor between two side-by-side strips counts from centre lines 2.75 L apart (2.82 L tougher). |
| B 482 | Plunderer flight | "flee toward a legal authored NPC-only escape gate" | n/a | n/a | NOT A WIDTH | The enemy's exit, not the rider's. |
| B 504, 560 | Sand Ridges lesson and answer | "Ride around a tip"; "Turn toward an open tip early" | None stated | n/a | NOT A WIDTH | By reference to B 554. Words stand. |
| B 505, 816 | Shatter Shards lesson, D32 | "Keep a diagonal exit from the endpoint"; "teach a diagonal exit" | None stated | n/a | NOT A WIDTH | Still true if the diagonal goes across an outer line (see B 565-571). Words stand. |
| B 508 | Geometric Formation lesson | "a grid with gaps" | None stated | n/a | NOT A WIDTH | By reference to B 598. |
| B 510, 512, 525 | Land rule lesson, shared placement, cap table | "if no safe space is legal keep the ordinary attack"; "the rider must keep a reachable `EscapeGap`, not every old route"; "safe-route failures" | None stated | n/a | NOT A WIDTH | By reference. B 512 names `EscapeGap` without a number and so follows B 38. |
| B 538 | Briar Snags | "Cross the clean moss lane to keep full speed." | None stated | n/a | NOT A WIDTH | The snag is a slow patch. It is not damage and not solid, and it is not painted as danger. Its slow is already in the B 38 test ("after any ... Briar Snags slow"). |
| B 549 | Lingering Bile | "Watch the new fixed rim before riding back" | None stated | n/a | NOT A WIDTH | One patch; the answer is to stay outside it. |
| B 554 | Sand Ridges, where a ridge may rise | "at least one route around a tip with full `EscapeGap`" | None stated. The ridge is a solid 1.50 x 0.45 L (B 555). Needed at the tip: 1.63 L to a mark, 1.16 L to another solid. | 1.16 L at each needed width | SENTENCE | `EscapeGap` now means 2.1 L between two marks. A ridge tip is a solid, so "full `EscapeGap`" would ask 0.47 L more than LR458 (tip to mark) or 0.94 L more (tip to solid). PROPOSAL. Old: "and at least one route around a tip with full `EscapeGap`." New: "and at least one route around a tip at the way-out width: 1.63 L between the tip and a damage shape, 1.16 L between the tip and another solid." MEASURED for the lead: a ridge centred in the tightest prop gap (3.5 L, F 308) leaves 1.00 L each side, so it must sit off centre (1.16 L one side, 0.84 L the other; old rule 1.25 and 0.75) or not rise. In the 4.95 L pillar-to-wall corridor it leaves 1.73 L each side. B 557 ("at least one complete reachable route stays open") is by reference. |
| B 565-571, 774 | Shatter Shards (LA5) | "three narrow Bolt lines from the fixed point, facing parent bearing and 35 degrees to either side"; "three 0.18 L disks ... up to 2.30 L"; "Step or ride diagonally into an open wedge rather than run straight along the centre line." | MEASURED wedge between two neighbouring lines: 0.42 L at 1.0 L out, 1.02 L at 2.0 L, 1.20 L at 2.3 L (widest 1.27 L). It would reach the old 1.25 L only at 2.38 L and the new 2.1 L only at 3.79 L; both are past the 2.30 L the lines run. | None out to 1.86 L (one red area). At most 0.33 L. Never 1.16 L. | SENTENCE | If "an open wedge" means the floor between two shard lines, it never counts (it did not reach 1.25 L inside the lines under the old rule either). The way out that counts is across an outer line, or behind the point. MEASURED: a rider on the centre line 1.0 / 1.5 / 2.3 L out rides 1.13 / 1.42 / 1.88 L sideways in 0.36 / 0.44 / 0.55 s; the tell is 0.75 s. PROPOSAL. Old: "Step or ride diagonally into an open wedge rather than run straight along the centre line." New: "Step or ride diagonally across an outer line and out of the fan rather than run straight along the centre line; the wedges between the lines can be threaded but never count as the way out." No number moves. B 566 ("If all indicated ray paths do not fit safely") and B 567 ("No glitter mask over a safe gap") are by reference and can stand. For the lead only, not proposed: the wedge would count at the far end (2.3 L) only with 59 degrees between lines. |
| B 576-582 | Cinder Fall | "or the safe route fails"; "Move clear as the body falls" | None stated | n/a | NOT A WIDTH | By reference. One 0.70 L disk at a corpse. |
| B 587-593 | Fae Glamour | "Check that point against ... escape"; "the old straight escape may now cross the real warning's path" | None stated | n/a | NOT A WIDTH | By reference. The copy is not damage and not solid. The real attack is tested by its own card. |
| B 598 (also 604, 605, 726, 777) | Geometric Formation (LA8), two parallel Lancers | "After the lesson at most two parallel Lancers may advertise with a reachable 1.25 L gap between moving danger and solids."; B 604 "take the visible corridor between staggered lanes"; B 726 "with at least the safe gap along a route through them" | STATED 1.25 L (old). No lane spacing or grid pitch is stated in B or F, so this sentence alone sets the corridor. | 0.31 L at 1.25 L between two lanes; 1.16 L at 2.1 L | SENTENCE | At 1.25 L the corridor B 604 sends the rider into does not count. PROPOSAL. Old: "After the lesson at most two parallel Lancers may advertise with a reachable 1.25 L gap between moving danger and solids." New: "After the lesson at most two parallel Lancers may advertise with a reachable way out: 2.1 L between the two lanes, or 1.63 L between a lane and a solid." MEASURED, what moves: two 0.75 L Ram lanes need centres 2.85 L apart (was 2.00 L); a lane beside a wall needs its centre 2.005 L from the wall; each lane paints 1.69 L wide. Parallel pairs will be legal less often (how much less is UNKNOWN until built; B 605 already falls back to one lane). B 604, 605, 726 and 777 need no new words. The same old sentence is quoted in `boss-cards/LA8-dawnreach-terrace.md` line 246 (another group's file). |
| B 598 | Geometric Formation, Acolyte file | "up to three bodies per file, 0.80 L apart" | MEASURED 0.40 L between body edges | n/a (no mark) | NOT A WIDTH | A spacing of small bodies, not a way out. B 604 sends the rider across the file's open side, not between its bodies. |
| B 654, 660 | Minute pattern table | "if it has a safe exit"; "subject to the safe gap" | None stated | n/a | NOT A WIDTH | By reference. |
| B 719 | LA1 land note | "Mounted fundamentals in ruin gaps." | UNKNOWN | UNKNOWN | UNKNOWN | No width for a ruin gap in B or F. If ruins are solid props, F 308 gives at least 3.5 L, which is over 1.16 L. |
| B 720 | LA2 land note | "adds targets near root gaps; fall zones and their exits do not pick the same flank" | UNKNOWN | UNKNOWN | UNKNOWN | No width for a root gap or an exit in B or F. |
| B 721 | LA3 land note | "Put a warning on only one side of a usable crossing at once; keep a dry exit." | UNKNOWN | UNKNOWN | UNKNOWN | No width for a crossing or boardwalk in B or F. Whether water is solid to the rider is not stated in these files. |
| B 722, 724 | LA4 and LA6 land notes | "never combine a ridge, live fuse and Ram so they occupy both exits"; "without consuming all exits" | UNKNOWN | UNKNOWN | UNKNOWN | The exits have no width in B or F. MEASURED for the lead, if an exit is the smallest prop gap (3.5 L): a mark up to 1.87 L across leaves a counted way beside it; a Lit Fuse disk (2.70 L) leaves 0.80 L, which does not count. |
| B 728 | Play-review checks | "test two parallel Chargers against a wall"; "place a second crest across the last open tip" | None stated | n/a | NOT A WIDTH | A test list. The tests should use the new widths. No words to change. |
| B 793, 815 | Decision records D9, D31 | "route fairness"; "changes the route" | None stated | n/a | NOT A WIDTH | Reasons, no width. |

### BALANCE-feel.md

| Line | Attack or rule | What it says | Clear width between cards at the named place | Unpainted width | Verdict | Proposal (old -> new) or note |
|---|---|---|---|---|---|---|
| F 48, 114, 115 | View choice; warning table | "no room to sidestep a `2.0 L` Stampede lane"; "(`2.0 L` lane)"; "(`1.4 L` lane)" | n/a | n/a | NOT A WIDTH | Widths of the attacks themselves and warning time on screen. No gap. |
| F 132 | Ring wall band | "a `0.40 L` outer stake/wall band on each side" | n/a | n/a | NOT A WIDTH | Thickness of a wall. |
| F 189 | Knight body circle | "Verified against `EscapeGap = 1.25 L` and `ClearancePad = 0.15 L`: `2 * (0.36 + 0.15) = 1.02 L < 1.25 L`" | MEASURED: body and pads need 1.02 L. Narrowest new width (two solids) 1.16 L. | 1.16 L (solids are not painted) | PASS | Still holds: 1.02 < 1.16, with 0.14 L to spare (was 0.23 L). Words in part 2. |
| F 236 | No forced pushes | "so safe-route math always holds" | None stated | n/a | NOT A WIDTH | By reference. |
| F 288, 290 | Ring fit in Courtyard and Bridge | "`9 L` Runner (`17.2 L` spare)"; "`18.8 L` outer, `3.2 L` spare" | MEASURED: Bridge 22.0 - 18.8 = 3.2 L in all, 1.60 L each side if the ring is centred | n/a | NOT A WIDTH | Room to place a ring, not a way out named for the rider (he is inside the ring). For the lead: one side falls under 1.16 L once the ring sits more than 0.44 L off centre. Centring is not stated here. |
| F 289 | Courtyard pillars (LR91) | "every corridor around every pillar (`>= 4.95 L`) exceeds `boss_safe_gap_L (1.50 L) + 2 * (rider_body_radius_L 0.36 L + 0.15 L) = 2.52 L`" | MEASURED (pillar layout recomputed): tightest corridor 4.95 L, pillar to wall; pillar to pillar 5.97 L | 4.95 L (two solids) | PASS | With the new number the file's own test is 2.10 + 1.02 = 3.12 L, and 4.95 L passes with 1.83 L to spare. Two solids alone need 1.16 L. Words in part 2. `game-plan/model/check_feel.py` line 56 (`BOSS_SAFE_GAP_L = 1.50`) and line 470 (the printed "1.50 safe gap"), and line 206 of `check_feel_output.txt`, must follow. |
| F 291 | NPC escape gates | "`escape_gate_width_L = 2.0 L`" | n/a | n/a | NOT A WIDTH | Solid to the knight. Not a rider's way out. |
| F 307 | Bridge prop density | "placed near rails so the central lane stays wide" | None stated | n/a | NOT A WIDTH | No number. F 308 sets the floor. |
| F 308, 517 | Minimum gap between props | "`prop_min_gap_L = 3.5 L` (more than `2x` `boss_safe_gap_L = 1.5 L`, nearly `3x` `EscapeGap = 1.25 L` ... ensuring no `1.5 L` safe gap is ever blocked on both sides" | STATED 3.5 L between two solids | 3.5 L | PASS | 3.5 L is over 1.16 L. "Never blocked on both sides" still holds, since 2.1 < 3.5. The ratios are now wrong: MEASURED 3.5 / 2.1 = 1.67 (not "more than 2x"), 3.5 / 1.16 = 3.02. Words in part 2. For the lead: a mark lying between two props 3.5 L apart leaves a counted way on one side while it is at most 1.87 L across, and on both sides only while at most 0.24 L across. |
| F 310, 315 | Boss ring and props; pathing | "an attack's only safe gap never hides behind one"; "`prop_min_gap_L = 3.5 L` forbids concave traps" | None stated | n/a | NOT A WIDTH | By reference. |
| F 328 | PR7-3 vine arch | "1.00 clear opening ... scenery arch art frames that opening but is not a portal" | STATED 1.00 L | n/a | UNKNOWN | The card is LA7 Lantern Courtier / Follow Her Through (bosses group). These files do not say whether the arch posts are solid. MEASURED: if they are, 1.00 L is 0.16 L under the 1.16 L two solids need and 0.02 L under the 1.02 L the body and pads need. |
| F 345, 373, 374 | Art rows: icon gap; stripe gaps | "0.12 gap on comparison pair"; "Preserve transparent stripe gaps." | n/a | n/a | NOT A WIDTH | Spacing in a picture, not on the floor. |
| F 346, 350, 351, 359, 362 | Art rows for boss props and marks | Sizes of mirrors, a cone, segments, puddles, patches | n/a | n/a | NOT A WIDTH | Sizes of single shapes. No gap or place to stand is named in F. Their cards are in the bosses group. |
| F 352 | PR16-2 wall-rebound shard lines | "2.30 × 0.18 per line ... 35 degrees off incoming line" | MEASURED: the two arms are 70 degrees apart; the wedge between them is 2.1 L wide from 1.99 L out, 2.46 L at the 2.30 L end | 1.16 L from 1.99 L out | NOT A WIDTH | F only gives the art size. Whether the rider is sent into the wedge is on the LA5 boss card (bosses group). |
| F 355 | PR17-2 heat-band wedge | "20-degree wedge ... (centred demo: 6.00 radial reach, 2.08 chord)" | MEASURED 2.08 L at the wall, 6.00 L out | 1.14 L at the wall if both edges are damage | NOT A WIDTH | F gives art size only; "do not ... tint the wedge danger". If the LA6 boss card (bosses group) uses this wedge as a place to stand between two damage shapes, it is 0.02 L short of 2.1 L even at the wall. Flag for that group. |
| F 361 | PR18-5 stilt silk arch | "1.20 span between the feet ... Between the Stilts, gap 1.20 L. ... No danger or collider." | STATED 1.20 L | n/a | UNKNOWN | F says the silk arch has no danger or collider. Whether the stilt feet are solid or damage is on the LA7 Herald card (bosses group). MEASURED: 0.04 L over 1.16 L if solids; far under 2.1 L if damage. |
| F 363, 374 | PR19-3 and PR21-6 patches | "1.40 D per ring"; "The 1.40 L between centres is separate from the 1.40 L diameter." | MEASURED: 1.40 L across, centres 1.40 L apart, so 0.00 L between | None | NOT A WIDTH | F gives art size. The patches touch; nothing in F sends the rider between them. Owning cards are in the bosses group. |
| F 367 | PR20-3 Four-gap Quake band | "four 40-degree gaps centred on the compass points"; band travels "from 1.00 to 6.00" | MEASURED gap between the band's two ends: 0.68 L at 1.0 L out, 1.50 L at 2.19 L, 2.10 L at 3.07 L, 4.10 L at the wall (6.0 L) | None at 1.0 L; 1.16 L from 3.07 L out | UNKNOWN | F does not say where in the gap the rider stands; the LA8 Titan card does (bosses group). The gap counts only from 3.07 L out (old rule: from 2.19 L). Flag for that group. |
| F 370 | PR21-2 guard square | "3.00 × 3.00 on square axes; six 0.25 D visual post glyphs, absent on open side" | MEASURED 3.00 L opening | 3.00 L if the posts are solids | NOT A WIDTH | Art size. The play is on the LA8 Hierarch card (bosses group). 3.00 L is over every new width. |
| F 480 | Rider knockback setting | "zero preserves safe routes" | None stated | n/a | NOT A WIDTH | By reference. |
| F 536 | Decision record, body circles | "Keeps feet/corridor collision tight against `1.25 L` safe routes" | Same check as F 189 | n/a | NOT A WIDTH | A reason that quotes the old number. Words in part 2. |

## 2. Sentences that only quote the old numbers

All new words are PROPOSAL.

1. B 38. Old: "`EscapeGap` is 1.25 L of genuinely open route measured across its tightest point." New: as in the table row for B 38.
2. B 598. Old: "with a reachable 1.25 L gap between moving danger and solids". New: as in the table row for B 598.
3. F 189. Old: "Verified against `EscapeGap = 1.25 L` and `ClearancePad = 0.15 L`: `2 * (0.36 + 0.15) = 1.02 L < 1.25 L`, leaving clean corridor clearance." New: "Verified against the `1.16 L` way-out width between two solids (LR458) and `ClearancePad = 0.15 L`: `2 * (0.36 + 0.15) = 1.02 L < 1.16 L`, leaving clean corridor clearance."
4. F 289. Old: "exceeds `boss_safe_gap_L (1.50 L) + 2 * (rider_body_radius_L 0.36 L + 0.15 L) = 2.52 L`". New: "exceeds `boss_safe_gap_L (2.10 L) + 2 * (rider_body_radius_L 0.36 L + 0.15 L) = 3.12 L`". MEASURED: 4.95 L still exceeds it.
5. F 308. Old: "(more than `2x` `boss_safe_gap_L = 1.5 L`, nearly `3x` `EscapeGap = 1.25 L`, and wider than a Giant's `1.20 L` body), guaranteeing no dead-end pockets and ensuring no `1.5 L` safe gap is ever blocked on both sides." New: "(`1.67x` `boss_safe_gap_L` and `EscapeGap`, both `2.1 L`; `3x` the `1.16 L` two solids need; and wider than a Giant's `1.20 L` body), guaranteeing no dead-end pockets and ensuring no `2.1 L` safe gap is ever blocked on both sides."
6. F 536. Old: "tight against `1.25 L` safe routes". New: "tight against the `1.16 L` way-out width between two solids".

Found while checking, outside my two files (for the groups that own them):

- `game-plan/boss-cards/LA8-dawnreach-terrace.md` line 246: "At most two parallel Lancers advertise, with a reachable 1.25 L gap". Same sentence as B 598.
- `game-plan/model/check_feel.py` line 56 `BOSS_SAFE_GAP_L = 1.50`; line 470 prints "(1.50 safe gap + 2x0.51)". `game-plan/model/check_feel_output.txt` line 206 prints "4.95 L >= 2.52 L (1.50 safe gap + 2x0.51)".

Same figure, different thing. Do not change (all STATED, read by me):

- B 123 `flanker_lead_cap_L` 1.25 L. B 178 and 745 Braced Shove reach 1.25 L. B 287 and 754 Deep Fuse tell 1.25 s. B 404 War Banner's 1.25 L circle (see the table). B 434 and 445 Dive range from 1.25 L.
- B 130, 141, 741, 742 Cut-in lane 1.50 L long. B 282, 304, 753, 755 tougher Sapper radius 1.50 L. B 360, 382, 393 spawn distance 1.50 L. B 422 and 516 timings of 1.50 s. B 555 and 773 ridge 1.50 L long. B 64, 65, 67 fade times 1.50 s.
- F 5, 190, 454 `pickup_reach_L` 1.5 L. F 85, 136, 176, 432 zoom 1.25. F 114, 115 table values 1.50. F 175, 444 `camera_wall_overscan_L` 1.5 L. F 266, 504 `mouse_steer_full_L` 1.50 L. F 326, 335, 339, 349, 351 art sizes of 1.50. F 431 `boss_camera_ease_s` 1.5 s.

## 3. Counts

Counted from the rows of the two tables above (a row may cover several lines).

| Verdict | Rows |
|---|---:|
| PASS | 3 |
| SENTENCE | 5 |
| CHANGE | 0 |
| NOT A WIDTH | 50 |
| UNKNOWN | 7 |

- PASS: F 189, F 289, F 308.
- SENTENCE: B 38, Fan Shot (B 255), Sand Ridges (B 554), Shatter Shards (B 571), Geometric Formation (B 598).
- UNKNOWN: B 719, B 720, B 721, B 722 with 724, F 328, F 361, F 367.

## 4. What I could not check, and why

- Land terrain (B 719 to 724). "Ruin gaps", "root gaps", "a usable crossing", "a dry exit", "both exits" and "bridge wall" have no widths in B or F. I do not know where they are sized.
- Art rows in F whose cards belong to the bosses group (F 328, 352, 355, 361, 367, 370). F gives the size of the picture. The place the rider is told to stand is on the boss card. I looked at the boss cards only far enough to name the owner; I did not judge them.
- Whether the War Banner's 1.25 L circle (B 404) was sized from `EscapeGap`. The file does not say.
- Whether anything relied on `prop_min_gap_L` being "more than 2x" the boss gap (F 308). I found no other use of that ratio in B or F. I did not search the other files.
- How often the wider gap will delay or cancel a later attack (a second fuse, a third Bolt, a second Lancer, a ridge in a tight corridor). LR458 itself calls this UNKNOWN until the first build.
- Body gaps. Small bodies yield to the mount, so I did not treat them as solids. Whether a Heavy or Giant regular body "blocks" in the sense of LR458 at a given moment is decided at run time by B 38, not by a stated width.

Unclear points in the brief, and what I did:

- No verdict fits a line that names the way out only by reference to the shared rule. I used NOT A WIDTH with the note "by reference".
- The brief does not say how to measure the width of a wedge. I used the widest free circle on the halfway line and printed the straight-across measure beside it. Same verdicts.
- The brief asks for "the four counts" in the message but lists five verdict words (with UNKNOWN). I give all five.
- LR458 says `EscapeGap` "rises from 1.25 L to 2.1 L" and also gives 1.63 L and 1.16 L against solids. So one name now stands for three widths. My new words for B 38, B 554 and B 598 spell the three out. The lead may prefer three named settings instead.
