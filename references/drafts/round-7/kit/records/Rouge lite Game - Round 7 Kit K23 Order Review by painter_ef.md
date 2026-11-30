# Review of K23/ORDER.md by painter_ef

Read at: 2026-11-30 08:09 MST (`TZ=America/Boise date`). No order or guide edited.
Checked against: `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt` (items 1-10), `r6/kit/guides/GUIDE-AUDIT.md` (Parts 1-3, lines 260-271, 457, 476, 526-531), `game/references/kit/KIT-PARTS.md` rev 3.2 (sections 1, 5, 6, 8), and `game/references/kit/kit_parts.json`. Note (`MEASURED`): `r6/kit/briefs/LESSONS-TAKE1.md` was not present on disk at 2026-11-30 08:09 MST (reported to `/root`).

## Checklist verification summary

- Item 1 (Pieces): PASS (`MEASURED` against `J:310-320, 3333-3386` and `M:132, 178, 467-468`: `card.frame.cosmetic:frame_5` and `frame_6`, both `720 x 720 px`, canvas `1672 x 941 px`, fill `66%`, magenta `#FF00FF`, way 4, corners ~64 px, plain edges 592 px).
- Item 2 (Words sent): PASS on forbidden terms (`MEASURED`: no state words, no control/device names, no text/numerals/symbols, no vial, no extra subjects). Two wording faults on line 22 are noted below (margin/gap alignment with the guide, and `"gold line"` on non-gold leather/bone pieces).
- Item 3 (Pass-ins): PASS on existing files (`MEASURED`: `UI17-1` clean and `CO7` clean exist, are hard-linked in `r6/kit/orders/K23/` with matching inodes and SHA-256s, contain no vial on visual inspection, and no standalone clean cut-out of CO7 exists under `game/references/`). Line 32 and the table need updating when taking the Job 9 layout guide (see faults below).
- Item 4 (Key and layout): PASS on arithmetic (`MEASURED`: original `92 + 720 + 48 + 720 + 92 = 1672`, `110 + 720 + 111 = 941`; guide `77 + 720 + 78 + 720 + 77 = 1672`, `110 + 720 + 111 = 941`).
- Item 5 (Piece order): PASS (`MEASURED`: left to right stated in lines 11-16; look developer told to report actual painted order).
- Item 6 (Run pieces): PASS (`MEASURED`: Take 1 asks for 592 px even plain edges with nothing findable twice; Take 2 on line 28 is one single-span edit on one border; no third take the same way).
- Item 7 (Fixed pieces): PASS (`MEASURED`: neither piece is fixed; line 16 states both are hollow way 4 borders).
- Item 8 (Look-dev report): PASS (`MEASURED`: line 50 asks for all 9 checklist fields).
- Item 9 (Attribution and working picks): PASS (`MEASURED`: cited `M`, `J`, `N`, `F`, `B`, `C`, `O` line numbers verified; choices marked as working picks).
- Item 10 (Unknowns): PASS (`MEASURED`: lines 41-44 list 4 UNKNOWNs with proposals).

## GUIDE-AUDIT.md Parts 1 to 3 decisions

- Part 1 (`GUIDE-AUDIT.md:260-271`, gate margin table): Agree (`MEASURED`). Both `720 x 720` pieces hold all three way 4 gates at -13% and +11% (`626.4 >= 180`, `799.2 <= 845 <= 1576`); no size change needed.
- Part 2 (`GUIDE-AUDIT.md:457, 476`, layout guide `r6/kit/guides/Rouge lite Game - Round 7 Kit K23 Take 1 Layout Guide - 1672x941.png` and `K23_t1.json`): Verified (`MEASURED`). File exists, `1672 x 941 px` magenta with two `720 x 720` grey frames (`band 64`) at `(77,110)` and `(875,110)`, full SHA-256 `cd3c5f12c886df5f2eb4eac8164727dfc86430905d5e67e71515ab44430db31d`.
- Part 3, change 1 (`GUIDE-AUDIT.md:528`, Line 16 origins `(77,110), (875,110)` with 77 px sides and 78 px gap): **Take it.** Arithmetic is exact (`77 + 720 + 78 + 720 + 77 = 1672`; `110 + 720 + 111 = 941`, `MEASURED`) and widens the gap from 48 px to 78 px against gap shrinkage.
- Part 3, change 2 (`GUIDE-AUDIT.md:529`, Line 22 `every "92 px" becomes "77 px", and the "48 px" between the pieces becomes "78 px"`): **Change it.** `"92 px"` does not appear in line 22 (`MEASURED`); line 22 currently says `"At least 48 px of magenta at every canvas edge and a 48 px clear horizontal gap between the left and right pieces."` Replace the whole sentence with explicit margins and gap matching the guide (see Fault 3 below).
- Part 3, change 3 (`GUIDE-AUDIT.md:530`, Line 26 end quotation with root's sentence `G`): **Take it.** Appends root's verbatim guide sentence `G` (`GUIDE-AUDIT.md:364`) to line 26.
- Part 3, change 4 (`GUIDE-AUDIT.md:531`, after Line 37 add layout guide pass-in row): **Take it (with full SHA-256 and matching Line 32 update).** Add the guide row with full measured SHA-256 `cd3c5f12c886df5f2eb4eac8164727dfc86430905d5e67e71515ab44430db31d`, and update Line 32 so it no longer says `"only these two clean images"` (see Faults 5 and 6 below).

## Faults in K23/ORDER.md

1. **Line 16** (`STATED` in `GUIDE-AUDIT.md:528`; `MEASURED` arithmetic): Keeps the tighter 48 px centre gap (`origins (92,110), (860,110)`) instead of the Job 9 layout guide's 78 px centre gap.
   Words to put instead: `MEASURED fit: 720 + 720 + 3 x 48 = 1584 px minimum width; 720 + 2 x 48 = 816 px minimum height. Working pick: origins (77,110), (875,110) give margins of 77 px left and right, 110 above and 111 below, with 78 px between the two pieces (Job 9). Align both pieces top and bottom. Neither is fixed; both have square paint boxes, independent matching corners and four laid rails. Report actual painted order even if different; cutter assigns identity by order, not size.`

2. **Line 22** (`MEASURED` against CO7 visual inspection): Says `"Match the metal, gold line and wear of the first picture; change nothing about the style."` Neither CO7 design 5 (brown leather with brass caps) nor CO7 design 6 (pale bone with leather-wrapped corners) has a gold line; asking for `"gold line"` risks adding unwanted gold trim to leather and bone borders.
   Words to put instead (replacing that sentence): `Match the painterly finish, shading and wear of the first picture; change nothing about the style.`

3. **Line 22** (`MEASURED`): States only `"At least 48 px of magenta at every canvas edge and a 48 px clear horizontal gap between the left and right pieces."` This omits the exact edge margins from line 16, does not match the Job 9 guide's `77 / 78 / 77` and `110 / 111` layout, and causes `GUIDE-AUDIT.md:529`'s `"92 px" -> "77 px"` substitution to fail to match.
   Words to put instead (replacing that sentence): `Leave 77 px of magenta at the left and right edges, 110 px at the top edge, 111 px at the bottom edge, and a 78 px clear horizontal gap between the left and right pieces.`

4. **Line 26** (`STATED` in `GUIDE-AUDIT.md:364, 530`): Missing root's layout guide sentence `G` at the end of the Take 1 quotation.
   Words to put instead (append to the end of line 26): `The last picture is only a layout guide: each grey shape on it marks one piece, with its exact outline, size and place. Paint each piece so that it fills its grey shape exactly, edge to edge. Paint no grey shape, slab or outline of the guide itself. Everything magenta on the guide stays plain magenta.`

5. **Line 32** (`MEASURED`): Says `"Hand in only these two clean images in this order."` When the Job 9 layout guide is added as the third pass-in, this contradicts the pass-in table (missed in `GUIDE-AUDIT.md:526-531`).
   Words to put instead (replacing that sentence): `Hand in only these three images in this order: the two clean references first, then the layout guide last.`

6. **After Line 37** (`STATED` in `GUIDE-AUDIT.md:531`; `MEASURED` path and SHA-256): Missing the pass-in table row for the Job 9 layout guide.
   Words to put instead (add as row 3 of the pass-in table):
   `| Place, outline and size of each border only (Job 9 layout guide; last picture). | r6/kit/guides/Rouge lite Game - Round 7 Kit K23 Take 1 Layout Guide - 1672x941.png | cd3c5f12c886df5f2eb4eac8164727dfc86430905d5e67e71515ab44430db31d |`

## UNKNOWNs

- **UNKNOWN (from order, lines 41-44):** Final approval of CO7 mapping/standalone cut-outs, exact blank adaptations and retained corner ornament (stitches/studs/upper tines), exact backing and fallback grain, and way 4 laid joins/repeat at 1:1.
- **UNKNOWN (added by review):** The Job 9 guide PNG (`K23_t1.json`) draws square 90-degree outer corners on the 64 px grey band while Take 1 asks for a short straight diagonal clipping each corner tip; whether `"fills its grey shape exactly, edge to edge"` in `G` causes the generator to square off the clipped corners is UNKNOWN until Take 1 returns. Proposal: keep `G` verbatim and check corner geometry at 1:1 on Take 1.
- **UNKNOWN (added by review):** `r6/kit/briefs/LESSONS-TAKE1.md` was not yet on disk at review time; any rule added there later is UNKNOWN here.

## Ready-to-send Take 1 words and pass-ins (all fixes applied)

Pass-ins in exact order and what each controls:
1. `game/references/drafts/round-4/clean/Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png` (SHA-256 `d3bcec1eb0ec4af48c7573f1dbca2bb40e9123b4689ef3d8a43cb9b1856d84af`): standing finish, style, wear, and upper-left light.
2. `game/references/drafts/round-3/clean/Rouge lite Game - Round 3 CO7 - Clean - 1672x941.png` (SHA-256 `2ff10f0eda414dac364772315d5544c743052f2bca63fa91aa6adc628a8643b3`): bottom-middle brown leather and bottom-right pale bone; colour, texture, and corner treatment only.
3. `r6/kit/guides/Rouge lite Game - Round 7 Kit K23 Take 1 Layout Guide - 1672x941.png` (SHA-256 `cd3c5f12c886df5f2eb4eac8164727dfc86430905d5e67e71515ab44430db31d`): place, outline, and size of each border only (last picture).

Exact Take 1 words to send:

> Flat front view, like a scan; edges straight and square to the picture; no tilt, no curve, no perspective, no depth of field. Match the painterly finish, shading and wear of the first picture; change nothing about the style. Light from upper left. Use only the bottom-middle and bottom-right examples in the second picture for material and corner shapes. One 1672 x 941 px picture on perfectly flat magenta #FF00FF. Leave 77 px of magenta at the left and right edges, 110 px at the top edge, 111 px at the bottom edge, and a 78 px clear horizontal gap between the left and right pieces. Each stands alone. Nothing sits behind or around it, and magenta shows right up to its own inner and outer outlines. Nothing touches.
>
> Left: one 720 x 720 px hollow square brown leather border with four matching brass caps. The outside edges of each cap meet at a right angle cut off by a short straight diagonal; any seam or stud sits entirely inside the cap, not along a straight rail. Right: one 720 x 720 px hollow square border of pale bone with four matching leather-wrapped corner joins. At each corner two perpendicular straight rails end at a short diagonal, with a low flush wrap contained inside the corner block. No projecting tines. Match the left piece’s outside size and opening. Both openings are one uninterrupted area of the same flat magenta, with no crosspiece or inset.
>
> On each piece, keep 592 px of plain straight edge between corners along all four sides, with even tone and parallel rim lines from end to end. Keep the leather and bone texture subdued and even. No stitches, studs, repeated lash marks, cracks, chips, light patches or other marks that could be found twice between corners. Keep all edges crisp against the magenta, with no key colour in the material. No letters, numerals, words, symbols, heraldry or extra objects. No gradient, texture, floor, shadow, glow, rays, dust or sparkles on the magenta. Shading stays inside the pieces. The last picture is only a layout guide: each grey shape on it marks one piece, with its exact outline, size and place. Paint each piece so that it fills its grey shape exactly, edge to edge. Paint no grey shape, slab or outline of the guide itself. Everything magenta on the guide stays plain magenta.
