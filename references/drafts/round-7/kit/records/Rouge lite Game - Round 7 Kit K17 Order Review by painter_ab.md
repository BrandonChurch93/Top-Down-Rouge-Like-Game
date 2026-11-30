# Review of K17/ORDER.md by painter_ab

Reviewed at 07:26 MT, Nov 30, 2026, against `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt` (C). The order I read is `r6/kit/orders/K17/ORDER.md` (10,516 B, link count 1). I did not edit it. Line numbers below are its own. Sources: M = `game/references/kit/KIT-PARTS.md` rev 3.2; J = `game/references/kit/kit_parts.json`.

Labels: MEASURED means checked by me now. STATED means taken from a file or from root. UNKNOWN means neither.

## Result by checklist item

| Item | Result | Basis |
|---|---|---|
| 1 Pieces | Pass, with one gap (fault 3) | MEASURED: the five ids and sizes match J's K17 entry (J:225–238) and each part's J record. The sizes are 630x210, 230x290, 600x180, 1200x340 and 720x190. The plain runs are 420, 366 and 644 px, and the row edges are 1080 and 220 px. The repeats are 3.4 and 1.6. The diamond is 23:29. The ways are 3, 0, 3, 4 and own run. The fill is 851,800 / 1,572,864 = 54.2%, against the listed 54%. |
| 2 Words sent | Fail (fault 1); advisory (fault 2) | MEASURED: lines 25–33 hold no state word and no control or device name. Faces are blank. The quotation names the vial on line 33. |
| 3 Pass-ins | Pass, with an advisory (fault 5) | MEASURED: all five paths exist and their SHA-256 match lines 43–47. The three "Yes" files are hard-linked in K17/ (UI17-1 has link count 17; m3 and m4 have 3 each). They are clean references. No cut-out exists for these pieces (J: row look "only with words"; M:76–78). Viewed by me at half size, m3 and m4 are whole HUD scenes, with words, numbers, a rider and an enemy. No vial is visible in UI17-1, m3 or m4. |
| 4 Key and layout | Pass | MEASURED: the origins on line 19 are right. Each row fits in 1536 px, with right margins of 288, 120 and 580 px. Every gap is 48 px or more, the bottom margin is 60 px, and nothing touches. The key and its reason are on line 9 (M:329). |
| 5 Piece order | Pass | Line 11 and line 19 state the order and ask for the order as painted. |
| 6 Run pieces | Pass, with a wording gap (fault 4) | Take 1 asks for even plain spans (line 33). Take 2 is one edit of take 1 (line 35). There is no third take (line 35). |
| 7 Fixed piece | Pass | Line 17 and line 31 give 23:29. |
| 8 Report asked | Pass | Line 62 covers every field in C:8. |
| 9 Picks marked | Pass | Line 1 and lines 51–54 are marked as working picks. No Brandon or Project Planner rule is claimed. |
| 10 Unknowns | Pass, with one now stale (fault 6) | Lines 51–54 list UNKNOWNs, each with a proposal. |

## Faults, with words to put instead

1. Line 33, the words sent. "No letters, numerals, words, added symbols, heraldry, vial or extra objects." names the vial in the generator's words. Root's check and Project Planner's line ("Do not use the vial in any new picture", STATED by root at 07:23 MT) call for leaving the vial out of every picture; naming it in the words sent risks putting one back.
   Put instead: "No letters, numerals, words, added symbols, heraldry or extra objects."
   Line 58 (NEVER) is a rule for the painter, not words sent, and can keep the vial.

2. Line 25, the words sent. "Match the metal, gold line, rivets and wear of the clean style reference" does not tell the generator which of three handed-in pictures is the style. It also drops M:328's "change nothing about the style" (M:328 says to hand in UI17-1 every time with those words).
   Put instead: "Match this metal, gold line, rivets and wear of the first picture; change nothing about the style. Use the second and third pictures only for the shape of the bar frames at their top centre."

3. Line 13 and line 27, the row border. The corner size is not given. J gives `corner_px` 60 for `plate.row:row` (MEASURED), and its plain run reads "corners about 60 px; plain top and bottom edges 1080 px long, plain side edges 220 px long".
   Line 13, put instead: "Hollow; matching corners about 60 px, plain 1080 px top/bottom edges and 220 px sides."
   Line 27, put instead: "All four corners are the same, about 60 px each. Keep both 1080 px horizontal spans and both 220 px upright spans straight and even along their whole length between corners." This also uses M:333's own words, "all four corners are the same".

4. Line 29 and line 31, the two way 3 pieces. M:337 gives the way 2 and way 3 wording ("two end caps with a short plain middle, N px long, between them; along the middle every line runs straight from cap to cap and nothing changes"). The order gives only the length, and line 33 makes a general "end to end" ask. The cap sizes are also not in the words: about 117 px for the track and about 105 px for the band (M:76,78; J).
   Line 29, put instead: "...a 600 x 180 px narrow gold-lined channel with an empty dark well and two small diamond end caps, about 117 px each, that are mirror images, with a short plain middle, 366 px long, between them; along the middle every line runs straight from cap to cap and nothing changes."
   Line 31, put instead: "...a 630 x 210 px broad iron surround with two riveted end caps, about 105 px each, that are mirror images, an empty dark well, and a short plain middle, 420 px long, between them; along the middle every line runs straight from cap to cap and nothing changes;"

5. Lines 39 and 44–45, the pass-ins (advisory; no cut-out exists, so C:3 allows whole pictures). UI57-1_m3 and m4 are full battle screens with HUD words and numbers, a rider, an enemy and an arena (MEASURED by viewing at half size). Line 39 tells the painter not to carry these over, but the generator gets only the words of lines 25–33. With fault 2's words in place, the call names only the bar frames.
   Add to line 39: "If take 1 carries over words, numbers, figures or the scene from the second or third picture, record it under check 2 and ask root before take 2."

6. Line 53, K28 grain (stale since 07:23 MT). STATED by root: K28 take 2 passes every frozen line for the whole field (MEASURED by knight_builder_a), so it may be named as the gold grain source.
   Put instead: "Way 3 look and joins (M:411,435,449–450,531; D:127–129). `fill.goldleaf` grain for the escape track: K28 take 2, which passes every frozen line for the whole field (STATED by root, 07:23 MT; MEASURED by knight_builder_a). Working pick: measure the raw runs and assemble at smallest and widest phone uses with their specified grain, then compare to the caps at 1:1; do not certify a cut as a laid pass. K04 passed its pilot cutter (F:12), not these joins."

## Not faults, noted

- Line 1 asks for one sheet. The canvas, key and fill match J (MEASURED).
- Line 14 keeps "Run asked 634 px" and "plain run 644 px" distinct, as M:153 and J do (MEASURED: J `run_asked_at_6_px_per_pt` 634, `run_ordered_px` 644).
- Line 54: the open question on the way 4 repeat matches the one in K02. For K02, root's working pick of 07:23 MT is that the painting does not wait, because the words are the same either way, and the lay waits on Packet F. Root may want the same line here.
