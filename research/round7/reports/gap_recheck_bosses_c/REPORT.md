# Way-out re-check: boss cards of lands 6, 7 and 8 (group bosses_c)

Checked against lead ruling LR458 (`/home/user/workspace/dk_decisions/round7/lead/g23/RULING-D.md`).

## What I read and how I measured

- Read whole: `game-plan/boss-cards/LA6-ashen-citadel.md` (243 lines), `LA7-gloaming-glade.md` (271 lines), `LA8-dawnreach-terrace.md` (278 lines).
- Read for the kit's numbers: `game-plan/BOSS-CARD-FORMAT.md`, and `game-plan/ENEMIES-bosses.md` lines 63 to 87, 121 to 170 and 233 to 665. I name the kit file as "kit" below.
- Line numbers are those of `git -C /home/user/workspace/tdr_r6 show "origin/main:<path>"`.
- Script: `widths.py` in this folder. Its output: `results.txt` in this folder. Run it with `python3 widths.py > results.txt`.
- The script also checks that each of the 100 quotes it uses stands on the line I give. All 100 were found (results.txt, section 0).
- Width rule used: the plan's own. The script first re-computes LA4 line 42 ("45-degree wedge ... 1.71 L clear") and gets 1.713 L (results.txt, section 1). So: clear width of a wedge at distance d = 2 x d x sin(half the angle), less the line width.
- Unpainted width = clear width less 0.94 L (two damage shapes) or less 0.47 L (one solid).
- New widths: 2.1 L between two damage shapes, 1.63 L against a solid, 1.16 L between two solids.

Labels: every number in the two width columns is MEASURED (script, section named in the note). Every quote is STATED at the file and line given. PROPOSAL and UNKNOWN are marked where they occur.

Many attacks on these cards are kit attacks. The card only carries the kit's words or numbers. Where the fix belongs to the kit, I say "kit-owned" and give the kit line. The same fix then applies to the other lands' cards, which other checkers hold.

## 1. Table: one row per place

Long proposals are written out in full in section 1b. The table gives their code (P1 to P4, K1 to K4).

| # | File and line | Attack or rule | What the card says | Clear width between cards at the named place | Unpainted width | Verdict | Proposal or note |
|---|---|---|---|---|---|---|---|
| 1 | LA6 line 24 | Rift Stomp (kit B3 Quake Stomp) | "ring 1 to 6 L with 70 deg gap"; "a clear 70 deg gap" | No place named. Gap is 1.147 L at 1 L from the boss's centre, 2.1 L at 1.83 L, 6.88 L at 6 L | 0.207 L at 1 L; 1.16 L at 1.83 L | PASS | The gap is wide enough from 1.83 L out (old rule: 1.31 L). That is inside the band's own 1 to 6 L. The kit tests "the gap's near edge", which is too narrow a place: see K1 (kit-owned). Section 2 of results.txt. |
| 2 | LA6 line 48 | Slag Fan (kit M1 Fan Volley) | "5 Bolt lines (40 deg fan, 0.25 L wide, stopping at 4.5 L or wall) + five 0.8 L Landing rings" | Card names no way out. Between two lines: 0.534 L at 4.5 L. Line ends are 0.784 L apart, so the end rings overlap | -0.406 L (painted shut) | SENTENCE | The kit says "ride across the lines through one of the gaps" (kit line 320). No gap counts: the hurt circle (0.64 L) does not even fit before 5.1 L. The real way out is wide of the fan: 1.98 L sideways at 4.5 L, inside the 2.4 L reach. Or straight back past the end rings: 1.12 L. Fix the kit sentence: K2. Section 4. |
| 3 | LA6 lines 49, 56 | Cinder Bead, heat-band wedge | "faint neutral 20 deg heat-band wedge"; "snap right back inside the 20 deg heat-band wedge" | 1.563 L across at 4.5 L | not a damage mark | NOT A WIDTH | The wedge is neutral. It is where the rider must stay to jam the bow, not a shelter and not a way out. The dodge is a sidestep off one 0.25 L line. |
| 4 | LA6 line 51 | Furnace Fan (kit M4 Bolt Wall) | "10 Bolt lines in a 120 deg fan from the bow, 12 even slots with 2 empty gaps" | One empty slot at 4.5 L from the bow: 1.453 L (1.313 L if slots are 10 degrees apart). 2.1 L only from 6.21 L (6.77 L) | 0.513 L (0.373 L) | CHANGE | Kit-owned (kit line 349). The Marksman keeps 4 to 5 L (kit line 304), so the gaps do not count where the fight happens. PROPOSAL P1: leave the two empty slots side by side as one gap. Section 5. |
| 5 | LA6 line 76 | Slag-Vent Slam (kit Bo3 Powder Ring) | "four 1.5 L rings in a plus shape ... at 2.5 L, centre safe"; "he stands unharmed in the safe centre" | Hollow middle: 2.0 L across, between opposite rings | 1.06 L (needs 1.16 L). The boss's body, 1.6 to 1.85 L across, stands in it: 0.2 L or less of floor beside it | SENTENCE | The middle is not hit, but it does not count as a way out. The real way out is the kit's other one, "ride out of the square": at most 1.82 L to open floor, reach 6.8 L. Fix the kit sentence: K3. The card's words "centre safe" can stay: they say what is hit. Section 6. |
| 6 | LA6 line 103 | Twin Cinder Cross (kit S4 Cross Swoop) | "Two Stampede lanes (FX6-4/5), 1.8 L wide in an X" | No place named. Wedge between the arms is 2.1 L wide from 2.76 L from the crossing; 2.443 L at 3 L | 1.16 L at 2.76 L; 1.503 L at 3 L | PASS | The rider stands on the crossing at lock. 2.76 L is inside the 3.6 L reach. The longest wedge is always at least 6 L long on the floor. Optional kit sentence: K4. Section 7. |
| 7 | LA6 lines 106, 108 | Shatter the Hot Slab | "four cardinal 0.9 s Bolt lines ... (4.0 L length, 0.22 L width, Graze) from its four sides"; "Step cleanly between the four cardinal Slab Shard Bolt lines" | 2.1 L from 1.64 L from the slab's centre. A rider who left the slab's 1.6 L ring is at least 1.92 L out: 2.495 L | 1.16 L at 1.64 L; 1.555 L at 1.92 L | PASS | The wide part lies inside the lines' own length (0.5 to 4.5 L from the slab's centre). Step off a line: 0.43 L, reach 2.4 L. Section 8. |
| 8 | LA6 line 126 | Rift Muster (kit W1 Call to Arms) | "4 dashed grey entry marks >=2 L from rider (each then fills 0.90 s into a 0.9 L striped fire rift for 3.0 s)" | none | none | NOT A WIDTH | 2 L is a distance from the rider, not a gap between shapes. UNKNOWN: how far apart the four rifts are, and whether 0.9 L is their radius or their width. The card does not say. |
| 9 | LA6 line 129 | Ash-Guard Line (kit W4 Muster Line) | "with one 2 L gap"; "a clear 2 L gap"; "one clear aisle 2 L wide (the gap's path)" | 2.0 L, marked floor on both sides | 1.06 L | CHANGE | Short by 0.1 L. PROPOSAL P2: 2 L becomes 2.1 L. Kit-owned (kit line 522, LEAD-RULINGS line 162). Section 9. |
| 10 | LA7 line 23 | Fields with pillars | "No attack's only gap is ever behind a pillar (LR29). Ring sizes and pillar spacing are `BALANCE-feel.md`'s." | none | none | NOT A WIDTH | No number here. It points to the feel file. That file's line 308 quotes the old numbers: see section 2 of this report. |
| 11 | LA7 line 30 | "Never unfair" rule | "every way out passes the LR29 check (a safe place reachable in the tell less 0.3 s at 4.0 L/s, by a clear path)" | none | none | NOT A WIDTH | Names the check, not a width. It follows kit line 144, which holds the number. |
| 12 | LA7 line 49 | Quake Stomp (kit B3) | "Shockwave ring FX6-8 with the kit's gap (B3 rule), clipped by the planted stone" | As row 1: 2.1 L from 1.83 L from the boss's centre | 1.16 L at 1.83 L | PASS | As row 1. Kit note K1. |
| 13 | LA7 lines 53, 56, 265 (and 36) | Standing Stone, the lee strip | "an unfilled strip `boggart.lee_width_L` = 1.5 L wide (never narrower than `boss_safe_gap_L`)"; "slip behind the stone before the Quake" (line 55) | 1.5 L, band on both sides | 0.56 L | CHANGE | The strip is not the guaranteed way out (line 53 says the kit's gap is). But the card tells the rider to ride it, and LR458 names a lee strip. PROPOSAL P3: strip 2.1 L wide, stone stays 1.5 L. Section 3. |
| 14 | LA7 line 75 | Fan Volley (kit M1) | "Five Bolt lines FX6-1 from the bow" | Lines reach the ring wall here. Between two lines: 0.534 L at 4.5 L, 1.842 L at 12 L (the longest a line can be) | -0.406 L at 4.5 L; 0.902 L at 12 L | SENTENCE | As row 2. The gap never reaches 2.1 L in the ring (it would need 13.5 L). Wide of the fan is in reach for a rider up to 5.72 L from the bow. K2. |
| 15 | LA7 line 77 | Fall Back (kit M3) | "Four Landing rings ... 1.4 L apart toward the rider (kit)" | 0.000 L: the rings have radius 0.7 L (kit line 336), so they touch | none | NOT A WIDTH | The four rings are one row. No way through is claimed. The kit says "ride round the caltrops, not through them" (kit line 341). Section 13. |
| 16 | LA7 line 78 | Bolt Wall (kit M4) | "(12 slots over 120 degrees, two left empty)" | As row 4: 1.453 L at 4.5 L | 0.513 L | CHANGE | As row 4. P1. |
| 17 | LA7 line 105 | Curtsey of Spores (kit Bo3) | "Four Landing rings in the kit's plus shape"; "she sits safe in the middle" | As row 5: 2.0 L across | 1.06 L, and her body fills it | SENTENCE | As row 5. K3. |
| 18 | LA7 line 134 | Cross Swoop (kit S4) | "Two Stampede lanes crossing at 90 degrees, both outlined from the first frame" | As row 6: 2.1 L from 2.76 L from the crossing | 1.16 L there | PASS | As row 6. |
| 19 | LA7 line 162 | Muster Line (kit W4) | "one clear aisle 2 L wide (the gap's path)" | 2.0 L | 1.06 L | CHANGE | As row 9. P2. |
| 20 | LA7 lines 165, 269 | Between the Stilts | "feet `herald.stilt_gap_L` = 1.2 L apart"; "the stilts never close on him" (line 168) | 1.2 L if that is clear floor between the feet | 1.2 L if clear (two solids need 1.16 L: 0.04 L spare) | UNKNOWN | The card does not say whether 1.2 L is clear floor or centre to centre, nor whether a stilt is solid. If it is centre to centre and the stilts are solid, each foot may be at most 0.04 L wide. PROPOSAL (only to settle it): "feet `herald.stilt_gap_L` = 1.2 L apart" -> "with `herald.stilt_gap_L` = 1.2 L of clear floor between its feet". It is not a tell's way out: nothing hurts there. Section 13. |
| 21 | LA7 line 241 | Giant Blackthorn Knight, Bulwark Slam (kit G4) | "Shockwave ring from 1 L to 4 L with the kit's 90 degree gap behind it; safe inside 1 L and beyond 4 L. What the rider does: be beyond 4 L or in the gap behind" | Gap behind: 1.414 L at 1 L, 2.1 L from 1.485 L, 5.657 L at 4 L. Beyond 4 L: open floor | 1.16 L at 1.485 L | PASS | Both named ways out count. "safe inside 1 L" is true but does not count: 2.0 L across, 1.06 L unpainted, and the giant stands in it. The card does not send the rider there. Section 12. |
| 22 | LA8 line 25 | Fields with pillars | Same words as row 10 | none | none | NOT A WIDTH | As row 10. |
| 23 | LA8 line 33 | "Never unfair" rule | "every way out passes the LR29 check (... no credit is taken for a travelling band's travel time)" | none | none | NOT A WIDTH | As row 11. |
| 24 | LA8 line 52 | Quake Stomp (Four Gaps) | "four gaps of 40 degrees, one on each compass point"; "a place in a gap at least `boss_safe_gap_L` wide must be reachable in the tell less 0.3 s ...; if none is, the kit swaps in B1" | At the place the rule names (where the gap is `boss_safe_gap_L` wide): 2.1 L, which is 3.07 L from the Titan's centre (old: 1.5 L at 2.19 L). 0.684 L at 1 L; 4.104 L at 6 L | 1.16 L at 3.07 L | PASS | The rule names the setting, so it follows the new number without a word changed. The place moves 0.88 L farther out. I measured how often it is still in reach: see the note under this table. Section 10. |
| 25 | LA8 lines 78, 86 | Fan of Bearings (kit M1, 180 degree fan) | "five compass bearings 45 degrees apart"; "ride the wedges. Keep yourself between two of its bearings as you close in" | 3.194 L at 4.5 L from the sceptre; 2.811 L at 4 L; 2.1 L from 3.07 L; 1.663 L at 2.5 L | 2.254 L at 4.5 L; 1.871 L at 4 L; 1.16 L at 3.07 L | PASS | Wide enough over the whole keep distance (4 to 5 L). Closer than 3.07 L the wedge no longer counts; the rider can still ride it. Mid-wedge is at most 1.72 L sideways at 4.5 L, reach 2.4 L. Section 11. |
| 26 | LA8 line 80 | Fall Back (kit M3) | "Four Landing rings starting at its feet, 1.4 L apart toward the rider (kit)" | 0.000 L | none | NOT A WIDTH | As row 15. |
| 27 | LA8 line 81 | Bolt Wall (kit M4) | "(12 slots over 120 degrees, two empty)" | As row 4: 1.453 L at 4.5 L | 0.513 L | CHANGE | As row 4. P1. |
| 28 | LA8 line 84 | Fixed Angles, bearing tolerance | "within `arbiter.bearing_tolerance_L` = 0.45 L of the knight" | none | none | NOT A WIDTH | It is the test for whether the Arbiter may fire. No gap is 0.45 L wide. |
| 29 | LA8 line 108 | Lattice (kit Bo3) | "Four Landing rings in the kit's plus shape, turned to the compass points"; "he kneels safe in the middle" | As row 5: 2.0 L across | 1.06 L, and his body fills it | SENTENCE | As row 5. K3. |
| 30 | LA8 line 138 | Cross Dive (kit S4) | "Two Stampede lanes on diameters 90 degrees apart" | Wedges run from the ring's centre to the ring wall: 2.1 L from 2.76 L out; 6.685 L at the wall | 1.16 L at 2.76 L; 5.745 L at the wall | PASS | The crossing is the ring's centre, not the rider. A rider in a wedge is already safe. |
| 31 | LA8 line 167 | Muster Line (kit W4) | "one clear aisle 2 L wide (the gap's path)" | 2.0 L | 1.06 L | CHANGE | As row 9. P2. |
| 32 | LA8 lines 170 to 172 | Break the Square, the open side | "posts on a square `hierarch.square_L` = 3.0 L across ...: two posts on each of three sides ..., and the side away from the rider left open"; "ride round to the open side" | At most 3.0 L. The exact figure is UNKNOWN | UNKNOWN | UNKNOWN | The card does not say where on each side the posts stand, nor how wide a guard is, nor whether a guard on a post blocks. If guards block, the door still counts (1.16 L, two solids) unless each end post reaches more than 0.92 L into the open side. No damage mark is involved: guards "use their own marked attacks only outward" (line 171). |
| 33 | LA8 line 246 | Giant Dawn Lancer, two parallel Rams | "At most two parallel Lancers advertise, with a reachable 1.25 L gap" | 1.25 L, as the rule's own number | 0.31 L between two lanes; 0.78 L between a lane and a solid | CHANGE | Number only. PROPOSAL P4. The rule limits itself: "with no safe parallel route it uses a single lane". UNKNOWN: where the gap lies. See P4. Section 13. |

Note on row 24 (MEASURED, results.txt section 10). Share of rider positions in the ring from which a counting place in one of the four gaps is within the 2.8 L reach, in a straight line. Outside that share the card's own rule swaps in B1.

| Titan stands | Old: gap 1.5 L wide | New: gap 2.1 L wide | New, and the rider's pivot on unpainted floor |
|---|---|---|---|
| Ring centre | 100.0 % | 100.0 % | 100.0 % |
| 2 L north | 99.0 % | 99.0 % | 98.2 % |
| 3 L north | 97.7 % | 96.3 % | 94.7 % |
| 4 L north | 96.0 % | 95.8 % | 94.2 % |
| 5 L north | 93.8 % | 93.8 % | 91.7 % |
| 2 L north-east | 98.5 % | 98.5 % | 97.8 % |
| 3 L north-east | 96.4 % | 96.4 % | 95.4 % |
| 4 L north-east | 93.3 % | 91.0 % | 89.4 % |
| 5 L north-east | 89.5 % | 89.5 % | 88.0 % |

So the new width costs at most 2.3 points of the floor (3.9 points if the pivot must stand on unpainted floor). The attack keeps its character.

## 1b. Proposals in full

All of these are PROPOSAL. Old words are exact. I changed nothing in the plan.

### P1. Bolt Wall gaps (rows 4, 16, 27). Kit-owned: kit line 349.

MEASURED (section 5 of results.txt). STATED: the Marksman "keeps 4 to 5 L from the rider (`marksman.keep_L` = 4.5)" (kit line 304).

| Gap | At 4.0 L from the bow | At 4.5 L | At 5.0 L | 2.1 L wide from |
|---|---|---|---|---|
| One empty slot (today) | 1.264 L | 1.453 L | 1.643 L | 6.21 L |
| Two empty slots side by side (A) | 2.004 L | 2.286 L | 2.567 L | 4.17 L |
| Three empty slots side by side (B) | 2.723 L | 3.095 L | 3.467 L | 3.16 L |

These use 120/11 = 10.909 degrees between slots. UNKNOWN: "12 evenly spaced slots" could also mean 10 degrees between slots. Then the figures are: today 1.139 / 1.313 / 1.486 L, from 6.77 L; A 1.821 / 2.079 / 2.338 L, from 4.54 L; B 2.486 / 2.828 / 3.170 L, from 3.44 L.

Today's gap also misses the kit's own 1.6 L at 4.5 L (it reaches 1.6 L only from 4.89 L).

Option A, the smallest change. Ten lines, the fan, the slots and the tell all stay. Only where the two empty slots sit changes.

- Kit line 349: "two slots are left empty as the gaps, so ten lines show. Each gap is at least 1.6 L wide at the rider's distance (`marksman.wall.gap_L` = 1.6); the gaps are the two empty slots nearest the rider that pass the way-out check" -> "two slots side by side are left empty as one gap, so ten lines show. The gap is at least 2.1 L wide at the rider's distance (`marksman.wall.gap_L` = 2.1); it is the pair of empty slots nearest the rider that passes the way-out check"
- Kit line 349: "if the gaps never move" -> "if the gap never moves"
- Kit line 353: "ride to a gap" -> "ride to the gap"
- LA6 line 51: "12 even slots with 2 empty gaps" -> "12 even slots with 2 side by side left empty as one gap"
- LA6 line 51: "(12 even slots, 2 left empty as gaps)" -> "(12 even slots, 2 side by side left empty as one gap)"
- LA7 line 78: "(12 slots over 120 degrees, two left empty)" -> "(12 slots over 120 degrees, two side by side left empty)"
- LA8 line 81: "(12 slots over 120 degrees, two empty)" -> "(12 slots over 120 degrees, two side by side empty)"
- `BALANCE.md` line 1079: "120, 12, 1.6" -> "120, 12, 2.1"

Where A falls short. A rider nearer than 4.17 L to the bow gets a gap under 2.1 L (2.004 L at 4.0 L). Within 3.64 L he can ride wide of the fan's edge instead (reach 3.6 L). Between 3.64 and 4.17 L neither counts, and the kit's rule swaps in the plain attack (kit line 144). If the slots are 10 degrees apart, A is short at 4.5 L too (2.079 L).

Option B, if the lead wants a counted gap over the whole 4 to 5 L keep distance under either reading. Three slots side by side are left empty, so nine lines show. It is 2.1 L wide from 3.16 L (3.44 L). The words change as in A, with "three slots side by side" for "two slots side by side", and nine for ten wherever the lines are counted (kit line 349 "ten Bolt lines", "so ten lines show", "split the ten", "ten clicks"; LA6 line 51 "10 Bolt lines" twice and "ten glowing bolt tips"; LA7 line 78 "Ten Bolt lines"; LA8 line 81 "Ten Bolt lines").

What else moves. Painted floor: A paints the same ten lines; one wide clear wedge replaces two thin ones. B paints one line fewer. Reach of the shape: unchanged; lines still stop at the ring wall. Nothing leaves the floor or the screen. Other places that quote the old figures: LA3 line 55, LA4 line 67, LA5 line 51 (other checkers' cards), `BALANCE.md` line 1079.

Not proposed: widening the fan. A one-slot gap of 2.1 L at 4.5 L needs a fan of 166.5 degrees.

### P2. Muster Line aisle (rows 9, 19, 31). Kit-owned: kit line 522.

MEASURED (section 9). The aisle is 2.0 L between two marked areas: 1.06 L unpainted. At 2.1 L it is 1.16 L.

- LA6 line 129: "with one 2 L gap" -> "with one 2.1 L gap"
- LA6 line 129: "along the wall with a 2 L gap" -> "along the wall with a 2.1 L gap"
- LA6 line 129: "with a clear 2 L gap" -> "with a clear 2.1 L gap"
- LA6 line 129, LA7 line 162, LA8 line 167: "one clear aisle 2 L wide" -> "one clear aisle 2.1 L wide"
- Kit line 522: "has one gap 2 L wide" -> "has one gap 2.1 L wide"; "one clear aisle 2 L wide" -> "one clear aisle 2.1 L wide"
- `LEAD-RULINGS.md` line 162 (LR105) carries both phrases and needs the same two changes.

What else moves. The row left for the six guards on a full 12 L diameter goes from 10.0 L to 9.9 L (1.667 L to 1.650 L per guard). The marked floor shrinks by at most 1.2 L^2. Tell, damage, reach (3.6 L) and the row's depth do not change. Nothing leaves the floor. Other cards with the old words: LA1 line 145, LA2 line 137, LA3 line 137, LA4 line 154, LA5 line 129 (other checkers). `BALANCE.md` line 324 has "a 2 L gap always open" for a map event; I did not read that rule.

### P3. Standing Stone lee strip (row 13). The card's own number.

MEASURED (section 3). The strip is 1.5 L wide between two parts of the band: 0.56 L unpainted. The rider's picture would stand on paint while he is safe.

Option C, the smallest change (my pick). The strip becomes 2.1 L wide. The stone keeps its size.

- LA7 line 53: "solid, 1.5 L across (as wide as the strip it shelters)" -> "solid, 1.5 L across"
- LA7 line 53: "an unfilled strip `boggart.lee_width_L` = 1.5 L wide" -> "an unfilled strip `boggart.lee_width_L` = 2.1 L wide"
- LA7 line 53: "where the full 1.5 L width is clear to the ring wall" -> "where the full 2.1 L width is clear to the ring wall"
- LA7 line 56: "or the strip would be narrower than 1.5 L" -> "or the strip would be narrower than 2.1 L"
- LA7 line 265: "`boggart.lee_width_L` = 1.5" -> "`boggart.lee_width_L` = 2.1"
- `BALANCE.md` line 1234: "| 7 Gloaming Glade | `boggart.lee_width_L` | 1.5 L |" -> "| 7 Gloaming Glade | `boggart.lee_width_L` | 2.1 L |"

What else moves under C. The unpainted lee is 1.16 L wide, so it sits inside the 1.5 L stone's outline: it reads as the stone's shadow. The strip reaches 0.3 L past each side of the stone. So the words "it is clipped at the stone (the shared clipping rule)" (line 53) no longer explain the whole strip; the lead may want "it is left unfilled behind the stone". The band gives up 0.6 L^2 more floor per 1 L of strip. The strip is no longer and no shorter. It will show less often, because "the full 2.1 L width is clear to the ring wall" is harder to meet. UNKNOWN how much less often: the stone stands wherever the Smash landed. The words "(never narrower than `boss_safe_gap_L`)" stay true (2.1 = 2.1). The picture "Planted spiral stone and its ivory-edged lee strip" (line 257) is drawn at the new width.

Option A. Stone and strip both 2.1 L. Then line 53 "solid, 1.5 L across" -> "solid, 2.1 L across", and the prop changes (LR263, line 36: "a box 1.50 L long", "one 1.50 L by 1.00 L face", "outside the 1.50 L" -> 2.10 L each). The same slab is the Boggart's club, so the body's picture changes too. Larger change.

Option B. Keep the stone at 1.5 L and make the strip the stone's shadow as seen from the Boggart, which widens with distance. It is 2.1 L wide from 3.79 L from the Boggart when the stone stands 2.6 L away (2.99 L when 2.0 L away; 5.70 L when 4.0 L away). This changes the strip's shape and needs new words throughout. Larger change.

### P4. Giant Dawn Lancer, parallel Rams (row 33). Number only.

- LA8 line 246: "with a reachable 1.25 L gap" -> "with a reachable `EscapeGap` (2.1 L between two danger marks, 1.63 L between a mark and a solid)"
- The same words stand in `ENEMIES-behaviours.md` line 598: "with a reachable 1.25 L gap between moving danger and solids". That file is another checker's.

UNKNOWN: where this gap lies. Line 246 asks each Ram lane to pass "within 0.60 L sideways of the rider". MEASURED: if both parallel lanes do, their centres are at most 1.2 L apart and two 1.9 L lanes overlap by 0.7 L. So the gap is not between the two lanes; it is the rider's way out beside them. The card does not say. If the gap were between the two lanes, their centres would have to be 4.0 L apart (3.15 L today).

What else moves. Nothing in size or time. Two Lancers will advertise together less often, and the card's own fallback (a single lane) covers the rest.

### K1 to K4. Kit sentences (`game-plan/ENEMIES-bosses.md`). Kit-owned; whoever checks the kit file may already hold them.

- K1, kit line 280 (Quake Stomp, rows 1 and 12). "If the way-out check finds the gap's near edge out of reach (2.8 L in 0.7 s for this 1.0 s tell)" -> "If the way-out check finds no place in the gap that is at least `boss_safe_gap_L` wide in reach (the gap is 2.1 L wide from 1.83 L from the Ogre's centre; reach 2.8 L in 0.7 s for this 1.0 s tell)". MEASURED: with the gap 90 degrees round, the old place is in reach for a rider up to 3.41 L from the boss; the new place up to 2.83 L. Farther out, the gap already turns toward him in 15 degree steps. In the same line, "so standing against the Ogre is also safe" is true but is not a counted way out (2.0 L across, 1.06 L unpainted, the body in it).
- K2, kit line 320 (Fan Volley, rows 2 and 14). "ride across the lines through one of the gaps, or ride wide of the whole fan" -> "ride wide of the whole fan. The gaps between the lines are too narrow to count as a way out". MEASURED: wide of the fan is in reach (2.4 L) for a rider up to 5.72 L from the bow. The gaps also failed the old 1.5 L (they reach it only at 10.04 L).
- K3, kit line 401 (Powder Ring, rows 5, 17, 29). "either ride out of the square, or ride in to the safe middle and strike the Bombardier while it cowers" -> "ride out of the square; that is the way out. A bold rider may instead ride in to the middle and strike the Bombardier while it cowers: the middle is not hit, but it is too tight to count as a way out". MEASURED: a rider touching the body on a diagonal is clear of the rings by 0.049 L (1.6 L body) or 0.013 L (1.85 L body). Not proposed: moving the rings. 2.55 L (from 2.5 L) makes the hollow 2.1 L across, but the body still fills it; leaving 1.63 L beside the body needs the rings at 3.93 L or more.
- K4, kit line 470 (Cross Swoop, rows 6, 18, 30). Optional. "the safe floor is the four wedges between the arms of the X" -> "the safe floor is the four wedges between the arms of the X; a wedge is wide enough to count from 2.76 L from the crossing".

## 2. Sentences that only quote the old numbers

In my three cards (the script scanned every line for `boss_safe_gap_L`, `EscapeGap`, "1.25 L" and `lee_width_L`; results.txt section 0):

| File and line | Old words | New words |
|---|---|---|
| LA6 | none found | none |
| LA7 line 53 | "(never narrower than `boss_safe_gap_L`)" | No change if the strip becomes 2.1 L (P3). If the strip stays 1.5 L, the words become false and must go. |
| LA7 lines 53, 56, 265 | "`boggart.lee_width_L` = 1.5 L wide"; "the full 1.5 L width"; "narrower than 1.5 L"; "`boggart.lee_width_L` = 1.5" | As P3: 2.1 in each. This number was set equal to the old boss gap. |
| LA8 line 52 | "a place in a gap at least `boss_safe_gap_L` wide" | No change. It names the setting. The place moves from 2.19 L to 3.07 L from the Titan (row 24). |
| LA8 line 246 | "with a reachable 1.25 L gap" | As P4. |

Read and found not to be gap values, so nothing to correct: LA7 line 53 "1.5 L across" (the stone's size), LA7 line 55 "earns 1.5 s", LA8 line 171 "`hierarch.inside_L` = 1.5 L" (a range to the Hierarch), LA6 line 76 "1.5 L rings" (a radius), LA6 line 128 "1.5 L step back".

Outside my files, met on the way (PROPOSAL; other checkers may own them):

| File and line | Old words | New words |
|---|---|---|
| Kit line 144 | "Every tell leaves a way out at least 1.5 L wide (the same width the lords file uses, `boss_safe_gap_L` = 1.5 L)" | "Every tell leaves a way out at least 2.1 L wide between two damage shapes, 1.63 L between a damage shape and a solid, and 1.16 L between two solids (the same widths the lords file uses, `boss_safe_gap_L` = 2.1 L)" |
| Kit line 165 | "no two solids pinch a `boss_safe_gap_L`" | No change needed: it names the setting, and 3.5 L between props clears 2.1 L. |
| Kit line 349; `BALANCE.md` line 1079 | "`marksman.wall.gap_L` = 1.6"; "120, 12, 1.6" | As P1: 2.1. |
| Kit line 522; `LEAD-RULINGS.md` line 162 | "one gap 2 L wide"; "one clear aisle 2 L wide" | As P2: 2.1 L. |
| `BALANCE.md` line 1234 | "`boggart.lee_width_L` \| 1.5 L" | As P3: 2.1 L. |
| `BALANCE-feel.md` line 308 | "(more than `2x` `boss_safe_gap_L = 1.5 L`, nearly `3x` `EscapeGap = 1.25 L`, and wider than a Giant's `1.20 L` body)"; "ensuring no `1.5 L` safe gap is ever blocked on both sides" | "(more than `1.6x` `boss_safe_gap_L = 2.1 L` and `EscapeGap = 2.1 L`, and wider than a Giant's `1.20 L` body)"; "ensuring no `2.1 L` safe gap is ever blocked on both sides". MEASURED: 3.5 / 2.1 = 1.667. |
| `BALANCE-feel.md` line 189 | "Verified against `EscapeGap = 1.25 L` and `ClearancePad = 0.15 L`: `2 * (0.36 + 0.15) = 1.02 L < 1.25 L`" | "Verified against the 1.16 L needed between two solids and `ClearancePad = 0.15 L`: `2 * (0.36 + 0.15) = 1.02 L < 1.16 L`" |
| `ENEMIES-behaviours.md` line 38 | "`EscapeGap` is 1.25 L of genuinely open route" | For that file's checker. |
| `ENEMIES-behaviours.md` line 598 | "with a reachable 1.25 L gap between moving danger and solids" | As P4. |

## 3. Counts

By row of the table (33 rows):

- PASS: 9 (rows 1, 6, 7, 12, 18, 21, 24, 25, 30)
- SENTENCE: 5 (rows 2, 5, 14, 17, 29)
- CHANGE: 8 (rows 4, 9, 13, 16, 19, 27, 31, 33)
- NOT A WIDTH: 9 (rows 3, 8, 10, 11, 15, 22, 23, 26, 28)
- UNKNOWN: 2 (rows 20, 32)

The same kit attack sits on all three cards, so the distinct fixes are fewer:

- CHANGE: 4 fixes. Bolt Wall gaps (P1, kit), Muster Line aisle (P2, kit), Standing Stone strip (P3, LA7 only), the Lancer's 1.25 L (P4, number only).
- SENTENCE: 2 kit sentences. Fan Volley (K2) and Powder Ring (K3).

## 4. What I could not check, and why

- UNKNOWN: the slot spacing of the Bolt Wall. "12 evenly spaced slots" over 120 degrees fits both 10.909 and 10 degrees. I give both. It decides whether P1 option A is enough at 4.5 L.
- UNKNOWN: whether a boss's body is "a body that blocks". The kit says only "Walking into a resting boss gives a soft shove, no damage" (kit line 128). I did not lean on it: every hollow round a boss (rows 5, 17, 29; the "inside 1 L" of rows 1, 12, 21, 24) already fails on width alone, 2.0 L across and 1.06 L unpainted.
- UNKNOWN: the stilts (row 20) and the guard square's posts (row 32). The cards give no clear width.
- UNKNOWN: where the Standing Stone stands, so how often a 2.1 L strip is "cut by the ring wall".
- UNKNOWN: on LA6, whether "0.8 L" (line 48) and "0.9 L" (line 126) are a radius or a width, and how far apart the four fire rifts are. The Slag Fan's end rings overlap either way.
- UNKNOWN: where the Lancer's "reachable 1.25 L gap" lies (P4).
- Reach is measured in a straight line. I did not route the rider round a boss's body or a pillar. No pillar layout is given per fight.
- The share table under row 24 is my model of the card's rule (straight line, rider's body 0.36 L off the ring wall, Titan's body 1.6 L). It shows the size of the effect, not a promise.
- I did not read the other lands' cards, the lords file, or the rest of the kit file. Kit-owned proposals (P1, P2, K1 to K4) need the kit's checker to agree, since they move five other cards.
- Seen but not judged, as the brief asks: kit line 349 says "(2.8 L in 0.9 s for this 1.2 s tell)". 0.9 s at 4.0 L/s is 3.6 L. I used 3.6 L and show 2.8 L beside it (section 5 of results.txt).

Where the brief was unclear to me, and what I did:

- A card that only carries a kit attack. I gave the card's row the verdict the attack earns, and marked the fix kit-owned.
- A wedge or gap with no place named (rows 1, 6, 7, 12, 18, 21, 30). I gave PASS when the width is reached well inside the shape's own length and reach, and wrote the distance.
- A rule that names the old number but fixes no shape (row 33). I counted it as CHANGE, number only, and listed it in section 2 as well.

Attacks read and left out of the table, because no way out depends on a width (one shape, or a step sideways off one shape):

- LA6: Magma Rush and Twin Magma Rush (lines 22, 25, one lane at a time), Column Crush (23), Ember Vault (50, a row of touching rings), Quad-Barrel Lob (74), Ingot Bowl (75), Molten Crucible (77), Cinder Swoop (100), Molten Slab Drop (101), Ash-Roost Call (102), Citadel Warcry (127, no damage), Ruin Cleave (128), the Tithe-Rider's four attacks (152 to 155), the three giants (179 to 208).
- LA7: Breaker Charge, Overhead Smash, Twin Charge (47, 48, 50), Lure Bolts (76: curved lines, one at a time, no gap named), Follow Her Through (81 to 83: "within 0.5 L of its centre" is a trigger range), Cap Lob, Puffball Bowl, Great Cap (103, 104, 106), Swoop, Dust Ball, Rookery Call (131 to 133), Call to Arms, Rallying Roar, Standard Reave (159 to 161), the Runner's four attacks (187 to 190), the other two giants.
- LA8: Breaker Charge, Overhead Smash, Twin Charge (50, 51, 53), Bearing Shots (79), Coal Cast, Censer Bowl, Great Censer (106, 107, 109), Clockwise Dive, Head Drop, Rookery Call (135 to 137), `seraph.guard_range_L` = 1.2 (a range), Call to Arms, Rallying Roar, Mace Reave (164 to 166), the Chariot's four attacks and its rails (192 to 198, the rails are not marks), files of bodies "0.80 L apart" (117, 219: bodies in a file, not marks), Giant Marble Acolyte and Giant Brazen Eye-Wheel.
