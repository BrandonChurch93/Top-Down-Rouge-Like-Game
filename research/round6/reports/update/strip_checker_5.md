# strip_checker_5: strict check of pack 5 (AT20 to AT25)

Second hand-back, Nov 29, about 4:42 PM MT. Method: `PACKAGES.md`, `## Strip checkers`, the lead's convention for test D (mail of about 4:20 PM MT) and the lead's convention for class 2 and for a body in the wrong place (mail after the first hand-back).

## Result

- Strips checked: 30 of 30 (128 moments). Every strip is in `checked.md`.
- Pass: 14 (AT21-2, AT21-5, AT22-1, AT22-2, AT22-6, AT23-1 to AT23-4, AT24-1 to AT24-3, AT25-4, AT25-6).
- Class 1 (body misleads): 9 strips. Moments drawn again: 12. Moments added: 0.
- Class 2 (mark differs, body right): 13 strips, 13 entries `by code`, 0 pictures: 4 Overlay, 9 Plate.
- Class 3 (drift): 3 strips, no entry.
- No strip is wrong in its whole design.
- `entries.jsonl`: 22 lines (9 `draw again`, 13 `by code`). `gaps.jsonl`: 3. `rulings.md`: 2. `plan.patch`: 1 hunk in 1 file.

## What changed since the first hand-back

- Each `line under the strip` is now an Overlay or a Plate; the line stays as an added caption.
- AT20-3: my first figure for the spawn circles of m1, m2 and m4 (1.16 L) was a wrong reading. Measured again on a 50 px grid they are 0.77 L against 0.70 L and pass. Only m3 (0.36 L) is at fault.
- AT22-3 m3 moves from class 2 to class 1 (plus a Plate). AT25-3 m1 moves from class 2 to class 1. AT22-4 m3 stays class 2. AT23-5 m5 and AT23-6 m5 stay class 1.
- Because of the AT20-3 error, every class 2 size was measured again in this pass. The sizes behind the pass verdicts were not, except AT25-6.

## How it was measured

MEASURED means this, for every line that carries the word:

1. Clean originals (1100 by 619 px per moment) pulled with `tools/getclean.py`, looked at with the card from `tools/card.py` beside them. Where a moment has two takes, the joined strip told which take is on the page.
2. Positions read as pixel coordinates off a 100 px or 50 px grid laid over the moment; red marks also by a colour threshold in the first pass.
3. Lengths in L: the mark's px divided by the body's px, times the body's class length (Fodder 0.55, Light 0.70, Heavy 1.05, elite 1.35 L). Two-legged: standing height; four-legged: nose to rump. This is an ASSUMPTION of mine: the pictures carry no scale bar. Its error is about a fifth, so only marks off by clearly more than a third were listed (the third is STATED in `PACKAGES.md`, `## Strip checkers`, test C).
4. Overlay or Plate: an Overlay only where the card's mark, at the body's drawn px per L, lies whole inside the 1100 by 619 frame and holds the painted mark inside it. Otherwise a Plate.
5. Plates: 96.4 px per L (STATED: `game-plan/BALANCE-feel.md`, device table, upright phone), the body's cut-out at its class length, on the floor of the strip's land.

## Class 1: drawn again (12 moments, 9 entries)

| Strip | Moments | Fault | Right state |
|---|---|---|---|
| AT20-2 | m6, m8, m9 | m6 holds the falchion across the chest with no arc; m8 and m9 trail the blade behind the rear leg, away from the cone: reads as a backhand wind-up | blade low in front, inside the cone's angle, as m7 and m10 |
| AT20-3 | m11 | chain fist raised as in the wind-up, circles back under the hounds: reads as a second call | arm down, whistle off the lips, hounds leaving, no circles |
| AT20-4 | m7 | collars swung behind the body as in the wind-up key | collars spent on the ground in front, arm low |
| AT22-3 | m3 | the scorpion stands 100 px from its start of m1 and 570 px (1.7 L) from its stop of m2, on a floor that holds | scorpion at the stop of m2; no bracket painted (Plate) |
| AT22-5 | m3 | a fresh javelin in the hand, cocked back as in m1, while the shards fan out (card: `no new body aim`) | body of m2, hands empty; no line painted (Plate) |
| AT23-5 | m5 | the lantern stands at its place of m1, before the step | lantern at the place of m3 and m4 |
| AT23-6 | m5 | the Changeling stands at its place of m1, before the step | body at the place of m4 |
| AT25-1 | m2, m3 | m2's faded lane runs another way than m1's and the wolf brakes off it; m3's root arcs sit under the hind feet | wolf on m1's lane; roots on the lane behind him |
| AT25-3 | m1 | wands spread along the line of fire, one stone behind her and one ahead; the lower line starts on bare ground 160 px from a stone | wands spread across her facing, each line from its own stone |

## Class 2: by code (13 entries, 0 pictures)

| Strip | Moments | Way | Drawn (MEASURED) | Card |
|---|---|---|---|---|
| AT20-1 | m3 to m11 | Plate | ring 1.6 L in radius, at his feet from m4; pennants on bare ground | 3.00 L, would be 1020 px wide and leave the frame |
| AT20-2 | m2, m3 | Overlay | crescent at the rim in m2, at 60% of the radius in m3 | sweeps across the cone, 80% at W4; cone 2.50 L fits (ends at x 766) |
| AT20-3 | m3 | Overlay | circles 55 px, 0.36 L | 0.70 L across, 106 px |
| AT20-4 | m1 to m6 | Plate | lane about 6.0 L | 3.20 L, shorter than the painted one |
| AT21-1 | m3 | Overlay | root circle 0.47 L | 0.90 L, 270 px, ends at x 1027 |
| AT21-3 | m3 | Plate | patch 0.26 L | 1.00 L, 743 px at the leech's scale, leaves the frame |
| AT21-4 | m3 | Overlay | patch 0.49 L | 1.00 L, 300 px, ends at x 1050 |
| AT22-3 | m3 | Plate | bracket 70 px along the bearing | 0.45 L; at the true stop its far face is past x 1100 |
| AT22-4 | m3 | Plate | lines cut by the edge at 0.7 L | 2.30 L, 950 px from the muzzle |
| AT22-5 | m3 | Plate | lines 1.3 L, 120 px short of the stop | 2.30 L from the stop, 667 px with 313 px left |
| AT23-5 | m3, m4 | Plate | Bolt line bends, 38 px off the straight | straight; a 0.22 L line cannot cover the curve |
| AT25-2 | m1, m2 | Plate | ring 1.8 L in radius | 3.20 L, wider than the frame |
| AT25-5 | m2, m3 | Plate | pool 1.3 to 1.6 L | 1.00 L, smaller than the painted one |

AT20-3 is an Overlay as the lead said, for m3 only. Each Overlay entry says it becomes a Plate if the painted mark still shows through.

## A body in the wrong place: how the four were levelled

The lead's rule: code lays marks, not bodies; if the mark laid against the body as drawn makes the moment right it is class 2, and if the body must move it is class 1. To tell when a body `must move` I used one test (PROPOSAL): the body stands nearer to the place it left than to the place where the card puts it, read as pixel positions on a floor that holds.

- AT22-3 m3: class 1. Scorpion 100 px from its start, 570 px from its stop. The bracket is right against the body as drawn, but the card anchors it `at the actual stopped feet` and m3 shows the feet somewhere else. Case against: an Overlay on m3 as drawn fits the frame and costs no picture; if a stop drawn in two places counts as drift, this is class 2.
- AT22-4 m3: class 2, Plate. The lines leave the muzzle of the body as drawn; only their length is wrong. The wolf stands about 125 px (0.3 L) behind its stop and about 500 px from its start, so the body holds; listed as class 3.
- AT23-5 m5 and AT23-6 m5: class 1. No mark is in the moment, so code has nothing to lay, and each body stands exactly at its place of m1. Case against: a place is not a pose; the cost is two pictures.
- AT25-3 m1 (not asked, same rule): class 1. Lines laid from the stones as drawn would cross her body, so the wand arms must change. Case against: the lower line already starts about where the card's near origin lies; a Plate would show the truth for no picture.

## Class 3: drift, no entry

- AT20-3, m5, m7, m10: the three summoned hounds turn about and change places.
- AT22-4, m3: the wolf stands about 0.3 L behind its stop of m2.
- AT25-2, m3: rocks at the lower left and the ruin at the top right differ from m1 and m2.

## Other judgment calls, with the case against

- AT23-5 m1, gold streaks beside the lantern: caption only, no entry (harmless colour, no card mark involved). Case against: they read as a shot; removing them is an edit of one picture.
- AT20-2, the crescent: the card says it `sweeps outward from right falchion side to far left edge`. I read that as a sweep across the cone. Case against: `outward` can mean from the tip to the rim. The painted crescent goes out and then back, which fits neither reading. Its shares at W2 and W3 (40%, 60%) are a PROPOSAL; the card gives only 80% at W4.
- AT25-1 counted as `strikes repeat`. Case against: each lunge is aimed anew and one lane cannot show that.
- AT22-6 passes at 33% short, on the line; with my scale error it may be over.

## Captions: moments whose card gives no time

- No card of the pack is without times: each gives one time for the tell, the strike and the recovery.
- No card but Fae Glamour gives a time for a single key (W1 to W4, S1 to S4, R1 to R3). So on the four full strips AT20-1 to AT20-4 (44 moments) a caption can take its phase's time from the card, but a key's own time is not in the card.
- AT23-4 to AT23-6, m4 and m5: Fae Glamour's Strike gives no time; the times are on the parent's card. The same holds for m1 and m2 of the by-difference strips AT21-1 to AT24-3 (the parent attack).
- UNKNOWN: I did not hold the captions now on the pages against the cards.

## Gaps of these sheets (unchanged)

89: plan changed (Lingering Bile's liquid reads olive-green; ruling 1). 90 and 91: picture stands (rulings 2 and 1). No text key, setting or catalogue row changed, so no check script was run.

## For the lead

- AT90-1 was drawn with AT20-2 m8 passed in (STATED: Round 5 README, AT90). m8 is faulty here.
- AT25-4: the thralls stand about 0.88 L beside the witch against 0.55 L for Fodder. No test fails; the build should not copy the size.
- AT24-3: the Ram lane measures 3.8 to 4.6 L against 3.00 L depending on the height taken for the bent body. Not settled; it passes. UNKNOWN.

## UNKNOWN

- The true scale of every picture. Ring size on AT23-2 and AT23-3 (bodies fallen). File spacing on AT24-1 (about 1.07 L against 0.80 L, too rough to call).
- Mark lengths of the parents on AT21 to AT24 were not held against the parent cards.
- Which floor picture each plate takes: I name the land; the file is the plate maker's to pick.

## Pages opened

None on the web. Files: `BRIEF6.md`, `PACKAGES.md`, `strip_packs.json`, the cards in `game-plan/ENEMIES-elites.md` and `ENEMIES-behaviours.md`, `BALANCE-feel.md` (device table), the Round 5 README, `dk_decisions/reports/strips_auditor_a.md`.
