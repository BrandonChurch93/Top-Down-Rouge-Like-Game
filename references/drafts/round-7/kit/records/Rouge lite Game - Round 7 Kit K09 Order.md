UNRESOLVED: (1) `pilot parts.json stat_plate (88,513,766,628)` named in M:125 for `plate.stat` was not located in the searched workspace files (UNKNOWN); a plain-spec PROPOSAL working pick is offered below for root to take or change. (2) All four pieces exist in prior references only with words or a number (M:66, 103, 125), so blank versions are UNKNOWN; plain-spec PROPOSAL working picks are offered below.

# K09: Stat plate, chips and count bubble

STATED sources: M = `game/references/kit/KIT-PARTS.md`, revision 3.2; J = `game/references/kit/kit_parts.json`; B = `r6/kit/KIT-PILOT-BRIEF.md`; D = `r6/kit/R32-DELTA.md`; F = `r6/kit/FIRST-PARTS-DIGEST.md`; N = `r6/kit/NEXT-BATCH.md`; C = `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt`. Numbers beside sources are line numbers. Nothing here is Brandon's or Project Planner's rule unless the file and line are quoted; choices of root or the drafter are marked as working picks, not approvals. This is an order pack, not a generated picture or a pass.

## Words for the painter

STATED canvas, key, fill and layout (M:168,326–330; J:167–179; N:27; C:8):
- Canvas: `1672 x 941 px`, asked fill `57%`.
- Key colour: flat magenta `#FF00FF`, chosen because magenta is far from dark iron, warm gold, and metal trim (M:329). Use "one flat, even colour with no gradient, no texture, no vignette, no floor, no cast shadow, no glow on it" (M:329). Nothing on the key, no shadow on the key, pieces not touching.
- Layout (root's working pick, 7:14 AM MT, not an approval): keep one picture on `1672 x 941 px` with the pieces at their asked sizes; where `64 px` does not fit, gaps and margins go down to `48 px` (K24 asked for `48 px`, came back with `43 to 45 px` gaps and cut cleanly, and one picture keeps all pieces in one light).
- Layout arithmetic (MEASURED):
  - Row 1 (top): `plate.stat:plate` (`1576 x 180 px`); horizontal `48 (left) + 1576 + 48 (right) = 1672 px` (`48 px` margins).
  - Row 2 (middle): `chip:unselected` (`1260 x 220 px`, left) and `bubble.count:bubble` (`230 x 230 px`, right); horizontal `60 (left) + 1260 + 62 (gap) + 230 + 60 (right) = 1672 px` (`60 to 62 px` margins and gap, all >= 48 px).
  - Row 3 (bottom): `chip:selected` (`1260 x 220 px`, left, aligned under `chip:unselected`); horizontal `60 (left) + 1260 + 352 (right) = 1672 px` (`>= 60 px` margins).
  - Vertical across all 3 rows: `77 (top) + 180 (Row 1) + 78 (gap) + 230 (Row 2 max height) + 78 (gap) + 220 (Row 3) + 78 (bottom) = 941 px` (all 4 vertical gaps and margins `77 to 78 px`, >= 64 px).

STATED piece order left to right, top to bottom (C:9; root's working pick):
1. `plate.stat:plate` (top row)
2. `chip:unselected` (middle row, left; dark iron)
3. `bubble.count:bubble` (middle row, right; round counter)
4. `chip:selected` (bottom row, left; gold-faced, same size and outline as piece 2, aligned under piece 2)
The look developer must report the order as painted; the cutter takes identity from that order, not from size (C:9).

STATED pieces, sizes and centre ways (verified directly in M:66,103,125,168,319,483–484,505,508,526 and J:167–179):

| `kit_parts.json` name | What to paint | Asked size (W x H, aspect) | Centre way and run | Checks |
|---|---|---|---|---|
| `plate.stat:plate` | Stat plate with shaped ends, blank, painted normal; holds an icon and a number by code (M:125) | 1576 x 180 px (8.76:1) | Own run (way 0): plain run 1460 px, each end cap about 57 px; 8.1% spare over widest use, accepted under 10% (G22, M:526). Cutter delivers two matching end caps and a 1460 px plain run. | 1–8, 11, 13 |
| `chip:unselected` | Small pill plate, blank, dark iron look (M:66,336) | 1260 x 220 px (5.73:1) | Own run (way 0): plain run 1040 px, each end cap about 110 px; 8.5% spare over widest use, accepted under 10% (G22, M:526). Cutter delivers two matching end caps and a 1040 px plain run. | 1–8, 11, 13 |
| `chip:selected` | Small pill plate, blank, gold-faced look; same size and outline as `chip:unselected` (M:66,319,336) | 1260 x 220 px (5.73:1) | Own run (way 0): plain run 1040 px, each end cap about 110 px; 8.5% spare over widest use, accepted under 10% (G22, M:526). Cutter delivers two matching end caps and a 1040 px plain run. | 1–8, 11, 13 |
| `bubble.count:bubble` | Small round counter plate, blank, painted normal; number by code (M:103) | 230 x 230 px (1:1) | Fixed piece (way 0), scaled whole inside its box; nothing stretches (largest use 66 px on screen). Cutter delivers the whole piece. | 1–3, 6, 7, 13 |

STATED Section 6 prompt lines and pilot rules (M:326–336,341; N:81; C:6,10–11; root brief):
- Hand in `UI17-1` clean every time (M:328). Light from the upper left (M:326). Code measures returned bounds and sets slice lines (M:341).
- Root reports that K13a take 3 was the only pilot plate whose check 11 join passed (an edit that evened the plain middle to `1,851 px`, followed by a bounded slice search; `F:14–15` and `D:94–96` record earlier K13a takes only). Root also reports key colour appearing in the outermost edge row on bright keyed rims.
- Words sent to the generator (C:6; M:332,336): never include a state word, UI control name, device name, letter, numeral, word, symbol, heraldry, scratch that looks like writing, vial, or extra object.

PROPOSAL, exact Take 1 words to send to the generator (send only the quotation, not the inventory or notes; drafter's working pick):
> "Match this metal, gold line, rivets and wear; change nothing about the style. Light from the upper left. Flat front view, like a scan; edges straight and square to the picture; no tilt, no curve, no perspective, no depth of field. On one 1672 x 941 px sheet, use one flat, even magenta background, pure #FF00FF, with no gradient, no texture, no vignette, no floor, no cast shadow, no glow, no sparkles and no dust on it. Leave at least 48 px of plain magenta at every edge and at least 60 px between pieces where space allows; nothing touches. Top row: one blank dark iron plate with shaped ends, 1576 x 180 px (8.76:1), with mirrored end caps and a 1460 px plain middle. Middle row, left to right: one blank dark iron rounded plate, 1260 x 220 px (5.73:1), with mirrored end caps and a 1040 px plain middle, beside one blank dark round plate, 230 x 230 px (1:1 true circle). Bottom row, aligned under the middle-row plate: one blank gold-faced rounded plate of the exact same 1260 x 220 px size and outline, with mirrored end caps and a 1040 px plain middle. On all three plates keep straight, parallel edges and an even plain middle from cap to cap with uniform tone and no rivet, gem, crack, dent, sheen band or mark in the middle that could be found twice. Keep every outer rim crisp to the outermost edge row with no magenta key colour mixed into the metal. All four faces are blank: no letters, numbers, words, symbols, heraldry, scratches that look like writing, or vial. Shading stays inside each piece's outline."

PROPOSAL, exact Take 2 edit (only if a plate still fails check 4 or check 11 after the first cut and bounded slice search; hand in Take 1 and fill in the row position):
> "Even only the plain middle of the [top / middle-row / bottom-row] plate from cap to cap so its tone and rim lines stay even and nothing in the middle can be found twice. Change nothing else."
No third take the same way (LR229; M:361; C:10).

UNKNOWNs and PROPOSAL working picks (C:14; drafter's working picks for root to take or change, not approvals):
- UNKNOWN 1: `pilot parts.json stat_plate (88,513,766,628)` (M:125) was not located in the searched workspace files. PROPOSAL: dark iron rectangular plate with a thin gold inner line matching `UI17-1`, shaped end caps about `57 px` wide at each end that mirror each other, and an even `1460 px` dark-iron plain middle with no rivets, icons, or writing. If a verified clean cut-out is found, use it rather than a full screen.
- UNKNOWN 2: Blank (wordless and numberless) looks for `plate.stat:plate`, `chip:unselected`, `chip:selected`, and `bubble.count:bubble` have never been drawn (M:66, 103, 125). PROPOSAL: omit all words, numbers, and icons from the prior screens; paint `chip:unselected` as dark iron with thin gold trim, `chip:selected` as gold-faced with dark iron rim matching `UI17-1`, and `bubble.count:bubble` as a 1:1 round dark-iron-rimmed counter plate with a blank face.

## Look pictures to hand in

MEASURED manifest. Only clean references are listed; no clean cut-outs were located in the searched workspace files (if a verified clean cut-out is found, use it instead of its full source sheet). All three hand-in files are hard-linked into `r6/kit/orders/K09/` (never copied) and exist on disk (MEASURED).

| Look | Workspace path under `game/references/` | What it controls | Size and SHA-256 |
|---|---|---|---|
| `UI17-1` clean (M:328) | `game/references/drafts/round-4/clean/Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png` | Kit style: dark iron, gold line, rivets, wear, upper-left light. | 1671 x 941 px; 2283317 B; `d3bcec1eb0ec4af48c7573f1dbca2bb40e9123b4689ef3d8a43cb9b1856d84af` |
| `UI78-1_m1` clean (`shown: true, pass`, M:66) | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI78-1_m1 - Clean - 1672x941.webp` | Pill shape and iron vs gold contrast for `chip:unselected` and `chip:selected` (filter row; strip all words). | 1672 x 941 px; 347688 B; `1416d6d78d34c212dbe0b07be7136d5eb6be22510ae446cd5f3d3acc76d55a47` |
| `UI58-3_m1 take 2` clean (`shown: true`, M:103) | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI58-3_m1 take 2 - Clean - 852x1846.webp` | Round shape and rim weight for `bubble.count:bubble` (tool counters; strip the number). | 852 x 1846 px; 379672 B; `ebb12c616771f982b339b38e231bf3ecd819bf7f5144110257a9ead1d7e9f661` |

Corroboration only (not hard-linked, not an additional hand-in): `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI79-1_m1 - Clean - 1671x941.webp` (`shown: true, pass`, M:66; 450054 B; SHA-256 `6a4faac0b0e8532c40af9b56951e44ba006300ec71f6f5aa8d6829e7ddda1b82`).

## Never, takes and send back

NEVER (B:20; M:326,332,334–336; C:6): a state word or control/device name in the generator prompt; a letter, number, symbol, heraldry or scratch that looks like writing; an icon; a pressed, disabled, locked or focused look; a drop shadow, glow, light rays, sparkles, dust or floor on the key colour; tilt, curve, perspective or depth of field; key-colour bleed on a bright rim; a vial in any picture (G21).

TAKES (B:22; M:321,347–362; C:10): One picture at a time. A call that fails or returns no picture is run again and is not a take. Judge each take only by the cutter checks, never by taste: checks 1–8, 11 and 13 for `plate.stat:plate`, `chip:unselected` and `chip:selected`; checks 1–3, 6, 7 and 13 for `bubble.count:bubble`. Two tries the same way at most (LR229). For plates with a run, make take 2 one edit of take 1 that evens the plain middle of the named plate and changes nothing else in words. Keep every take.

SEND BACK (B:26–30; C:12): per picture and per take, as files in one tar per picture. Send the raw picture exactly as the generator returned it, named `Rouge lite Game - Round 7 Kit K09 Take 1 Raw - <W>x<H>.png` with true returned width, height and take number. Send `K09_t1.txt` for take 1 containing: full words sent, what was handed in, generator and settings, call and return times in Mountain Time (`TZ=America/Boise date`), failed calls, size asked and returned, the key's RGB as measured, the piece count, the piece order as painted (left to right, top to bottom), each piece's measured size, what you saw at 1:1, and one line on what in the words did not work and what you changed. Root files the pictures in the repo; you do not push.

## Review taken (against r6/kit/orders/K09/REVIEW-by-painter_cd.md)

- Taken: fenced off exact Take 1 and Take 2 generator quotations with zero state/control/device words (row 9–10); widened "a red vial" to "a vial" and removed the added dark-border-line requirement in favour of a crisp edge with no key bleed (row 9); attributed the K13a take 3 pass explicitly to root rather than `F:14–15` (row 10); moved unlinked `UI79-1_m1` out of the hand-in table to a corroboration line, narrowed the missing `stat_plate` wording to "not located in the searched workspace files", and added the clean cut-out fallback note (row 11).
- Already met in Job 1: single `1672 x 941 px` canvas at asked sizes with >= 48 px margins/gaps and piece order stated (row 7); key-colour distinction reason (row 8); full look-dev return fields including call/return times, measured key RGB, piece count, order, individual sizes, and 1:1 reading (row 12).
- Not taken and why: kept Job 1's layout arithmetic (`48+1576+48=1672` Row 1; `60+1260+62+230+60=1672` Row 2; `60+1260+352=1672` Row 3; vertical `77+180+78+230+78+220+78=941`) over the review's 822 px / 48 px floor layout because both share the forced `48 px` smallest margin on Row 1 (`1672 - 1576 = 96 = 2 x 48`), while Job 1's layout uses the remaining slack for larger gaps everywhere else (`60–62 px` horizontal on Row 2, `77–78 px` vertical vs `48 px` floor). In the Take 2 quotation, replaced the review's `"the failing plain middle"` with `"the plain middle of the [top / middle-row / bottom-row] plate"` to avoid the test-verdict word `"failing"` and identify which of the three plates to edit.
