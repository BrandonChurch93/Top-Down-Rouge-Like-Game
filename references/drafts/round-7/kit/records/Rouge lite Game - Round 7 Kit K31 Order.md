UNRESOLVED: (1) Both `ring.medallion:ring` and `header.bar:bar` exist in prior references only with preview/medal art or header words and controls inside (M:38, 126), so isolated blank/empty looks are UNKNOWN; plain-spec PROPOSAL working picks are offered below for root to take or change. (2) `header.bar:bar` uses G22 way 2 (face cropped from `floor.iron` K04 and tone-matched by code; end caps and rim lines kept), which has not yet been proved in the pilot (N:41, 70; UNKNOWN); a PROPOSAL working pick is offered below.

# K31: Gold medallion ring and top header bar

STATED sources: M = `game/references/kit/KIT-PARTS.md`, revision 3.2; J = `game/references/kit/kit_parts.json`; B = `r6/kit/KIT-PILOT-BRIEF.md`; D = `r6/kit/R32-DELTA.md`; F = `r6/kit/FIRST-PARTS-DIGEST.md`; N = `r6/kit/NEXT-BATCH.md`; C = `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt`. Numbers beside sources are line numbers. Nothing here is Brandon's or Project Planner's rule unless the file and line are quoted; choices of root or the drafter are marked as working picks, not approvals. This is an order pack, not a generated picture or a pass.

## Words for the painter

STATED canvas, key, fill and layout (M:184,326–330; J:405–416; N:41; C:8):
- Canvas: `1024 x 1536 px` (upright), asked fill `68%`.
- Key colour: flat magenta `#FF00FF`, chosen because magenta is far from dark iron and warm gold (M:329). Use "one flat, even colour with no gradient, no texture, no vignette, no floor, no cast shadow, no glow on it" (M:329). The ring is hollow: its circular interior is pure flat `#FF00FF` key colour (M:126). Nothing on the key, no shadow on the key, pieces not touching.
- Layout (drafter's working pick, not an approval): one upright `1024 x 1536 px` picture with both pieces stacked vertically at their asked sizes, centered horizontally, with at least `48 px` of clear key everywhere.
- Layout arithmetic (MEASURED):
  - Row 1 (top): `ring.medallion:ring` (`900 x 900 px`); horizontal `62 (left) + 900 + 62 (right) = 1024 px` (`62 px` margins, >= 48 px).
  - Row 2 (bottom): `header.bar:bar` (`680 x 390 px`); horizontal `172 (left) + 680 + 172 (right) = 1024 px` (`172 px` margins, >= 48 px).
  - Vertical across both rows: `82 (top) + 900 (Row 1) + 82 (gap) + 390 (Row 2) + 82 (bottom) = 1536 px` (all 3 vertical margins and gap `82 px`, >= 48 px).

STATED piece order left to right, top to bottom (C:9; drafter's working pick, matching J:413–414):
1. `ring.medallion:ring` (top row; hollow circular gold ring, 1:1)
2. `header.bar:bar` (bottom row; dark iron horizontal strip with gold trim)
The look developer must report the order as painted; the cutter takes identity from that order, not from size (C:9).

STATED pieces, sizes and centre ways (verified directly in M:38,126,184,444,509 and J:405–416):

| `kit_parts.json` name | What to paint | Asked size (W x H, exact ratio) | Centre way and run | Checks |
|---|---|---|---|---|
| `ring.medallion:ring` | Hollow circular metallic gold ring, empty; interior is pure `#FF00FF` key colour (M:126) | 900 x 900 px (exact 1:1) | Fixed piece, scaled whole inside its box; nothing stretches (largest use `480 px` on a screen; M:126,509). Keep true 1:1 circle; do not flatten. Cutter delivers the whole piece. | 1–3, 6, 7, 13 |
| `header.bar:bar` | Blank dark iron horizontal strip with gold rim lines and mirrored end caps (M:38) | 680 x 390 px (exact 68:39) | G22 way 2: face cropped from `floor.iron` (K04), matched by code to the tone of the piece's own face; painted end caps (about `136 px` each) and rim lines are kept; plain run `407 px` (M:38,444). Cutter delivers two matching end caps and `407 px` of plain run with its rim lines, from which code reads the rim lines and the tone of the face. | 1–8, 11, 13 |

STATED Section 6 prompt lines and pilot rules (M:326–335,337,341,359,361; N:95; C:6,10–11; root brief):
- Hand in `UI17-1` clean every time (M:328). Light from the upper left (M:326). Code measures returned bounds and sets slice lines (M:341). M:337 applies to the short `407 px` run on `header.bar:bar`, not to the fixed ring.
- Root reports key colour appearing in the outermost edge row on bright keyed rims, which is critical on both the outer and inner rims of the gold ring: keep every rim crisp to the outermost edge row with no magenta mixed into the gold or iron.
- For a cap/run join failure on `header.bar:bar` (M:359), first run a bounded search for eligible cut lines farther into plain metal before repainting.
- Words sent to the generator (C:6; M:332,336; Project Planner's rule): never include a state word, UI control name, device name, letter, numeral, word, symbol, heraldry, scratch that looks like writing, vial, or extra object.

PROPOSAL, exact Take 1 words to send to the generator (send only the quotation, not the inventory or notes; drafter's working pick):
> "Flat front view, like a scan; edges straight and square to the picture; no tilt, no curve, no perspective, no depth of field. Match this metal, gold line and wear; change nothing about the style. Light from the upper left. On one upright 1024 x 1536 px sheet, use one flat, even magenta background, pure #FF00FF, with no gradient, no texture, no vignette, no floor, no cast shadow, no glow, no sparkles and no dust on it. Each piece stands alone directly on the flat #FF00FF key with nothing behind, inside, or around it — no tile, no plaque, no backing, and no interior art — and pure #FF00FF shows right up to every outer outline and fills the circular ring's hollow centre right up to its inner outline. Explicit gaps and margins: 82 px top margin; 62 px left margin and 62 px right margin on Row 1; 82 px vertical gap between Row 1 and Row 2; 172 px left margin and 172 px right margin on Row 2; 82 px bottom margin. Nothing touches. Row 1 (top): one hollow circular metallic gold ring, 900 x 900 px (exact 1:1 true circle, not flattened), with a crisp bevelled circular outer rim and circular inner rim and pure flat #FF00FF magenta filling its hollow middle. Row 2 (bottom): one blank dark iron rectangular horizontal plate, 680 x 390 px (exact width to height 68:39), with thin gold top and bottom rim lines, matching mirrored 90-degree square-corner end caps about 136 px wide, and a 407 px straight even plain middle between the caps. Along the 407 px plain middle keep straight, parallel top and bottom rim lines and an even dark-iron face tone end to end, with no rivet, gem, crack, dent, sheen band or mark in the middle that could be found twice. Keep every outer edge and the inner edge of the gold ring crisp right to the outermost edge row, with no magenta key colour mixed into the gold or iron. All faces are blank: no art, no letters, no numerals, no words, no symbols, no heraldry, no scratches that look like writing, no vial, and no extra objects. Shading stays inside each piece's metal."

PROPOSAL, exact Take 2 edit (only if `header.bar:bar` still fails check 4 or check 11 after the first cut and bounded slice search; hand in Take 1):
> "Even only the 407 px plain middle of the bottom-row dark iron plate between its two end caps so its face tone and top and bottom rim lines stay even end to end and nothing in the middle can be found twice. Change nothing else."
No third take the same way (LR229; M:361; C:10).

UNKNOWNs and PROPOSAL working picks (C:14; drafter's working picks for root to take or change, not approvals):
- UNKNOWN 1 (isolated blank/empty looks for `ring.medallion:ring` and `header.bar:bar`, M:38, 126): prior views show the ring around preview/medal art and the strip with title text and controls. PROPOSAL: carry the bevelled circular gold ring weight from `UI75-1_m1` and `UI79-1_m1` with a pure `#FF00FF` hollow interior, and carry the dark iron strip and gold trim from `UI75-1_m1` with a blank face and mirrored square-corner end caps.
- UNKNOWN 2 (G22 way 2 proof for `header.bar:bar`, N:70): way 2 (`floor.iron` K04 cropped as face and tone-matched by code, M:38, 444) has not yet been proved in the pilot. PROPOSAL: cut and verify the `407 px` plain run, rim lines, and end caps under checks 1–8, 11, and 13 first, then lay over K04 `floor.iron` (passed its pilot cutter, F:12) and inspect tone-matching and cap/run joins at narrowest and widest phone uses (M:359) before calling it good; do not infer a laid pass from the raw cut.
- UNKNOWN 3 (standalone clean cut-outs): no separate clean cut-outs for K31 parts were located in the searched reference tree. PROPOSAL: use the three linked clean views unless a verified clean cut-out is found.

## Look pictures to hand in

MEASURED manifest. Hand in only the three linked files in the table below; all three are clean (`shown: true, pass` in `LANDED.json` for Round 6), contain no vial, are hard-linked into `r6/kit/orders/K31/` (never copied), and exist on disk (MEASURED).

| Look | Workspace path under `game/references/` | What it controls | Size and SHA-256 |
|---|---|---|---|
| `UI17-1` clean (M:328) | `game/references/drafts/round-4/clean/Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png` | Kit style: dark iron, warm gold, wear, upper-left light. | 1671 x 941 px; 2283317 B; `d3bcec1eb0ec4af48c7573f1dbca2bb40e9123b4689ef3d8a43cb9b1856d84af` |
| `UI75-1_m1` clean (`shown: true, pass`, M:38,126) | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI75-1_m1 - Clean - 1672x941.webp` | Top strip iron/gold trim for `header.bar:bar` (strip controls and words) and circular gold preview ring weight for `ring.medallion:ring` (strip preview art). | 1672 x 941 px; 285966 B; `c22170b989d9ff8a6afb924a177af6797647cfe902e723e303bd66be803cf535` |
| `UI79-1_m1` clean (`shown: true, pass`, M:126) | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI79-1_m1 - Clean - 1671x941.webp` | Circular gold medal ring profile and rim finish for `ring.medallion:ring` (strip interior art; hollow ring only). | 1671 x 941 px; 450054 B; `6a4faac0b0e8532c40af9b56951e44ba006300ec71f6f5aa8d6829e7ddda1b82` |

Corroboration only (not hard-linked, not an additional pass-in): `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI75-3_m2 - Clean - 852x1846.webp` (`shown: true, pass`, M:38 top strip; 474590 B; SHA-256 `b86228136721424df1689a2492e8238a7c6c6e1d7359e0fed5c0097bc41eb2a2`).

## Never, takes and send back

NEVER (B:20; M:326,332,334–337; C:6; Project Planner's rule): a state word or control/device name in the generator prompt; art or any solid fill inside `ring.medallion:ring`; a letter, number, symbol, heraldry or scratch that looks like writing; a drop shadow, glow, light rays, sparkles, dust or floor on the key colour; tilt, curve, perspective or depth of field; key-colour bleed on an outer or inner rim; a vial in any picture (Project Planner's rule: do not use the vial in any new picture; G21).

TAKES (B:22; M:321,347–362; C:10): One picture at a time. A call that fails or returns no picture is run again and is not a take. Judge each take only by the cutter checks, never by taste: checks 1–3, 6, 7 and 13 for `ring.medallion:ring`; checks 1–8, 11 and 13 for `header.bar:bar`. For a cap/run join failure on `header.bar:bar`, first run a bounded search for eligible cut lines farther into plain metal before repainting (M:359). Two tries the same way at most (LR229). Make take 2 one edit of take 1 that evens only the `407 px` plain middle of the bottom-row plate and changes nothing else in words. Keep every take.

SEND BACK (B:26–30; C:12): per picture and per take, as files in one tar per picture. Send the raw picture exactly as the generator returned it, named `Rouge lite Game - Round 7 Kit K31 Take 1 Raw - <W>x<H>.png` with true returned width, height and take number. Send `K31_t1.txt` for take 1 containing: full words sent, what was handed in, generator and settings, call and return times in Mountain Time (`TZ=America/Boise date`), failed calls, size asked and returned, the key's RGB as measured, the piece count, the piece order as painted (left to right, top to bottom), each piece's measured size, what you saw at 1:1, and one line on what in the words did not work and what you changed. Root files the pictures in the repo; you do not push.
