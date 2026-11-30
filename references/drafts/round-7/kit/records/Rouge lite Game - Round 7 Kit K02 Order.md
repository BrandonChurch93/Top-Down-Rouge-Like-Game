ROOT'S WORKING PICKS, 07:23 MT (not approvals; this is still a draft order and nothing is painted):
(1) The painting does not wait on the border repeat (N:70), because the words are the same for way 4 and way 3 (M:385,361). The lay of `tooltip:plate` waits on Packet F.
(2) The divider's centre diamond is 180 px wide: `90 + 360 + 180 + 360 + 90 = 1080 px`.
(3) The divider's look is the rule under EVOLUTION in UI59-3_m1 clean. The named `pilot parts.json divider (160,462,694,502)` (M:36; J:931) exists only as text in the workspace.
(4) The pointer is a blunt tab pointing down, painted once (drawn by geometry under 4 below). GAP for Project Planner: whether code may turn or flip a painted piece to face the thing it explains (no file or line found).
(5) Strip the wax seal, the laurels and the chains from every look; the hanging plaque is retired (J:1151–1152, LR243 (4)).
Gold grain: K28 take 2 is the `fill.goldleaf` source for the W3 gold divider. STATED by root: it passes every frozen line for the whole field, MEASURED by knight_builder_a.

# K02: Header plate, divider, tooltip plate and pointer

STATED sources: M = `game/references/kit/KIT-PARTS.md`, revision 3.2; J = `game/references/kit/kit_parts.json`; N = `r6/kit/NEXT-BATCH.md`; D = `r6/kit/R32-DELTA.md`; F = `r6/kit/FIRST-PARTS-DIGEST.md`; B = `r6/kit/KIT-PILOT-BRIEF.md`; C = `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt`. Numbers beside sources are line numbers. Nothing here is Brandon's or Project Planner's rule unless a file and line are quoted. Choices of root or of the drafter (painter_ab) are marked as working picks, not approvals (C:13).

## Words for the painter

STATED canvas, key and fill (M:161; J:69–81; N:22; C:8):
- Canvas: `1672 x 941 px`, with a listed fill of `48%`. MEASURED from the four asked sizes: 757,280 of 1,573,352 px, which is 48.1%.
- Key colour: flat magenta `#FF00FF` (M:161). STATED reason: magenta is used for iron, gold, parchment and cyan pieces, and these four are dark iron and gold (M:329). Tint no piece toward it. Say "one flat, even colour with no gradient, no texture, no vignette, no floor, no cast shadow, no glow on it" (M:329). Nothing goes on the key, no shadow falls on the key, and no piece touches another piece or the edge (M:330).
- Spacing: at least 48 px of flat key between pieces and to every canvas edge (M:330; C:8). Root's earlier working pick for K09 and K30 allowed 48 px where 64 px does not fit. Here every gap is 65 px or more except the two side margins of row 1, which are exactly 48 px.

MEASURED layout arithmetic (sizes from J:914,957,1109,1137):
- Row 1 (top): `header.plate:plate`, `1576 x 180 px`. Across: `48 + 1576 + 48 = 1672 px`.
- Row 2 (middle): `divider:divider`, `1080 x 180 px`, centred. Across: `296 + 1080 + 296 = 1672 px`.
- Row 3 (bottom): `tooltip:plate` (`760 x 320 px`, left) and `tooltip:pointer` (`200 x 180 px`, right, its top level with the plate's top). Across: `237 + 760 + 238 + 200 + 237 = 1672 px`.
- Down: `65 (top) + 180 + 65 + 180 + 65 + 320 + 66 (bottom) = 941 px`. Every vertical gap and margin is 65 to 66 px.
- Boxes, MEASURED from the sums above (x from left, y from top, in px): header plate x 48–1624, y 65–245; divider x 296–1376, y 310–490; tooltip plate x 237–997, y 555–875; pointer x 1235–1435, y 555–735.
- Every neighbour gap, MEASURED (K30 take 1 came back with 15 to 39 px gaps where 48 were asked, STATED by root, so each gap is named in the words sent): header plate to the top edge 65, to the left and right edges 48 each; header plate to divider 65; divider to the left and right edges 296 each; divider to tooltip plate 65; divider to pointer 65; tooltip plate to the left edge 237, to the bottom edge 66; tooltip plate to pointer 238 (side by side); pointer to the right edge 237, to the bottom edge 206.
- No split is needed. One picture keeps one light and one metal for all four pieces.

STATED piece order, left to right and top to bottom (C:9; drafter's working pick):
1. `header.plate:plate` (row 1)
2. `divider:divider` (row 2)
3. `tooltip:plate` (row 3, left)
4. `tooltip:pointer` (row 3, right)

The look developer must report the order as painted. The cutter takes identity from that order, not from size (C:9).

STATED pieces, sizes and centre ways. I checked each against M and J myself: MEASURED by reading M:36,37,97,161,446,456,474,475,526 and J:899–932,942–976,1094–1150.

| `kit_parts.json` name | What to paint | Asked size (W x H, shape) | Centre way and what the cutter delivers | Checks |
|---|---|---|---|---|
| `header.plate:plate` | Title plate: each end cut square with both corners cut off at 45 degrees (about 24 px) and a rivet in each corner; plain middle; painted blank. It stands alone, with nothing behind or around it. The screen's name is set in the typeface by code (M:37; J:942–976). | 1576 x 180 px (8.76:1) | Own run (way 0): plain run 1385 px, each end cap about 95 px. 2.6% spare over the widest use, accepted (M:37,474,526). Cutter delivers two matching end caps and a 1385 px plain run. | 1–8, 11, 13 |
| `divider:divider` | Thin gold rule with a small diamond ornament in the middle (M:36; J:899–932). | 1080 x 180 px (6:1) | Way 3, gold: the run is laid by code from the piece's own cross-section, with `fill.goldleaf` grain at low strength, taken from K28 take 2 (M:36,446; N:22; root 07:23 MT). Cutter delivers two matching end caps of about 90 px, 360 px of plain run, and the centre diamond cut as its own piece, with a plain run on each side of it. | 1–8, 10, 11, 13 |
| `tooltip:plate` | Small dark iron plate, a hollow border. Its middle is key colour; `floor.iron` is cropped in behind it by code (M:97; J:1094–1132). | 760 x 320 px (2.375:1) | Way 4: corners about 60 px; plain top and bottom edges 640 px long, plain side edges 200 px long (M:97,456; J:1107–1132). Cutter delivers four matching corners and four straight plain edges. | 1–8, 11, 13, plus the way 4 mirror test (M:385; N:15) |
| `tooltip:pointer` | The pointer that faces the thing the tip explains, painted alone and blank (M:97; J:1135–1147). | 200 x 180 px (1.11:1) | Fixed piece, scaled whole (largest use 60 px on a screen); nothing stretches (M:97,475). Cutter delivers the whole piece. | 1–3, 6, 7, 13 |

STATED section 6 prompt lines for K02: 326–335, 337 and 341 (N:76). Line 336, the pair line, does not apply: this sheet has no pair.
- Hand in clean `UI17-1` every time: "match this metal, gold line, rivets and wear; change nothing about the style" (M:328). Light from the upper left (M:326).
- Plain run for `header.plate:plate` (M:331): "between the two end caps the plate is one long plain middle, 1385 px long, with straight, parallel edges and an even surface; no rivet, gem, crack or mark in it". Add "both ends are mirror images" (M:333).
- Border for `tooltip:plate` (M:331–333): "each of the four straight edges is plain along its whole length between the corners; no rivet, gem, crack or mark on it", "the middle of the frame is the same flat colour", and "all four corners are the same".
- Short middle for the way 3 `divider:divider` (M:337), worded for its centre diamond: "two end caps, a small diamond at the exact middle, and on each side of the diamond a short plain middle, 360 px long; along each plain middle every line runs straight from cap to diamond and nothing changes". Add "both ends are mirror images" (M:333).
- What is empty (M:332): "the face is plain, with no letters, numbers, symbols, heraldry or scratches that look like writing" for the header plate, the tooltip plate's rim and the pointer.
- View and shading (M:334–335): "flat front view, like a scan; edges straight and square to the picture; no tilt, no curve, no perspective, no depth of field" and "no glow, no light rays, no sparkles, no dust; shading stays inside the piece's outline".
- Sizes (M:341): ask for the pixel sizes above; code measures what comes back and sets the slice lines. `tooltip:pointer` is a fixed piece drawn whole inside its box, so state its shape: width to height 200 to 180, about 1.11 to 1 (C:11). State the plates' shapes too: 8.76:1, 6:1 and 2.375:1.

STATED words-to-the-generator rules (C:6; M:332,336): never include a state word (locked, cleared, selected, ready and the like). Never name a control or a device (tooltip, header, divider, button, lock, phone, iPad, computer). Never ask for a letter, numeral, word, symbol, heraldry or a scratch that looks like writing. Never name or ask for a vial, in any words, and include no subject beyond the four pieces (Project Planner: "Do not use the vial in any new picture."). Describe the pieces by shape and material only: a long dark iron plate with ornate ends; a thin gold rule with a small diamond at its middle; a small hollow dark iron frame; a small dark iron pointed tab.

STATED pilot rules built into this order (root's brief PEF2, applied to K02; F:10–26; D:91–96):
- Take 1 asks for an even plain middle. A plate's join passed only once in the pilot: on K13a take 3, an edit of a take that evened the plain middle (plain run 1,851 px), with the slice lines then found by a bounded search (STATED by root). For the header plate's run, both divider runs and all four tooltip edges, take 1 asks for a plain, even middle, with no single mark that could be found twice and even tone end to end (C:10). The 1,851 px is evidence for the method, not a K02 size.
- Take 2 is one edit of take 1. If take 1 fails on a middle, an edge or a join, take 2 hands take 1 in and evens only the failing middle or edge, changing nothing else in words. There is no third try the same way (M:361; C:10).
- Crisp outer edge. Keyed pilot pieces with bright rims came back with key colour in the outermost edge row (check 3, fringe; STATED by root). Ask for a crisp, hard outer edge, with a dark iron border line between any bright gold rim and the flat `#FF00FF`, and no pink blending into the rim. This matters most on the thin gold divider, which is nearly all rim.
- Corners end sharply. On K01 the corner's outer step ran 20 to 29 px into the edge beyond the slice (F:81). Ask that each tooltip corner end in a clean square step and that the plain edge begin right after it.
- No vial in any picture, and the vial is never named in the words sent. MEASURED by viewing at reduced size: none of the three linked looks shows a vial.

PROPOSAL take 1 words (send only this quotation, not the tables or the reference notes): "Match this metal, gold line, rivets and wear of the first picture; change nothing about the style. Light from the upper left. Flat front view, like a scan; edges straight and square to the picture; no tilt, no curve, no perspective, no depth of field. On one 1672 x 941 px picture, use one flat, even magenta background, pure #FF00FF, with no gradient, no texture, no vignette, no floor, no cast shadow and no glow on it. Paint four separate pieces. Each piece stands alone: nothing sits behind it or around it, with no tile, panel, backing plate, frame or border of its own, and the magenta shows right up to its own outline. Keep exact gaps of plain magenta: 65 px above the first piece and 48 px to its left and right; 65 px between the first and second pieces; 65 px between the second piece and the two pieces below it; 238 px between the two bottom pieces; at least 66 px below everything. No piece touches another or the edge. First, across the top: a long dark iron plate 1576 x 180 px. Each end is cut straight across, square to the plate, with both of its corners cut off at 45 degrees, about 24 px along each side, and one round rivet inside each corner; the two ends are mirror images, about 95 px each. Between them, one long plain middle 1385 px long, with straight, parallel top and bottom edges and an even surface. Second, centred below it: a thin straight gold rule 1080 x 180 px; the rule itself is a flat bar about 24 px high centred in that height. Each end is about 90 px long and narrows evenly to a sharp point; the two ends are mirror images. At its exact middle sits a gold diamond, a square turned 45 degrees, 180 px from point to point across and 180 px from top point to bottom point. On each side of the diamond is a plain stretch of rule 360 px long where every line runs straight and nothing changes. Third, at the bottom left: a hollow dark iron frame 760 x 320 px with a thin gold inner line. Its four corners are all the same, each a square block about 60 px on a side with a square outer corner (a right angle). Each straight edge is plain along its whole length between the corners, 640 px along the top and bottom and 200 px down the sides. Its middle is the same flat magenta. Fourth, at the bottom right, its top level with the frame's top: a dark iron triangle 200 x 180 px in the same iron and gold line as the frame. Its flat top edge is 200 px wide and its point is 180 px below, aimed straight down, with the point cut flat about 30 px wide. In every plain stretch keep the tone even end to end, with no rivet, gem, crack, knot, highlight or other single mark that could be found twice. Keep bright rims crisp to the last edge row, with a dark line between gold and magenta and no magenta mixed into them. All faces blank: no letters, numerals, words, symbols or heraldry, no extra objects, and no shadow, glow, sparkle or dust on the background."

STATED checks before another call (M:349–362; N:10–16): for `header.plate:plate`, 1–8, 11 and 13; for `divider:divider`, 1–8, 10, 11 and 13; for `tooltip:plate`, 1–8, 11 and 13, plus the way 4 test at M:385 (composed at its largest use and looked at full size); for `tooltip:pointer`, 1–3, 6, 7 and 13. If a run fails its join, first move the slices farther into plain metal within the run's limits, and record what was searched, before any new call. Do not call a diagnostic slice an accepted join.

PROPOSAL take 2, only for a middle or edge still failing after the cut work: hand in take 1 and send only "Even only the failing plain stretch all the way to both of its ends. Keep its tone and rim line continuous so there is no mark to find twice. Change nothing else." Then recheck all four pieces. If a different check fails, record it and ask root rather than widening the edit.

Former UNKNOWNs, now root's working picks of 07:23 MT (C:14; not approvals):
- 1, the border repeat (N:70,102; F:80–81): painting goes ahead with the words above. Whether way 4 holds for `tooltip:plate`, or its edges go to way 3, is settled at the lay, which waits on Packet F.
- 2, the centre diamond: 180 px wide and as tall as the rule's ornament. Each side's plain run is 360 px.
- 3, the divider's look: the thin gold rule with a small centre diamond under EVOLUTION in UI59-3_m1 clean, without the word. The same rule also shows under ROUGELITE in UI17-1 clean (seen by me at reduced size). `pilot parts.json divider (160,462,694,502)` (M:36; J:931) is not found as a picture or parts file (MEASURED by search at 07:20 MT; the numbers appear only as text in KIT-PARTS.md, kit_parts.json, build_kit.py and their inbox copies).
- 4, the pointer: a triangle in the tooltip's dark iron, with the same thin gold line. Its flat top edge spans the full 200 px box and its point is 180 px below, aimed straight down, with the point cut flat about 30 px wide. Painted once. GAP for Project Planner: may code turn or flip a painted piece? If not, more directions need their own pieces.
- 5, blank looks (`header.plate` M:37, J:976; `tooltip` M:97): keep the linked looks' silhouettes, rims and rivets, with a quiet dark iron face. Strip the wax seal, the laurels and the chains.
- Still UNKNOWN: whether K28 take 2's grain is filed in the repo, and under which name. I have not read knight_builder_a's reading; root relayed it.

## Look pictures to hand in

MEASURED: the three best are hard-linked into `r6/kit/orders/K02/` (never copied); link counts 9, 3 and 3. A fourth is named without a link. Every listed path exists. Only clean references are listed; no cut-out exists for these pieces (C:3).

| Look | Path under `game/references/` | Linked | What it controls | Size, bytes and SHA-256 |
|---|---|---|---|---|
| `UI17-1` clean (M:328) | `drafts/round-4/clean/Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png` | Yes | The kit's look: dark iron, gold line, rivets, wear, light from the upper left. | 1671 x 941; 2,283,317 B; `d3bcec1eb0ec4af48c7573f1dbca2bb40e9123b4689ef3d8a43cb9b1856d84af` |
| `UI59-3_m1` clean (M:37; J:975) | `drafts/round-6/clean/Rouge lite Game - Round 6 UI59-3_m1 - Clean - 851x1847.webp` | Yes | The EVOLUTION plate's shape, rim, corner rivets and ends for `header.plate:plate`. The thin gold rule with a centre diamond under the word, and under the card names, for `divider:divider`. Strip the words, the wax seal and the laurels (seen by me at reduced size). | 851 x 1847; 284,436 B; `79d954d0f42e2f3df3e6f4f4a5ed57580963f45ccbe67d11843c9ee7c0004c58` |
| `UI70-2` clean (M:97; J:1151–1152, "entry UI70-2 asks for a dark-iron UI17-1 lock plate") | `drafts/round-6/clean/Rouge lite Game - Round 6 UI70-2 - Clean - 1448x1086.webp` | Yes | The dark iron tip plate's rim, gold line and corner weight under BLACKWOOD WEALD, for `tooltip:plate`. Not the chains: the hanging plaque is a retired look (M:97; LR243 (4)). Strip the words. It shows no pointer (seen by me at reduced size). | 1448 x 1086; 464,628 B; `22c7c4c0f6414fa466eb5f227c2837aaf719130c4581e4caaf64bb7ec02537ab` |
| `UI58-1_m1` clean (M:37; J:975) | `drafts/round-6/clean/Rouge lite Game - Round 6 UI58-1_m1 - Clean - 1672x941.webp` | No | A second header plate reference, named by the spec; not opened by me. | 1672 x 941; 316,052 B; `160a7d819917026f7da1190c29d0268a7bc940c79e0c52bf1fc233b7b4969166` |

## Never, takes and send back

NEVER (B:20; M:326,329,332,334–336; C:6): a state word, or the name of a control or device, in the words sent; a letter, number, symbol, heraldry or a scratch that looks like writing; an icon; a pressed, disabled, locked or focused look; chains, a seal or laurels; a drop shadow, glow, light rays, sparkles, dust or floor on the key colour; tilt, curve, perspective or depth of field; key colour bleeding into a bright rim; a vial in any picture.

TAKES (B:22; M:347–362; C:10): one picture at a time. A call that fails or returns no picture is run again and is not a take. Judge each take only by the cutter checks named above, never by taste. Two tries the same way at most (LR229; M:361). For a failing run or edge, take 2 is one edit of take 1 that evens it and changes nothing else in words. Keep every take.

SEND BACK (B:26–30; C:12): one tar per picture and take. It holds the raw picture exactly as the generator returned it, named `Rouge lite Game - Round 7 Kit K02 Take 1 Raw - <W>x<H>.png` with the true returned width and height and the take number. It also holds `K02_t1.txt`, containing:
- the full words sent and what was handed in;
- the generator and its settings;
- call and return times in Mountain Time (`TZ=America/Boise date`), and any failed calls;
- the size asked and the size returned;
- the key's RGB as measured;
- the piece count, and the piece order as painted (left to right, top to bottom);
- each piece's measured size, and which way the pointer points;
- what you saw at 1:1;
- one line on what in the words did not work and what you changed.

Root files the pictures in the repo; you do not push.

## Changes

- 07:31 MT, after K30 take 1 (STATED by root: six bare marks came back each on its own riveted iron tile; a plate asked as rounded came back with cut ends; gaps came back at 15 to 39 px where 48 were asked). (a) Each piece is now asked to stand alone, with nothing behind or around it and the magenta right up to its outline. (b) Ends and corners are named by geometry: header plate ends cut square with 45 degree corners of about 24 px and a rivet in each; divider ends narrowing evenly to a sharp point; diamond a square turned 45 degrees, 180 x 180 px; frame corners square 60 px blocks with right-angle outer corners; pointer a 200 x 180 px triangle with its point cut flat about 30 px wide. "Ornate" and "blunt-tipped" are gone from the words. (c) Every neighbour gap is stated in the layout and in the words sent. The words also now say which picture is the style (the first), following the K17 review. The geometry choices (24 px corner cuts, 24 px rule height, 30 px flat point) are the drafter's working picks, not approvals; they come from UI59-3_m1 and UI17-1 seen at reduced size.
