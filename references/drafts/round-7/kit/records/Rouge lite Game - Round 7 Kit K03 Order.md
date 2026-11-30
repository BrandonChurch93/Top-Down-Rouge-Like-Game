UNRESOLVED: (1) All five pieces exist in prior references only in screen context with words, marks, a filled bar, or clock numerals (M:39, 75, 80, 139), so isolated blank versions are UNKNOWN; plain-spec PROPOSAL working picks are offered below for root to take or change. (2) `section.strip:iron` and `section.strip:gold` use G22 way 1 (own run mirrored at the middle, check 9), which has not yet been proved in the pilot (N:18, 70; UNKNOWN); a separate working pick for the centre-mirror test vs cap/run joins is offered below.

# K03: Section strips, node badge, boss notch and timer flourish

STATED sources: M = `game/references/kit/KIT-PARTS.md`, revision 3.2; J = `game/references/kit/kit_parts.json`; B = `r6/kit/KIT-PILOT-BRIEF.md`; D = `r6/kit/R32-DELTA.md`; F = `r6/kit/FIRST-PARTS-DIGEST.md`; N = `r6/kit/NEXT-BATCH.md`; C = `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt`. Numbers beside sources are line numbers. Nothing here is Brandon's or Project Planner's rule unless the file and line are quoted; choices of root or the drafter are marked as working picks, not approvals. This is an order pack, not a generated picture or a pass.

## Words for the painter

STATED canvas, key, fill and layout (M:162,326–330; J:84–97; N:23; C:8):
- Canvas: `1672 x 941 px`, asked fill `48%`.
- Key colour: flat magenta `#FF00FF`, chosen because magenta is far from dark iron and warm gold (M:329). Use "one flat, even colour with no gradient, no texture, no vignette, no floor, no cast shadow, no glow on it" (M:329). Nothing on the key, no shadow on the key, pieces not touching.
- Layout (PROPOSAL drafter's working pick, not an approval, following root's >= 48 px single-sheet rule): keep all five pieces on one `1672 x 941 px` picture at their asked sizes so all pieces share one light, with gaps and margins at least `48 px`.
- Layout arithmetic (MEASURED):
  - Row 1 (top): `section.strip:iron` (`1576 x 182 px`); horizontal `48 (left) + 1576 + 48 (right) = 1672 px` (`48 px` margins).
  - Row 2 (middle): `section.strip:gold` (`1576 x 182 px`), aligned directly below Row 1 so both strips share identical width, height, and outline; horizontal `48 (left) + 1576 + 48 (right) = 1672 px` (`48 px` margins).
  - Row 3 (bottom, top-aligned): `node.badge:badge` (`230 x 230 px`), `bar.boss.notch:notch` (`180 x 340 px`), and `timer.flourish:flourish` (`340 x 200 px`) side by side; horizontal `230 (left) + 230 + 231 (gap) + 180 + 231 (gap) + 340 + 230 (right) = 1672 px` (`230 to 231 px` gaps and margins).
  - Vertical across all 3 rows: `59 (top) + 182 (Row 1) + 59 (gap) + 182 (Row 2) + 60 (gap) + 340 (Row 3 max height, bar.boss.notch) + 59 (bottom) = 941 px` (all 4 vertical gaps and margins `59 to 60 px`, >= 48 px).

STATED piece order left to right, top to bottom (C:9; PROPOSAL working pick):
1. `section.strip:iron` (row 1, full width; dark iron strip)
2. `section.strip:gold` (row 2, full width; gold-faced strip, same size and outline as piece 1)
3. `node.badge:badge` (row 3, left; round plate)
4. `bar.boss.notch:notch` (row 3, middle; tall vertical gold tick)
5. `timer.flourish:flourish` (row 3, right; wide horizontal gold ornament)
The look developer must report the order as painted; the cutter takes identity from that order, not from size (C:9).

STATED pieces, sizes and centre ways (verified directly in M:39,75,80,139,162,319,439–440,485,487,514 and J:84–97):

| `kit_parts.json` name | What to paint | Asked size (W x H, exact ratio) | Centre way and run | Checks |
|---|---|---|---|---|
| `section.strip:iron` | Blank dark iron strip with mirrored end caps (M:39,336) | 1576 x 182 px (788:91) | G22 way 1 (`way: 1`): own painted run `1430 px` mirrored at the piece's middle; each end cap about `72 px` (`0.550` of widest use; half needed). Cutter delivers two matching end caps and a `1430 px` plain run. | 1–9, 11, 13 |
| `section.strip:gold` | Blank gold-faced strip with mirrored end caps; same size and outline as `section.strip:iron` (M:39,319,336) | 1576 x 182 px (788:91) | G22 way 1 (`way: 1`): own painted run `1430 px` mirrored at the piece's middle; each end cap about `72 px` (`0.550` of widest use; half needed). Cutter delivers two matching end caps and a `1430 px` plain run. | 1–9, 11, 13 |
| `node.badge:badge` | Blank round plate (mark added by code, M:139) | 230 x 230 px (exact 1:1) | Fixed piece (`way: 0`), scaled whole inside its box; nothing stretches (largest use `66 px` on screen). Cutter delivers the whole piece. | 1–3, 6, 7, 13 |
| `bar.boss.notch:notch` | Tall vertical gold mark (placed over a bar by code, M:75) | 180 x 340 px (exact 9:17) | Fixed piece (`way: 0`), scaled whole inside its box; nothing stretches (largest use `78 px` on screen). Cutter delivers the whole piece. | 1–3, 6, 7, 13 |
| `timer.flourish:flourish` | Wide horizontal gold filigree ornament, painted once (mirrored whole by code, M:80) | 340 x 200 px (exact 17:10) | Fixed piece (`way: 0`), scaled whole inside its box; nothing stretches (largest use `62 px` on screen). Cutter delivers the whole piece. | 1–3, 6, 7, 13 |

STATED Section 6 prompt lines and pilot rules (M:326–336,341,357,359,361; N:77; C:6,10–11; root brief):
- Hand in `UI17-1` clean every time (M:328). Light from the upper left (M:326). Code measures returned bounds and sets slice lines (M:341).
- Root reports that K13a take 3 was the only pilot plate whose check 11 join passed (an edit that evened the plain middle to `1,851 px`, followed by a bounded slice search; `F:14–15` and `D:94–96` stop at earlier K13a takes). Root also reports key colour appearing in the outermost edge row on bright keyed rims.
- For a cap/run join (M:359), first run a bounded search for eligible cut lines farther into plain metal before repainting; the way 1 central mirror check at M:357 is separate from cap/run joins.
- Words sent to the generator (C:6; M:332,336): never include a state word, UI control name, device name, letter, numeral, word, symbol, heraldry, scratch that looks like writing, vial, or extra object.

PROPOSAL, exact Take 1 words to send to the generator (send only the quotation, not the inventory or notes; drafter's working pick):
> "Flat front view, like a scan; edges straight and square to the picture; no tilt, no curve, no perspective, no depth of field. Match the metal, gold line and wear of the clean reference, lit from upper left. One 1672 x 941 px sheet of one flat, even magenta background, pure #FF00FF. Every piece stands alone directly on the flat #FF00FF key with nothing behind or around it — no tile, no plaque, no backing, no frame, and no bar behind any piece — and pure #FF00FF shows right up to each piece's own outline. Explicit gaps and margins: 59 px top margin; 48 px left margin and 48 px right margin on Row 1; 59 px vertical gap between Row 1 and Row 2; 48 px left margin and 48 px right margin on Row 2; 60 px vertical gap between Row 2 and Row 3; on Row 3, 230 px left margin, 231 px horizontal gap between the circle and the tall gold mark, 231 px horizontal gap between the tall gold mark and the wide gold ornament, and 230 px right margin; 59 px bottom margin. Nothing touches. Row 1 (top): one blank dark iron strip, 1576 x 182 px, with mirrored 45-degree chamfered end caps about 72 px wide. Row 2 (middle): one blank gold-faced strip of the exact same 1576 x 182 px size and outline, aligned directly below Row 1, with matching mirrored 45-degree chamfered end caps about 72 px wide. For each strip keep 1430 px of straight plain middle, even tone and straight parallel rim lines end to end, with no rivet, gem, crack, dent, sheen band, fleck or any mark that could be found twice. Row 3 (bottom, left to right, top-aligned): one blank dark circular disc with thin gold trim, 230 x 230 px (exact 1:1 true circle); one standalone tall solid metallic gold vertical mark with pointed bevelled top and bottom tips, 180 x 340 px (exact 9:17 width to height); one standalone wide metallic gold filigree ornament tapering to crisp pointed tips, 340 x 200 px (exact 17:10 width to height). Keep the last two bare silhouettes crisp as shown in the clean references, with no tile, no bar, no numerals and no separate light effect. Keep every outer edge crisp right to the outermost edge row, with no magenta key colour in the metal or gold. All faces are blank: no letters, numerals, words, added symbols, heraldry, scratches that look like writing, vial or extra objects. No shadow, light rays, glow, sparkle, dust, floor, gradient or texture on the key; shading stays inside each piece's outline."

PROPOSAL, exact Take 2 edit (only if a strip still fails check 4, check 9, or check 11 after the first cut and bounded slice search; hand in Take 1 and substitute the row):
> "Even only the plain middle of the [top / second] strip end to end so its tone and rim lines stay even and it has no mark that could be found twice. Change nothing else."
No third take the same way (LR229; M:361; C:10).

UNKNOWNs and PROPOSAL working picks (C:14; drafter's working picks for root to take or change, not approvals):
- UNKNOWN 1 (`section.strip:iron` and `section.strip:gold` blank): `UI62-1` and `UI75-1_m1` show both strips only with heading words (M:39). PROPOSAL: keep the slim iron and gold strip silhouettes and gold trim from `UI62-1` / `UI17-1`, strip all text, and paint mirrored `72 px` end caps around an even `1430 px` plain middle.
- UNKNOWN 2 (`node.badge:badge` blank): `UI71-1_m2` shows the round plate only with an icon/mark inside (M:139). PROPOSAL: paint a `1:1` round dark-iron plate with thin gold rim matching `UI17-1` and a blank interior face.
- UNKNOWN 3 (`bar.boss.notch:notch` standalone): `UI56-1 take 2` and `UI83-1_m2` show the mark only straddling a filled red bar (M:75). PROPOSAL: paint an isolated tall vertical (`180 x 340 px`, exact width to height `9:17`) solid metallic gold mark with crisp edges against `#FF00FF` and no bar behind it.
- UNKNOWN 4 (`timer.flourish:flourish` standalone without glow): `UI65-1_m3` shows the ornament only beside `07:42` on a dark HUD background (M:80). PROPOSAL: paint one isolated horizontal (`340 x 200 px`, exact width to height `17:10`) metallic gold filigree ornament tapering toward one side, crisp against `#FF00FF` with zero glow or sparkle halo.
- UNKNOWN 5 (G22 way 1 central mirror on `section.strip:iron` and `section.strip:gold`): way 1 has not been proved in the pilot (N:18, 70). PROPOSAL: lay and read the central mirror join at the widest use (M:357) and test the cap/run joins separately at the smallest and widest phone uses (M:359); do not infer either pass from the raw cut alone.

## Look pictures to hand in

MEASURED manifest. Hand in only the three linked files in the table below; all three are clean (`shown: true, pass` in `LANDED.json` for Round 6), contain no vial, are hard-linked into `r6/kit/orders/K03/` (never copied), and exist on disk (MEASURED). UNKNOWN: no separate clean cut-out was located in the searched reference tree; use these clean views for their listed areas unless a verified clean cut-out is found.

| Look | Workspace path under `game/references/` | What it controls | Size and SHA-256 |
|---|---|---|---|
| `UI17-1` clean (M:328) | `game/references/drafts/round-4/clean/Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png` | Kit style: dark iron, gold line, rivets, wear, upper-left light. | 1671 x 941 px; 2283317 B; `d3bcec1eb0ec4af48c7573f1dbca2bb40e9123b4689ef3d8a43cb9b1856d84af` |
| `UI62-1` clean (`shown: true, pass`, M:39) | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI62-1 - Clean - 852x1846.webp` | Both `section.strip:gold` (GOLD header) and `section.strip:iron` (Damage by weapon) strip looks; strip all words. | 852 x 1846 px; 381936 B; `7301fa2073fccf9c83863490f387e0047773c0c2345f206b283baeb9c3e21008` |
| `UI65-1_m3` clean (`shown: true, pass`, M:80) | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI65-1_m3 - Clean - 1671x941.webp` | Shape and gold weight of `timer.flourish:flourish` beside `07:42`; strip numerals and any glow. | 1671 x 941 px; 514812 B; `97ee23abf9ca2acd8c0dbba200f59e541fa45d5cd0783ecfe5d20fa340297eca` |

Corroboration only (not hard-linked, not additional pass-ins; all verified on disk and `shown: true, pass` in `LANDED.json`):
- `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI75-1_m1 - Clean - 1672x941.webp` (M:39 alternate `section.strip`; 285966 B; SHA-256 `c22170b989d9ff8a6afb924a177af6797647cfe902e723e303bd66be803cf535`).
- `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI56-1 take 2 - Clean - 852x1846.webp` (M:75 `bar.boss.notch` on top bar; 528522 B; SHA-256 `7f767df87f0093fa0f0a542d8c080c7f601fdbda7b020fba471b94b672491fa2`).
- `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI83-1_m2 - Clean - 852x1846.webp` (M:75 alternate `bar.boss.notch`; 527476 B; SHA-256 `ac8ded945ed886fd5824eeeee303a5857aefda9db94bd970b8bfe72754f04b64`).
- `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI71-1_m2 - Clean - 1672x941.webp` (M:139 `node.badge` round plate; 413904 B; SHA-256 `b6cda2deef06146d72c94683b073e54c640b4b83eb817175d487423da58734f6`).

## Never, takes and send back

NEVER (B:20; M:326,332,334–336; C:6; Project Planner's rule): a state word or control/device name in the generator prompt; a letter, number, symbol, heraldry or scratch that looks like writing; an icon; a pressed, disabled, locked or focused look; a drop shadow, glow, light rays, sparkles, dust or floor on the key colour; tilt, curve, perspective or depth of field; key-colour bleed on a bright gold rim; a vial in any picture (Project Planner's rule: do not use the vial in any new picture; G21).

TAKES (B:22; M:321,347–362; C:10): One picture at a time. A call that fails or returns no picture is run again and is not a take. Judge each take only by the cutter checks, never by taste: checks 1–9, 11 and 13 for `section.strip:iron` and `section.strip:gold`; checks 1–3, 6, 7 and 13 for `node.badge:badge`, `bar.boss.notch:notch` and `timer.flourish:flourish`. For a cap/run join, run a bounded cut-line search before repainting (M:359); check the way 1 central mirror separately at widest use (M:357). Two tries the same way at most (LR229). For the two run strips, make take 2 one edit of take 1 that evens the plain middle of the named strip and changes nothing else in words. Keep every take.

SEND BACK (B:26–30; C:12): per picture and per take, as files in one tar per picture. Send the raw picture exactly as the generator returned it, named `Rouge lite Game - Round 7 Kit K03 Take 1 Raw - <W>x<H>.png` with true returned width, height and take number. Send `K03_t1.txt` for take 1 containing: full words sent, what was handed in, generator and settings, call and return times in Mountain Time (`TZ=America/Boise date`), failed calls, size asked and returned, the key's RGB as measured, the piece count, the piece order as painted (left to right, top to bottom), each piece's measured size, what you saw at 1:1, and one line on what in the words did not work and what you changed. Root files the pictures in the repo; you do not push.

## Review taken (against r6/kit/orders/K03/REVIEW-by-painter_cd.md)

- Taken (all 5 rows): replaced rounded `0.53:1` with exact `9:17` for `bar.boss.notch:notch` and exact `17:10` for `timer.flourish:flourish` (row 7); added fenced send-only Take 1 quotation, broadened "red vial" to "a vial" per Project Planner's rule, and replaced the invented dark outline on gold pieces with crisp outer edges and no magenta key bleed (row 8); attributed the K13a take 3 pass explicitly to root rather than `F`/`D`, placed the bounded cut-line search before repainting (M:359), kept the way 1 mirror test (M:357) distinct, and added a fenced row-specific Take 2 edit quotation without verdict words (row 9); added UNKNOWN 5 with a separate working pick for the way 1 central mirror test vs cap/run joins (row 10); separated the four unlinked corroboration files out of the pass-in table so only the three hard-linked pass-ins appear in the table, and narrowed the cut-out note to "no separate clean cut-out was located in the searched reference tree" with a fallback to use a verified clean cut-out if found (row 11).
- Already met: 48 px single-sheet layout arithmetic, verified hashes/links, look-dev return fields, and working-pick attributions.
- Not taken: none.

## K30 take 1 mending note

Updated the Take 1 quotation for K30 take 1 findings: (a) stated explicitly that every piece stands alone directly on `#FF00FF` with no tile, plaque, backing, frame, or bar behind or around it and key showing right up to its outline; (b) named all end/corner geometries explicitly (45-degree chamfered end caps on the strips, true circular disc, pointed bevelled tips on the vertical mark, pointed tapered tips on the filigree ornament); (c) stated every row-to-row, column-to-column, and outer-edge gap explicitly (`48 px` Row 1/2 side margins; `59/59/60/59 px` vertical margins and row gaps; `230/231/231/230 px` Row 3 horizontal margins and gaps).
