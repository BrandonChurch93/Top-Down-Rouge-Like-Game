UNRESOLVED: (1) Both `panel.parchment.frame:frame` and `card.frame.default:frame` exist in prior references only around filled parchment/art and words (M:117–118), so isolated hollow borders are UNKNOWN; plain-spec PROPOSAL working picks are offered below for root to take or change. (2) Parchment (`floor.parchment`, K05) is specified behind `panel.parchment.frame` and behind `card.frame.default` for its level-up use (M:46, 117–118; N:24), while the backing behind `card.frame.default` at other uses is UNKNOWN; a PROPOSAL working pick is offered below. (3) Whether either border shows a visible repeat under G22 way 4 when laid at its widest use is UNKNOWN until cut and laid (M:117–118, 455, 459).

# K06: Parchment panel border and default card border

STATED sources: M = `game/references/kit/KIT-PARTS.md`, revision 3.2; J = `game/references/kit/kit_parts.json`; B = `r6/kit/KIT-PILOT-BRIEF.md`; D = `r6/kit/R32-DELTA.md`; F = `r6/kit/FIRST-PARTS-DIGEST.md`; N = `r6/kit/NEXT-BATCH.md`; C = `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt`. Numbers beside sources are line numbers. Nothing here is Brandon's or Project Planner's rule unless the file and line are quoted; choices of root or the drafter are marked as working picks, not approvals. This is an order pack, not a generated picture or a pass.

## Words for the painter

STATED canvas, key, fill and layout (M:165,326–330; J:124–134; N:24; C:8):
- Canvas: `1672 x 941 px`, asked fill `66%`.
- Key colour: flat magenta `#FF00FF`, chosen because magenta is far from dark iron, warm gold, and metal trim (M:329). Use "one flat, even colour with no gradient, no texture, no vignette, no floor, no cast shadow, no glow on it" (M:329). Both borders are hollow: their open middles are pure flat `#FF00FF` key colour (M:117–118). Nothing on the key, no shadow on the key, pieces not touching.
- Layout (drafter's working pick, not an approval): one `1672 x 941 px` picture with both `720 x 720 px` hollow square borders side by side on a single row, aligned top and bottom, with at least `48 px` of clear key everywhere.
- Layout arithmetic (MEASURED):
  - Single row, left to right: `panel.parchment.frame:frame` (`720 x 720 px`, left) and `card.frame.default:frame` (`720 x 720 px`, right).
  - Horizontal: `77 (left) + 720 + 78 (gap) + 720 + 77 (right) = 1672 px` (`77 to 78 px` margins and gap, all >= 48 px).
  - Vertical: `110 (top) + 720 + 111 (bottom) = 941 px` (`110 to 111 px` margins, all >= 48 px).

STATED piece order left to right, top to bottom (C:9; drafter's working pick, matching J:132–133):
1. `panel.parchment.frame:frame` (left; thin border for parchment panels)
2. `card.frame.default:frame` (right; standard card border)
The look developer must report the order as painted; the cutter takes identity from that order, not from size (C:9). Both pieces have the same `720 x 720 px` outer size, so reporting order as painted is essential.

STATED pieces, sizes and centre ways (verified directly in M:117–118,165,455,459 and J:124–134):

| `kit_parts.json` name | What to paint | Asked size (W x H, aspect) | Centre way and run | Checks |
|---|---|---|---|---|
| `panel.parchment.frame:frame` | Thin hollow border for parchment panels; middle is pure `#FF00FF` key colour (`floor.parchment`, K05, cropped in behind by code; M:46,117) | 720 x 720 px (1:1) | Hollow border, G22 way 4: corners about `60 px`, plain top and bottom edges `600 px`, plain side edges `600 px`; edges mirrored and repeated up to `2.8x` (top/bottom) and `3.5x` (sides) on largest use; moves to way 3 if a repeat is visible (M:117,455). Cutter delivers four matching corners and four straight plain edges: `600 px` (top, bottom) and `600 px` (sides). | 1–8, 11, 13 |
| `card.frame.default:frame` | Standard hollow card border; middle is pure `#FF00FF` key colour (floor cropped in behind by code; M:118) | 720 x 720 px (1:1) | Hollow border, G22 way 4: corners about `64 px`, plain top and bottom edges `592 px`, plain side edges `592 px`; edges mirrored and repeated up to `2.2x` (top/bottom) and `3.0x` (sides) on largest use; moves to way 3 if a repeat is visible (M:118,459). Cutter delivers four matching corners and four straight plain edges: `592 px` (top, bottom) and `592 px` (sides). | 1–8, 11, 13 |

STATED Section 6 prompt lines and pilot rules (M:326–335,341,359,361; N:78; C:6,10; root brief):
- Hand in `UI17-1` clean every time (M:328). Light from the upper left (M:326). Code measures returned bounds and sets slice lines (M:341).
- G22 way 4 was proved on the pilot's hollow panel (`K01`, M:117–118, 455, 459; F:12). Root also reports key colour appearing in the outermost edge row on bright keyed rims, so ask for crisp outer and inner edges right to the outermost edge row with no magenta mixed into the metal or gold.
- For any corner/edge join failure (M:359), first run a bounded search for eligible cut lines farther into plain edge before repainting.
- Words sent to the generator (C:6; M:332,336; Project Planner's rule): never include a state word, UI control name, device name, letter, numeral, word, symbol, heraldry, scratch that looks like writing, vial, or extra object.

PROPOSAL, exact Take 1 words to send to the generator (send only the quotation, not the inventory or notes; drafter's working pick):
> "Flat front view, like a scan; edges straight and square to the picture; no tilt, no curve, no perspective, no depth of field. Match this metal, gold line and wear; change nothing about the style. Light from the upper left. On one 1672 x 941 px sheet, use one flat, even magenta background, pure #FF00FF, with no gradient, no texture, no vignette, no floor, no cast shadow, no glow, no sparkles and no dust on it. Each hollow border stands alone directly on the flat #FF00FF key with nothing behind, inside, or around it — no parchment, no tile, no plaque, and no backing — and pure #FF00FF shows right up to every outer and inner outline. Explicit gaps and margins: 110 px top margin, 111 px bottom margin, 77 px left margin, 78 px horizontal gap between the left border and the right border, and 77 px right margin; nothing touches. Left: one hollow square thin iron-and-gold border, 720 x 720 px, matching the thin border weight in the clean references, with four matching 90-degree square outer corners and bevelled corner brackets about 60 px each, four straight even plain edges 600 px long, and pure flat #FF00FF magenta filling its hollow middle. Right, aligned level with the left border: one hollow square iron-and-gold border, 720 x 720 px, matching the heavier border weight and corner ornament of the clean reference, with four matching 90-degree square outer corners and bevelled corner brackets about 64 px each, four straight even plain edges 592 px long, and pure flat #FF00FF magenta filling its hollow middle. On all four straight edges of both borders, keep straight, parallel inner and outer lines and an even plain edge from corner to corner with uniform tone and no rivet, gem, crack, dent, sheen band or mark along any straight edge that could be found twice. Keep every outer edge and every inner edge crisp to the outermost edge row with no magenta key colour mixed into the metal or gold. No parchment, no art, no letters, no numerals, no words, no symbols, no heraldry, no scratches that look like writing, no vial, and no extra objects. Shading stays inside each border's metal."

PROPOSAL, exact Take 2 edit (only if a border still fails check 4 or check 11 after the first cut and bounded slice search; hand in Take 1 and substitute the side):
> "Even only the four straight plain edges of the [left / right] hollow border from corner to corner so their tone and rim lines stay even and no mark along any straight edge can be found twice. Change nothing else."
No third take the same way (LR229; M:361; C:10).

UNKNOWNs and PROPOSAL working picks (C:14; drafter's working picks for root to take or change, not approvals):
- UNKNOWN 1 (isolated hollow borders for `panel.parchment.frame:frame` and `card.frame.default:frame`): prior screens show both borders only around parchment, art, and text (M:117–118). PROPOSAL: carry the border profile and corner shapes directly from `UI72-1_m1` / `UI77-1_m1 take 2` (left, thin border) and `UI17-1` `(790,490,1110,880)` (right, standard card border), leaving both interiors pure flat `#FF00FF` with crisp inner rims.
- UNKNOWN 2 (backing behind `card.frame.default:frame` outside its level-up use, N:24): `floor.parchment` (K05) is specified for `panel.parchment.frame` and for `card.frame.default` on level-up (M:46, 117–118), while other uses are not specified. PROPOSAL: paint `card.frame.default:frame` hollow as ordered so code can crop K05 parchment (or another approved floor) behind it without repainting K06; confirm non-level-up backing with root before screen assembly.
- UNKNOWN 3 (way 4 repeat visibility at widest use, M:117–118, 455, 459): PROPOSAL: cut and measure both borders under checks 1–8, 11, and 13, then lay and inspect each over K05 `floor.parchment` (passed its pilot cutter, F:12); if any straight edge shows a visible repeat, fall back to way 3 per M:117–118, 361.

## Look pictures to hand in

MEASURED manifest. Hand in only the three linked files in the table below; all three are clean (`shown: true, pass` in `LANDED.json` for Round 6), contain no vial, are hard-linked into `r6/kit/orders/K06/` (never copied), and exist on disk (MEASURED). UNKNOWN: no separate clean cut-out was located in the searched reference tree; use these clean views for their listed areas unless a verified clean cut-out is found.

| Look | Workspace path under `game/references/` | What it controls | Size and SHA-256 |
|---|---|---|---|
| `UI17-1` clean (M:328,118) | `game/references/drafts/round-4/clean/Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png` | Kit style (dark iron, gold line, wear, upper-left light) and `card.frame.default:frame` border at M:118's box `(790,490,1110,880)` (strip art and words; hollow border only). | 1671 x 941 px; 2283317 B; `d3bcec1eb0ec4af48c7573f1dbca2bb40e9123b4689ef3d8a43cb9b1856d84af` |
| `UI72-1_m1` clean (`shown: true, pass`, M:117) | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI72-1_m1 - Clean - 1672x941.webp` | Thin border weight and corner geometry of `panel.parchment.frame:frame` on the right detail panel (strip parchment fill, art, and words; hollow border only). | 1672 x 941 px; 490836 B; `637a18295f203d024eb515b079288ebb00bbb5c8ced4941bead8e26280efb54a` |
| `UI77-1_m1 take 2` clean (`shown: true, pass`, M:117) | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI77-1_m1 take 2 - Clean - 852x1846.webp` | Alternate thin border look of `panel.parchment.frame:frame` on the art tile (strip art and words; hollow border only). | 852 x 1846 px; 351114 B; `c0129ba1aebd1fa743140e643e800fa2553bc825eaf097c17bae5c1bcffdc789` |

## Never, takes and send back

NEVER (B:20; M:326,332,334–336; C:6; Project Planner's rule): a state word or control/device name in the generator prompt; parchment, art, or any solid fill inside either hollow border; a letter, number, symbol, heraldry or scratch that looks like writing; a drop shadow, glow, light rays, sparkles, dust or floor on the key colour; tilt, curve, perspective or depth of field; key-colour bleed on an outer or inner rim; a vial in any picture (Project Planner's rule: do not use the vial in any new picture; G21).

TAKES (B:22; M:321,347–362; C:10): One picture at a time. A call that fails or returns no picture is run again and is not a take. Judge each take only by the cutter checks, never by taste: checks 1–8, 11 and 13 for both `panel.parchment.frame:frame` and `card.frame.default:frame`. For any corner/edge join failure, first run a bounded search for eligible cut lines farther into plain edge before repainting (M:359). Two tries the same way at most (LR229). Make take 2 one edit of take 1 that evens only the straight plain edges of the named border and changes nothing else in words. Keep every take.

SEND BACK (B:26–30; C:12): per picture and per take, as files in one tar per picture. Send the raw picture exactly as the generator returned it, named `Rouge lite Game - Round 7 Kit K06 Take 1 Raw - <W>x<H>.png` with true returned width, height and take number. Send `K06_t1.txt` for take 1 containing: full words sent, what was handed in, generator and settings, call and return times in Mountain Time (`TZ=America/Boise date`), failed calls, size asked and returned, the key's RGB as measured, the piece count, the piece order as painted (left to right, top to bottom), each piece's measured size, what you saw at 1:1, and one line on what in the words did not work and what you changed. Root files the pictures in the repo; you do not push.

## K30 take 1 mending note

Updated the Take 1 quotation for K30 take 1 findings: (a) stated explicitly that each hollow border stands alone directly on `#FF00FF` with no parchment, tile, plaque, or backing behind, inside, or around it and key showing right up to every outer and inner outline; (b) named corner geometry explicitly (90-degree square outer corners with bevelled corner brackets); (c) stated every margin and neighbour gap explicitly (`77 px` left, `78 px` between the two borders, `77 px` right, `110 px` top, `111 px` bottom).
