# strip_checker_3 report: pack 3, AT8 to AT12

Written Nov 29, 2026, about 4:43 PM MT. Folder: `planning-workspace/round6/strip_checker_3/`.

## Result

- 22 strips, 175 moments checked. 8 pass: AT9-3, AT10-1, AT10-3, AT10-4, AT11-1, AT11-4, AT12-4, AT12-5.
- Class 1, 8 strips, 14 moments drawn again, 0 moments added: AT8-1 m5, m8; AT8-4 m8; AT9-1 m3; AT10-2 m4; AT10-5 m3, m4; AT11-2 m4, m6, m8; AT12-1 m5, m6, m8; AT12-3 m2.
- Class 2, 13 strips, 14 by-code entries. Overlay (3): AT8-2 m3, AT9-1, AT12-3. Plate (11): AT8-2 (entry marks), AT8-3, AT8-4, AT9-2, AT9-4, AT10-2, AT10-5, AT11-2, AT11-3, AT12-1, AT12-2.
- Class 3, no entry (below).
- No strip's whole design is wrong against its card. Two layouts are worth the lead's eye: AT11-3 puts the first ring at the left edge, so the 3 L landing cannot be shown in the frame; AT8-4 stretches three 2.25 L lanes to a zigzag that fills the frame.

## What each class 1 fault is (all seen in the moment's clean original)

- AT8-1 m5: strike S2 repeats the wind-up (cleaver behind the head) with the cone lit. m8: recovery step has the cleaver raised behind the head again. PROPOSAL that both mislead; the case against: `past the far shoulder` could be read as a high finish, but m6 then drops the cleaver low in front, so the order m4, m5, m6 goes low, high, low.
- AT8-4 m8: take 1 (on the page) has the hound level and left of the upright third lane; take 2 turned the lane. STATED in the README, line 975.
- AT9-1 m3: the ram is on the back in the held tell pose; under the arm in m1, m2, m4.
- AT10-2 m4: the stomp's foot is still in the air at the strike (README line 1016 says the same of take 2).
- AT10-5 m3, m4: the maul goes back up after m2 levelled it. Case against m4: it is level, across the shoulders, and the body is low; I list it because the held pose should match m2 and m5.
- AT11-2 m4, m6, m8: `release kick` drawn as a leg kick.
- AT12-1 m5, m6, m8: kegs on the frame do not count down; m8 has two after m7's empty frame.
- AT12-3 m2: the first dropped keg lies on its side, lit, on a red disc; upright and unlit from m3.

## How marks were measured (MEASURED)

- Mark: danger-colour mask in Python on the clean moment at 1100 px wide (R over 150, R minus G over 60, B over G), opened once; boxes and the mark's rows at the middle column. Scripts were in tmp/sc3 (mark.py, mm.py); not kept.
- Body: the body's widest side-to-side extent without its weapon, read off the numbered clean sheet and scaled to 1100 px (plus or minus about 10%). Plan length 1.85 L for a giant and for a boss (STATED: `BALANCE-feel.md`, body table). So px per L is plus or minus 10%, and I list a mark only where it is out by well over a third, except AT9-4 (outer radius 36% short, borderline; its fill order is the surer fault).
- The floor is drawn at a slant: rings are about 0.57 as tall as wide (AT8-2 m2 outer ring 596 by 346 px, 0.58; AT10-1 m1 ring 504 by 279 px, 0.55; both at 1100 px wide). Lane widths are given both as drawn and divided by 0.57. Every lane listed fails either way.
- Test B: each moment's ground against m1, high-pass correlation on a 4 by 6 grid, median of the best 8 blocks. Every moment scores 0.94 or more except AT8-2 m7 (0.92); AT10-2 m4 to m7 are the next lowest (0.94 to 0.95). The script and its table were temp files and are not kept, so these scores cannot be read again from this folder.

## Class 3 (no entry)

- AT8-2 m7: ground detail shifts a little (0.92).
- AT9-1 m7, m8: the Rammer stands about one body length left of where m6 stopped, then right again.
- AT10-2 m4 to m7: ground detail shifts after the retake (0.94 to 0.95).
- AT10-4 m3: the stake wall is drawn whole again; m4: a fresh burst of splinters at the wall although the club is nowhere near it. The Ogre's four poses are the card's. PROPOSAL to leave it; the case against: a painter could copy the second burst, and an edit of m4 that removes it is one picture.
- AT10-5 m6 to m10: the second lane's slope and place move a few pixels between moments.

## Gaps (gaps.jsonl)

79, 81, 86: picture stands (the lead's convention on left-out wind-up and recovery poses and on repeated strikes). 80, 82: plan has it, made explicit by ruling 1. 83: for the lead (B2 names way A and describes way B). 84: sent back; the note is wrong as measured, the Ogre is not drawn smaller and the band is not to scale.

## Rulings (rulings.md, all PROPOSAL)

1. A card's words decide the FX6 way where it names none or contradicts its code. 2. The Powder-Badger's frame counts down within an attack and is full at the next tell. 3. B2's `1.8 L in front` is from the front edge. No plan.patch: I changed no plan file; if the lead takes ruling 1, the codes in cards B2 and M3 and the mark column of AT10-1 and AT11-3 change.

## For the lead

- AT10-1 and AT11-3 are drawn way A (ticks) while their cards say the ring fills. I passed them on test C because the card names FX6-6; under ruling 1 both get an Overlay.
- AT8-2 m5 to m7 draw six Boar Raiders that the round's own note says are code, not drawn. They stand on the band's rim, not at the ring wall. The plate entry covers it; I did not ask for a redraw.
- AT11-1 and AT11-2: after the bolts leave, the bow still shows five bolts. The card does not say whether the bow is drawn empty. UNKNOWN, no entry.
- Bolt lines of AT11-1 run to the picture edge (the card: to the ring wall) and are thin; left to the round's standing rule, no entry.
- Captions with no time of their own in the card: every moment of AT10-3 (Wrong Foot gives 1.8 s open, no time per pose), AT10-4 (Wall Stun 1.8 s in all), AT11-4 (1.0 s spin, 1.5 s jam), AT12-4 (0.6 s still, 1.5 s open), AT12-5 (1.5 s stun); and the single tell poses of every strip, where the card gives one time for the whole tell.

## Pages opened

None. No rule or number here rests on a competitor's practice; where a ruling would need it, it says UNKNOWN.

## UNKNOWN

- AT10-1: the ring is 4 L across at 126 px per L; by the Ogre's own drawn width (about 205 px for 1.85 L) the scale is 111 px per L and the ring is 13% large. Inside my 10% reading error plus a little; passed.
- Whether lanes on the slanted floor are meant to be squashed by 0.57 as the rings are; the by-code overlay for AT9-1 assumes they are.
- Which body extent the plan means by a biped's `length`; I used the widest side-to-side extent without the weapon.
- I did not compare the regular Boar Raiders of AT8-2 m5 to m7 with their own body sheet.
