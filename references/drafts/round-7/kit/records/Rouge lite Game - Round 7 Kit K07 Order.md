UNRESOLVED: (1) Both `card.frame.dark:frame` and `card.frame.gold:frame` exist in prior references only around filled card art and words (M:119–120), so isolated hollow borders are UNKNOWN; plain-spec PROPOSAL working picks are offered below for root to take or change. (2) `floor.iron` (K04) is specified behind `card.frame.dark`, while the exact backing behind `card.frame.gold` is UNKNOWN (N:25; M:45, 119–120); a PROPOSAL working pick is offered below. (3) Whether either border shows a visible repeat under G22 way 4 when laid at its widest use is UNKNOWN until cut and laid (M:119–120, 460–461).

# K07: Dark card border and gold card border

STATED sources: M = `game/references/kit/KIT-PARTS.md`, revision 3.2; J = `game/references/kit/kit_parts.json`; B = `r6/kit/KIT-PILOT-BRIEF.md`; D = `r6/kit/R32-DELTA.md`; F = `r6/kit/FIRST-PARTS-DIGEST.md`; N = `r6/kit/NEXT-BATCH.md`; C = `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt`. Numbers beside sources are line numbers. Nothing here is Brandon's or Project Planner's rule unless the file and line are quoted; choices of root or the drafter are marked as working picks, not approvals. This is an order pack, not a generated picture or a pass.

## Words for the painter

STATED canvas, key, fill and layout (M:166,326–330; J:137–147; N:25; C:8):
- Canvas: `1672 x 941 px`, asked fill `66%`.
- Key colour: flat magenta `#FF00FF`, chosen because magenta is far from dark iron, warm gold, and metal trim (M:329). Use "one flat, even colour with no gradient, no texture, no vignette, no floor, no cast shadow, no glow on it" (M:329). Both borders are hollow: their open middles are pure flat `#FF00FF` key colour (M:119–120). Nothing on the key, no shadow on the key, pieces not touching.
- Layout (drafter's working pick, not an approval): one `1672 x 941 px` picture with both `720 x 720 px` hollow square borders side by side on a single row, aligned top and bottom, with at least `48 px` of clear key everywhere.
- Layout arithmetic (MEASURED):
  - Single row, left to right: `card.frame.dark:frame` (`720 x 720 px`, left) and `card.frame.gold:frame` (`720 x 720 px`, right).
  - Horizontal: `77 (left) + 720 + 78 (gap) + 720 + 77 (right) = 1672 px` (`77 to 78 px` margins and gap, all >= 48 px).
  - Vertical: `110 (top) + 720 + 111 (bottom) = 941 px` (`110 to 111 px` margins, all >= 48 px).

STATED piece order left to right, top to bottom (C:9; drafter's working pick, matching J:145–146):
1. `card.frame.dark:frame` (left; dark iron border with thin gold line)
2. `card.frame.gold:frame` (right; gold border)
The look developer must report the order as painted; the cutter takes identity from that order, not from size (C:9). Both pieces have the same `720 x 720 px` outer size, so reporting order as painted is essential.

STATED pieces, sizes and centre ways (verified directly in M:119–120,166,460–461 and J:137–147):

| `kit_parts.json` name | What to paint | Asked size (W x H, aspect) | Centre way and run | Checks |
|---|---|---|---|---|
| `card.frame.dark:frame` | Dark iron hollow border with a thin gold line; middle is pure `#FF00FF` key colour (`floor.iron`, K04, cropped in behind by code; M:45,119) | 720 x 720 px (1:1) | Hollow border, G22 way 4: corners about `60 px`, plain top and bottom edges `600 px`, plain side edges `600 px`; edges mirrored and repeated up to `2.8x` (top/bottom) and `2.8x` (sides) on largest use; moves to way 3 if a repeat is visible (M:119,460). Cutter delivers four matching corners and four straight plain edges: `600 px` (top, bottom) and `600 px` (sides). | 1–8, 11, 13 |
| `card.frame.gold:frame` | Gold hollow border; middle is pure `#FF00FF` key colour (floor cropped in behind by code; M:120) | 720 x 720 px (1:1) | Hollow border, G22 way 4: corners about `60 px`, plain top and bottom edges `600 px`, plain side edges `600 px`; edges mirrored and repeated up to `3.5x` (top/bottom) and `1.2x` (sides) on largest use; moves to way 3 if a repeat is visible (M:120,461). Cutter delivers four matching corners and four straight plain edges: `600 px` (top, bottom) and `600 px` (sides). | 1–8, 11, 13 |

STATED Section 6 prompt lines and pilot rules (M:326–335,341,359,361; N:79; C:6,10; root brief):
- Hand in `UI17-1` clean every time (M:328). Light from the upper left (M:326). Code measures returned bounds and sets slice lines (M:341).
- G22 way 4 was proved on the pilot's hollow panel (`K01`, M:119–120, 460–461; F:12). Root also reports key colour appearing in the outermost edge row on bright keyed rims, which is especially relevant to the gold border on the right: ask for crisp outer and inner edges right to the outermost edge row with no magenta mixed into the metal or gold.
- For any corner/edge join failure (M:359), first run a bounded search for eligible cut lines farther into plain edge before repainting.
- Words sent to the generator (C:6; M:332,336; Project Planner's rule): never include a state word, UI control name, device name, letter, numeral, word, symbol, heraldry, scratch that looks like writing, vial, or extra object.

PROPOSAL, exact Take 1 words to send to the generator (send only the quotation, not the inventory or notes; drafter's working pick):
> "Flat front view, like a scan; edges straight and square to the picture; no tilt, no curve, no perspective, no depth of field. Match this metal, gold line and wear; change nothing about the style. Light from the upper left. On one 1672 x 941 px sheet, use one flat, even magenta background, pure #FF00FF, with no gradient, no texture, no vignette, no floor, no cast shadow, no glow, no sparkles and no dust on it. Each hollow border stands alone directly on the flat #FF00FF key with nothing behind, inside, or around it — no dark iron fill, no tile, no plaque, and no backing — and pure #FF00FF shows right up to every outer and inner outline. Explicit gaps and margins: 110 px top margin, 111 px bottom margin, 77 px left margin, 78 px horizontal gap between the left dark border and the right gold border, and 77 px right margin; nothing touches. Left: one hollow square dark iron border with a thin gold line, 720 x 720 px, matching the dark iron border weight and corner detail in the clean references, with four matching 90-degree square outer corners and bevelled corner brackets about 60 px each, four straight even plain edges 600 px long, and pure flat #FF00FF magenta filling its hollow middle. Right, aligned level with the left border: one hollow square warm metallic gold border, 720 x 720 px, matching the gold border weight and corner detail in the clean reference, with four matching 90-degree square outer corners and bevelled corner brackets about 60 px each, four straight even plain edges 600 px long, and pure flat #FF00FF magenta filling its hollow middle. On all four straight edges of both borders, keep straight, parallel inner and outer lines and an even plain edge from corner to corner with uniform tone and no rivet, gem, crack, dent, sheen band or mark along any straight edge that could be found twice. Keep every outer edge and every inner edge crisp to the outermost edge row with no magenta key colour mixed into the metal or gold. No fill, no art, no letters, no numerals, no words, no symbols, no heraldry, no scratches that look like writing, no vial, and no extra objects. Shading stays inside each border's metal."

PROPOSAL, exact Take 2 edit (only if a border still fails check 4 or check 11 after the first cut and bounded slice search; hand in Take 1 and substitute the side):
> "Even only the four straight plain edges of the [left / right] hollow border from corner to corner so their tone and rim lines stay even and no mark along any straight edge can be found twice. Change nothing else."
No third take the same way (LR229; M:361; C:10).

UNKNOWNs and PROPOSAL working picks (C:14; drafter's working picks for root to take or change, not approvals):
- UNKNOWN 1 (isolated hollow borders for `card.frame.dark:frame` and `card.frame.gold:frame`): prior screens show both borders only around filled interiors, art, and text (M:119–120). PROPOSAL: carry the dark iron-and-gold border profile from `UI17-1` `(1150,545,1612,705)` / `UI75-1_m1` (left) and the gold border profile from `UI68-3_m1_c take 4` (right), leaving both interiors pure flat `#FF00FF` with crisp inner rims.
- UNKNOWN 2 (exact backing behind `card.frame.gold:frame`, N:25): `floor.iron` (K04) is specified behind `card.frame.dark` (M:45, 119), while the exact floor behind `card.frame.gold` is not named. PROPOSAL: paint `card.frame.gold:frame` hollow as ordered so code can crop the approved backing (such as K04 `floor.iron` or another floor chosen by root) behind it without repainting K07; confirm the gold-border backing with root before assembly.
- UNKNOWN 3 (way 4 repeat visibility at widest use, M:119–120, 460–461): PROPOSAL: cut and measure both borders under checks 1–8, 11, and 13, then lay and inspect `card.frame.dark:frame` over K04 `floor.iron` (passed its pilot cutter, F:12) and `card.frame.gold:frame` over its confirmed backing; if any straight edge shows a visible repeat, fall back to way 3 per M:119–120, 361.

## Look pictures to hand in

MEASURED manifest. Hand in only the three linked files in the table below; all three are clean (`shown: true, pass` in `LANDED.json` for Round 6), contain no vial, are hard-linked into `r6/kit/orders/K07/` (never copied), and exist on disk (MEASURED). UNKNOWN: no separate clean cut-out was located in the searched reference tree; use these clean views for their listed areas unless a verified clean cut-out is found.

| Look | Workspace path under `game/references/` | What it controls | Size and SHA-256 |
|---|---|---|---|
| `UI17-1` clean (M:328,119) | `game/references/drafts/round-4/clean/Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png` | Kit style (dark iron, warm gold line, wear, upper-left light) and `card.frame.dark:frame` border at M:119's box `(1150,545,1612,705)` (strip art and words; hollow border only). | 1671 x 941 px; 2283317 B; `d3bcec1eb0ec4af48c7573f1dbca2bb40e9123b4689ef3d8a43cb9b1856d84af` |
| `UI75-1_m1` clean (`shown: true, pass`, M:119) | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI75-1_m1 - Clean - 1672x941.webp` | Dark iron border with gold line for `card.frame.dark:frame` on the stock tiles (strip art, fill, and words; hollow border only). | 1672 x 941 px; 285966 B; `c22170b989d9ff8a6afb924a177af6797647cfe902e723e303bd66be803cf535` |
| `UI68-3_m1_c take 4` clean (`shown: true, pass`, M:120) | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI68-3_m1_c take 4 - Clean - 794x1722.webp` | Gold border weight and corner detail for `card.frame.gold:frame` on the lead card (strip art, fill, and words; hollow border only). | 794 x 1722 px; 412588 B; `0fe62bde1914cfa1d860feb5bca13317283c506c0396ecfb87e92e8529640029` |

Corroboration only (not hard-linked, not an additional pass-in): `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI82-1_m1_c take 2 - Clean - 794x1722.webp` (`shown: true`, M:120 lead gold border; 281476 B; SHA-256 `d6d407d4c8a6c673fbb9a8493889237a869c6bf91ed3ecf754e3e1bf5e107485`).

## Never, takes and send back

NEVER (B:20; M:326,332,334–336; C:6; Project Planner's rule): a state word or control/device name in the generator prompt; art or any solid fill inside either hollow border; a letter, number, symbol, heraldry or scratch that looks like writing; a drop shadow, glow, light rays, sparkles, dust or floor on the key colour; tilt, curve, perspective or depth of field; key-colour bleed on an outer or inner rim; a vial in any picture (Project Planner's rule: do not use the vial in any new picture; G21).

TAKES (B:22; M:321,347–362; C:10): One picture at a time. A call that fails or returns no picture is run again and is not a take. Judge each take only by the cutter checks, never by taste: checks 1–8, 11 and 13 for both `card.frame.dark:frame` and `card.frame.gold:frame`. For any corner/edge join failure, first run a bounded search for eligible cut lines farther into plain edge before repainting (M:359). Two tries the same way at most (LR229). Make take 2 one edit of take 1 that evens only the straight plain edges of the named border and changes nothing else in words. Keep every take.

SEND BACK (B:26–30; C:12): per picture and per take, as files in one tar per picture. Send the raw picture exactly as the generator returned it, named `Rouge lite Game - Round 7 Kit K07 Take 1 Raw - <W>x<H>.png` with true returned width, height and take number. Send `K07_t1.txt` for take 1 containing: full words sent, what was handed in, generator and settings, call and return times in Mountain Time (`TZ=America/Boise date`), failed calls, size asked and returned, the key's RGB as measured, the piece count, the piece order as painted (left to right, top to bottom), each piece's measured size, what you saw at 1:1, and one line on what in the words did not work and what you changed. Root files the pictures in the repo; you do not push.

## K30 take 1 mending note

Updated the Take 1 quotation for K30 take 1 findings: (a) stated explicitly that each hollow border stands alone directly on `#FF00FF` with no dark iron fill, tile, plaque, or backing behind, inside, or around it and key showing right up to every outer and inner outline; (b) named corner geometry explicitly (90-degree square outer corners with bevelled corner brackets); (c) stated every margin and neighbour gap explicitly (`77 px` left, `78 px` between the two borders, `77 px` right, `110 px` top, `111 px` bottom).
