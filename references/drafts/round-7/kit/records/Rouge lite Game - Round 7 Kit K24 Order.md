UNRESOLVED: M:138 says “painted: cleared, current, open, locked”; M:336 says “Never ask for a pressed, disabled, locked or focused look (LR239).” M:530 also says “The locked map node is a painted piece, with the other three nodes (LR239 (1); G22 accepts it).” Root to settle the prompt before a call; this pack does not settle it.

# K24: Land nodes and panel crest

STATED sources: M = `game/references/kit/KIT-PARTS.md`, revision 3.2; B = `r6/kit/KIT-PILOT-BRIEF.md`. The numbers beside the sources are line numbers. This is an order pack, not a generated picture or a pass.

## Words for the painter

STATED (M:179,326–330): One 1672 x 941 px picture, asked fill 63%, on flat green `#00FF00`. Use “one flat, even colour with no gradient, no texture, no vignette, no floor, no cast shadow, no glow on it.” Keep “at least 48 px of the flat colour between pieces and at the picture's edge; no piece touches another or the edge.”

STATED inventory, not a ruling on the disputed word in the prompt:

- **Nodes** (M:138,179,319): “Level node on a land view, blank face. Four looks: cleared (red wax), current (gold), open (iron and gold), locked (dark iron).” The four nodes go on one picture, side by side so they match. Each is 340 x 340 px, a fixed piece scaled whole; nothing stretches. Pressed and focused are by code. The references show numbers, ticks and padlocks, not paint to keep.
- **Panel crest** (M:53,179): “Wax seal with a laurel spray each side; sits on the top edge of a panel or header.” Paint normal, 1400 x 380 px, a fixed piece scaled whole; nothing stretches.

STATED (M:326,328,332,334–336,341): Hand in UI17-1 clean every time: “match this metal, gold line, rivets and wear; change nothing about the style.” Light from the upper left. “The face is plain, with no letters, numbers, symbols, heraldry or scratches that look like writing.” Use “flat front view, like a scan; edges straight and square to the picture; no tilt, no curve, no perspective, no depth of field” and “no glow, no light rays, no sparkles, no dust; shading stays inside the piece's outline.” Ask for the sizes above; code measures what comes back. These are whole pieces, not plates with a run. PROPOSAL: use the equal size, outline and side-by-side instruction for the node family; do not substitute the generic two-piece dark/gold colours for the four named looks.

## Look pictures to hand in

MEASURED manifest. Each listed file in this folder is a hard link to the present workspace path. The UI17-1 link covers both the standing look and the reference to the top of its box `(48,48,750,632)` (M:53); no crop has been made.

| Look | Present workspace path (link uses the same basename) | Size | SHA-256 |
|---|---|---|---|
| UI17-1 clean; top of the box for crest | `game/references/drafts/round-4/clean/Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png` | 1671 x 941 px; 2283317 bytes | `d3bcec1eb0ec4af48c7573f1dbca2bb40e9123b4689ef3d8a43cb9b1856d84af` |
| UI71-1_m2 | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI71-1_m2 - Clean - 1672x941.webp` | 1672 x 941 px; 413904 bytes | `b6cda2deef06146d72c94683b073e54c640b4b83eb817175d487423da58734f6` |
| UI71-3_m1_c, unqualified clean filename | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI71-3_m1_c - Clean - 794x1741.webp` | 794 x 1741 px; 400954 bytes | `40292e147f0b5159c4ba04f3d2209eb0fa361d18864657ed16a0c8812fb454e4` |
| UI81-3_m2_c | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI81-3_m2_c - Clean - 852x1846.webp` | 852 x 1846 px; 675032 bytes | `7bdac637cc8d8973afbb6cc7dac8e55a7d4c34107f68b1871428d64d1040bd86` |

UNKNOWN / NOT FOUND: the standalone patched pilot crest named in M:53 as “pilot parts.json crest (150,226,702,372).” There is no present path, hash or measured file size for it in this manifest. The top of the clean UI17-1 box is linked above as the other named reference, not as a substitute file claimed to be the patched crest.

## Never, takes and send back

NEVER (B:20; M:326,332,334–336): a letter, number, symbol, heraldry or scratch that looks like writing; an icon; a pressed, disabled, locked or focused look; glow, rays, sparkles, dust; a cast shadow or floor outside a piece; tilt, curve, perspective, depth of field. The specific locked-node wording conflict is at the top; do not make the choice here. No vial in any picture.

TAKES (B:22; M:321,347–362): One picture at a time. A call that fails or returns no picture is run again and is not a take. Judge each take only by the applicable cutter checks, never by taste: key, count, fringe, no writing and measured whole-piece bounds (checks 1–3, 6, 7); keep the attempt history (13). Two tries the same way at most (LR229). If the second fails the same check, do not paint a third the same way: change the method and say so. If the picture returns pieces small or uneven, the order allows splitting the crowded picture in two; record the split and the reason. Keep every take.

SEND BACK (B:26–30): per picture and per take, as files in one tar per picture. Send the raw picture exactly as the generator returned it, named `Rouge lite Game - Round 7 Kit K24 Take 1 Raw - <W>x<H>.png`; use the true returned width and height and the actual take number. Send `K24_t1.txt` for take 1: the full words sent, what was handed in, the generator and settings, the size asked and returned, failed calls and the Mountain Time from `TZ=America/Boise date`. Add your readings and one line on what in the words did not work and what you changed. Root files the pictures in the repo; you do not push.
