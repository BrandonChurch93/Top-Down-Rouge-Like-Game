WORKING PICK, not an approval: one 1672 x 941 px magenta sheet with all six original sizes. UNKNOWN: exact blank or isolated looks and the laid joins and repeats. No paint or assembly is authorized here.

# K18: Blank iron plate, hollow iron ribbon and four small pieces

STATED sources: M = `game/references/kit/KIT-PARTS.md` rev 3.2; J = `game/references/kit/kit_parts.json`; N = `r6/kit/NEXT-BATCH.md`; F = `r6/kit/FIRST-PARTS-DIGEST.md`; B = `r6/kit/KIT-PILOT-BRIEF.md`; C = `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt`; L = `game/references/drafts/round-6/LANDED.json`. Inventory, state names and reference captions are not generator words.

## Inventory and fit

STATED original ask: 1672 x 941 px, listed fill 63%, flat `#FF00FF` (M:173; J:241–255). Magenta contrasts with iron and gold (M:329); keep gold edges crisp, leaving no magenta in the metal. M:330: “at least 48 px of the flat colour between pieces and at the picture's edge; no piece touches another or the edge”.

| Paint order, top to bottom and left to right | J piece ID | Asked size | What to cut and lay |
|---|---|---|---|
| Top, alone | `stepper.plate:plate` | 1576 x 236 px | Dark iron, empty face and mirror ends, no arrows. Own run: cut 1434 px and two matching caps, then crop the centre, not stretch it. M:89 gives “Run asked 1452 px; plain run 1434 px” and calls the rule met; M:499 also says deliver 1434 px. Both figures stand; use 1434 px as delivered (J:252). |
| Middle, alone | `ribbon.caption:ribbon` | 1300 x 300 px | Hollow iron with gold trim, exact key in its opening. Four matched corners, two 1180 px horizontal runs and two 180 px upright runs; way 4 mirrors and repeats edges. `floor.iron` from K04 is cropped behind it, not used for way 4 edge grain (M:110,458; J:253). |
| Bottom, first | `knob.round:knob` | 180 x 180 px | Round plain gold; fixed 1:1, cut and scale whole (M:87,496; J:249). |
| Bottom, second | `toggle.track:off` | 390 x 204 px | Blank dark-iron pill shape; fixed 65:34, cut and scale whole. No round gold piece attached (M:87–88,497; J:250). |
| Bottom, third | `toggle.track:on` | 390 x 204 px | Same outline and size, blank gold face; fixed 65:34, cut and scale whole. No round gold piece attached (M:87–88,498; J:251). |
| Bottom, fourth | `path.dash:travelled` | 240 x 180 px | One gold dash, fixed 4:3, cut and scale whole. The road and its dim colour variant are made by code, not ordered (M:140,515; J:254). |

MEASURED fit: top width 1576 + 2 × 48 = 1672 px; middle 1300 + 2 × 48 = 1396 px; bottom 180 + 390 + 390 + 240 + 5 × 48 = 1440 px. Height 236 + 300 + 204 + 4 × 48 = 932 px. Working pick: align the top edges within each row. Box origins in paint order: `(48,48), (48,332), (48,680), (276,680), (714,680), (1152,680)`; the lowest pieces leave 57 px below. The order differs from J's listing. Report the actual order even if it changes; the cutter identifies pieces by order, not size.

## Words to send

STATED prompt rules: M:326–336,341 (N:84); M:336's “same piece twice, same size and outline” applies to the iron-and-gold pair only. Working pick, Take 1; send only:

> Flat front view, like a scan; edges straight and square to the picture; no tilt, no curve, no perspective, no depth of field. Match the dark iron and gold line of the clean references, with light from upper left. One 1672 x 941 px sheet of perfectly flat magenta #FF00FF; leave at least 48 px of clear magenta around the whole picture. Leave a 48 px clear vertical gap between the top and middle rows and 48 px between the middle and bottom rows. In the bottom row leave 48 px of clear magenta between the disc and dark piece, between the dark and gold pieces, and between the gold piece and dash. Each piece stands alone; nothing sits behind or around it, and the magenta shows right up to its own outline. Nothing touches.
>
> Top, alone: a dark iron plate 1576 x 236 px, with a blank face, matching reversed ends made of a straight upright tip and two straight diagonal corner cuts, and a 1434 px plain middle with straight parallel edges. Middle row, alone: a hollow iron rectangle 1300 x 300 px, with thin gold trim and four matching clipped corners, each a short straight diagonal joining the straight rails. Its opening is the same flat magenta. Keep both straight horizontal spans plain for 1180 px between corners and both upright spans plain for 180 px.
>
> Bottom row, left to right: one blank gold disc with a circular outline, 180 x 180 px, width to height 1:1; two matching plates with straight horizontal sides and a half circle at each end, each 390 x 204 px, width to height 65:34, the left dark iron and the right gold-faced, both blank; one short gold dash, 240 x 180 px, width to height 4:3, with straight horizontal sides joined by two semicircular ends. No tiles, mounts, extra rims, road or second dash.
>
> Keep tone and edge lines even from end to end along each plain span. No rivet, crack, gem, bright patch, fleck or mark that could be found twice in those spans. Keep all outlines crisp to the last edge row, with no magenta in the metal. No letters, numerals, words, arrow marks, added symbols, heraldry, vial or extra objects. No shadows, gradients, texture, glow, light rays, sparkles, dust or floor on the magenta. Shading stays inside the pieces.

Working pick, Take 2: first try a bounded search for eligible cut lines farther into plain material for any join (M:359). If evenness still needs an edit, hand in Take 1 and send only: “Even only [named span] end to end, so tone and edge lines stay even and no mark can be found twice. Change nothing else.” Replace the bracket with the single actual location: “the plain middle of the top piece” or “the plain [top / bottom / left / right] edge between the corners of the middle-row piece”; use reported actual order if different. Other faults go to root, not into this edit. No third take the same way (M:361).

## Clean pass-ins

MEASURED paths and hashes; all four files are hard links. Visual check found no vial in them. Use only the named areas as look guides, not the surrounding objects, marks, words or sizes of controls.

| What this file controls | Workspace path | SHA-256 |
|---|---|---|
| Standing iron, gold line, and upper-left lighting (M:326,328). | `game/references/drafts/round-4/clean/Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png` | `d3bcec1eb0ec4af48c7573f1dbca2bb40e9123b4689ef3d8a43cb9b1856d84af` |
| Round gold disc, gold pill outline and dark iron choice-plate trim (M:87–89). L shows this take with a touch-size fault; use material and outline only, never in-use dimensions or labels. M:89 names the Text size row; this image visibly shows the Reduce motion and Damage numbers choice plates instead. | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI69-2_m6 take 2 - Clean - 1448x1086.webp` | `f34822ff5933b467edc8dc6be62178b8bd37185e14064c22ac20b151624a9179` |
| Caption ribbon's thin gold rim and clipped outline only (M:110). L shows this take with a Pause touch-size fault; not an approval of screen dimensions. | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI86-3_m2 take 2 - Clean - 852x1846.webp` | `7e1504a0be058ac924870292a8dfa429d75c0f3ca454c75ceaed222aceeee318` |
| Shape of one short dash only, not the map, nodes or the full road (M:140). | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI71-1_m2 - Clean - 1672x941.webp` | `b6cda2deef06146d72c94683b073e54c640b4b83eb817175d487423da58734f6` |

## Unknowns and working picks

- **UNKNOWN, standalone cut-outs**: none of the six were located in a targeted filename search. Working pick: use the linked clean views until a clean standalone cut-out is verified; prefer that cut-out if found. Do not make a substitute crop here.
- **UNKNOWN, blank and detached looks** (M:87–89,110,140): the dark pill has never been drawn, the gold pill has a word and cap attached, the disc is attached, the iron plate has words or arrows, the ribbon has content, and the dash is drawn into the road. Working pick: match both pill contours, make dark iron and gold blank faces, isolate the gold disc, keep the iron plate blank, and use the ribbon silhouette with a clear key opening. Take one pale dash shape from the map as a guide but use the spec's gold and exact 4:3 asked box; no road, arrow or separate ornament.
- **UNKNOWN, own-run and border joins** (M:349–359): working pick: cut and measure first; lay the top plate at narrowest and widest phone use, and test the ribbon's corner-to-edge joins in both orientations. A raw-cut pass is not a laid pass.
- **UNKNOWN, way 4 repeat and fallback grain**: M:432,458 call it proved on the pilot's panel; F:79–82 records repeat evidence, and M:385,458 say to fall back if visible. Working pick: test the actual ribbon at largest iPad and computer use at 1:1, keeping ordered way 4 until then. If repeat shows, move just the edges to way 3; K04 is the proposed iron edge grain subject to root, separate from the specified K04 backing.

## Never, takes and send back

NEVER (C:6; M:329,332,334–337; B:20): no writing, heraldry, vial, extra subjects or exterior effects. One picture at a time; a failed call without a picture is not a take. Keep every take and test it against cutter checks (B:22; M:349–362). Fixed pieces: 1–3, 6–7, 13. Own run and hollow ribbon: 1–8, 11, 13. Keep the separate way 4 repeat test (M:385) distinct from the way 1 centre test; report any way 3 fallback separately.

SEND BACK (B:26–30; C:12): one tar containing untouched raw `Rouge lite Game - Round 7 Kit K18 Take 1 Raw - <W>x<H>.png` and `K18_t1.txt`. Record full words, what was handed in, generator/settings, call and return times from `TZ=America/Boise date`, failed calls, measured key RGB, actual count and painted order, each measured piece size, what you saw at 1:1, and cutter readings. Use the actual take and returned size. Root files the return; do not push.

K30 Take 1 wording carried forward (STATED by its painter via root; cutter reading pending): Take 1 now requires key directly against each standalone outline with nothing behind or around it, describes ends/corners by geometry, and names the 48 px gap for every neighbouring position. These are working picks, not a cutter verdict.
