# strip_checker_6: pack 6, AT26 to AT31 (29 strips, 93 moments)

Checked Nov 29, 2026, about 4:20 to 5:00 PM MT, by the method under `## Strip checkers` in `PACKAGES.md`, with the lead's 4:20 PM convention for test D.

## Counts

- Strips checked: 29. Pass: 10 (AT26-5, AT27-4, AT28-1, AT28-2, AT28-4, AT28-6, AT29-4, AT30-1, AT30-3, AT31-3).
- Class 1: 3 strips, 3 moments. Moments drawn again: 2 (AT27-2 m3, AT29-2 m3). Moments edited: 1 (AT30-2 m4). Moments added: 0.
- Class 2: 16 strips, all by code (12 overlays, 2 mark plates beside the strip, 2 lines under the strip). No picture calls.
- Class 3: 4 strips (below). No entries.
- Entries: 19 (2 draw again, 1 edit, 16 by code); pictures in all: 3. Rulings: 1. Gaps: 1 (plan changed).

## Class 1 (body misleads)

- AT27-2 m3, Frost-Wake Drag. MEASURED by eye on the clean m3: axe overhead in both hands, above the crown. Card Recovery R1: `axe weight pulls right shoulder low`. It reads as the next wind-up (test D).
- AT29-2 m3, Judgment Halberd-Cross. MEASURED by eye on the clean m3: halberd raised above the helm in one hand, prongs out of the floor. Card Recovery: `shield dropped low at left hip, halberd prongs wedged in stone`. Reads as a new wind-up and hides the earned opening (test D).
- AT30-2 m4, Thorn Stakes. MEASURED on clean m2, m3, m4: m2 and m3 show two hooked stakes; m4 has none. Card: stakes are solid, life 4.0 s. A missing solid obstacle misleads (tests A and E). One named part is wrong, so the entry is an `edit` (shared rule `Edit before redraw`), pictures 1. Case against: the lead's class 1 form says `draw again`; if he prefers that form, the count is the same.

## Class 2 (mark against the card)

A pattern for the lead: every charge lane and strip in the pack is drawn far narrower than its card. MEASURED by code (crimson mask in HSV, largest component, minimum-area rectangle) on the clean m1 of each:

| Strip | Drawn px | Ratio drawn | Ratio card |
|---|---|---|---|
| AT26-3 | 660 by 88 | 7.50 | 4.22 |
| AT26-4 | 652 by 37 | 17.6 | 3.06 |
| AT27-5 | 897 by 103 | 8.69 | 3.68 |
| AT28-3 | 921 by 52 | 17.7 | 7.00 |
| AT29-1 | 690 by 93 | 7.43 | 2.96 |
| AT31-2 | 284 by 34 | 8.35 | 2.88 |

The widths are out by 44 to 83 percent against the card's length. Ratios are used because the README (line 383) says marks are drawn unforeshortened at their card sizes in L, so length and width share one scale. The other class 2 faults: AT26-1 spawn spots about 2.1 L from the raft against 1.05 L; AT26-2 two Landing rings drawn apart though the card's 1.20 L spacing and 1.35 L radius make them overlap; AT26-6 split arms 0.41 of the Stage 1 line against 0.73; AT27-1 splinter lines 1.23 of the ring radius against 0.77; AT27-3 fan at about 10.5 degree steps (bearings -23, -11, -1, 9, 19, by angle histogram) against 30; AT27-6 fire arcs above the cone rims; AT28-5 m3 chevron pointing back at the Huntsman (known fault, README AT28-5_m3 take 2); AT28-7 bolt bearings about 5 to 19 degrees against 18 and 30; AT29-3 open wedge about 48 degrees (edges +23 and -25) against 120; AT31-1 quill lines short of the wall.

AT26-1 takes a line under the strip (moving the spots would move painted bodies). AT27-3 and AT31-1 take a mark plate by code beside the strip at 60 px per L, by the lead's answer of Nov 29: the strip keeps its close view, and the plate holds the whole mark at the card's numbers with the body at plan length. (At the strip's own scale, about 125 px per L, a 5.20 L ray at 60 degrees leaves the frame.)

## Class 3 (drift, no entry)

- AT27-1 m3: Jarl and the buried axe sit about 25 px left of m2.
- AT27-3 m3: the right ice ledge differs from m1 and m2.
- AT28-1 m3: the banner at top right is gone and a wall appears at lower right.
- AT29-4 m3: the water channel and tree move to the top corners.

## For the lead

- AT27-3 and AT31-1: the mark is larger than the frame; settled by the lead with mark plates beside the strips.
- AT26-2: the lead confirmed the card means overlapping rings (0.40 L and 1.60 L ahead, 1.35 L radius, staggered in time, sideways escape); the overlay follows the card.
- The narrow lanes look like a habit of the picture generator rather than one strip's fault; other packs will likely show it too.

## Strikes repeat

AT26-2 (two ring beats, same wrist snap) and AT28-1 (three orbs, same wrist flick): one strike moment is enough. No card in the pack has a damage beat with its own body pose that the strip lacks, so no moments are added.

## Gap

Gap 92 (AT29-3 named a card that does not exist): plan changed. The AT29-3 row of `references/SHEETS-PLAN.md` (line 1688) now names Resonant Chime-Staff and its heading; `plan.patch` holds that one line; ruling LR221.

## Pages opened, research, UNKNOWN

No web page was opened: this was a check against the plan's own numbers, and no rule or number was set. Thresholds are the package's (a third). Body-scale readings in L (AT26-1, AT27-1, AT26-6) use another mark in the same picture as the ruler, not the body, because the body's drawn length in px is UNKNOWN without a cut-out mask. The AT27-6 fire fault and the class 1 poses were read by eye on the clean moments, not measured by code.
