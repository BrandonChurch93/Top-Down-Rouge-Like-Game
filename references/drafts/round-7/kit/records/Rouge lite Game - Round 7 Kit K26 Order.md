UNRESOLVED: For the controller and square key caps M:146–152 says “none: no opened picture shows a button prompt; never drawn.” Their exact prior look is UNKNOWN. M:102 shows Ready “only over a filled slot,” not as a separate blank frame.

# K26: Controller and key caps, and the Ready frame

STATED sources: M = `game/references/kit/KIT-PARTS.md`, revision 3.2; B = `r6/kit/KIT-PILOT-BRIEF.md`. The numbers beside the sources are line numbers. This is an order pack, not a generated picture or a pass.

## Words for the painter

STATED (M:180,326–330): One 1672 x 941 px picture, asked fill 54%, on flat magenta `#FF00FF`. Use “one flat, even colour with no gradient, no texture, no vignette, no floor, no cast shadow, no glow on it.” Keep “at least 48 px of the flat colour between pieces and at the picture's edge; no piece touches another or the edge.”

STATED pieces, all painted normal, fixed and scaled whole; nothing stretches (M:102,146–152,180):

| Piece | What to paint | Asked size | By code, not paint |
|---|---|---|---|
| `cap.round:cap` | Round controller face-button cap, blank (M:146) | 300 x 300 px | Letter or shape; pressed and listening |
| `cap.bumper:cap` | Bumper cap, blank (M:147) | 440 x 250 px | Device glyph; pressed and listening |
| `cap.trigger:cap` | Trigger cap, blank (M:148) | 320 x 380 px | Device glyph; pressed and listening |
| `cap.small:cap` | Small oval cap, blank (M:149) | 320 x 220 px | Device glyph; pressed and listening |
| `cap.stick:cap` | Stick-top cap, blank (M:150) | 320 x 320 px | Direction arrows; pressed and listening |
| `cap.dpad:cap` | D-pad cross, blank (M:151) | 320 x 320 px | Lit arm tinted; pressed and listening |
| `key.square:cap` | Keyboard key cap, square, blank (M:152) | 300 x 300 px | Letter; pressed, listening and empty states |
| `frame.ready:frame` | Gold double frame with a corner star that sits over a slot when its item can evolve (M:102) | 400 x 400 px | The word is not painted; the corner star is part of the ordered frame |

STATED (M:326,328,332,334–335,341): Hand in UI17-1 clean every time: “match this metal, gold line, rivets and wear; change nothing about the style.” Light from the upper left. “The face is plain, with no letters, numbers, symbols, heraldry or scratches that look like writing”; for the frame, “the middle of the frame is the same flat colour.” Use “flat front view, like a scan; edges straight and square to the picture; no tilt, no curve, no perspective, no depth of field” and “no glow, no light rays, no sparkles, no dust; shading stays inside the piece's outline.” Ask for the sizes above; code measures what comes back. The Ready frame is a fixed piece, not a sliced border; do not paint the filled slot that happens to show under the frame in the reference (M:102).

## Look pictures to hand in

MEASURED manifest. Each listed file in this folder is a hard link to the present workspace path.

| Look | Present workspace path (link uses the same basename) | Size | SHA-256 |
|---|---|---|---|
| UI17-1 clean, standing style reference | `game/references/drafts/round-4/clean/Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png` | 1671 x 941 px; 2283317 bytes | `d3bcec1eb0ec4af48c7573f1dbca2bb40e9123b4689ef3d8a43cb9b1856d84af` |
| Round 6 UI56-1 take 2, slot with Ready (M:102) | `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI56-1 take 2 - Clean - 852x1846.webp` | 852 x 1846 px; 528522 bytes | `7f767df87f0093fa0f0a542d8c080c7f601fdbda7b020fba471b94b672491fa2` |

STATED no separate reference was named for the controller or square key caps (M:146–152). UNKNOWN: prior appearance of those caps; a blank Ready frame is not supplied by the named view (M:102).

## Never, takes and send back

NEVER (B:20; M:102,326,332,334–336): a letter, number, symbol, heraldry or scratch that looks like writing; an icon; a pressed, disabled, locked, focused or listening look; glow, rays, sparkles, dust; a cast shadow or floor outside a piece; tilt, curve, perspective, depth of field. The ordered corner star belongs to the frame and is not a separate icon or loose sparkle. No vial in any picture.

TAKES (B:22; M:321,347–362): One picture at a time. A call that fails or returns no picture is run again and is not a take. Judge each take only by the applicable cutter checks, never by taste: key, count, fringe, no writing and measured whole-piece bounds (checks 1–3, 6, 7); keep the attempt history (13). Two tries the same way at most (LR229). If the second fails the same check, do not paint a third the same way: change the method and say so. If the picture returns pieces small or uneven, the order allows splitting the crowded picture in two; record the split and the reason. Keep every take.

SEND BACK (B:26–30): per picture and per take, as files in one tar per picture. Send the raw picture exactly as the generator returned it, named `Rouge lite Game - Round 7 Kit K26 Take 1 Raw - <W>x<H>.png`; use the true returned width and height and the actual take number. Send `K26_t1.txt` for take 1: the full words sent, what was handed in, the generator and settings, the size asked and returned, failed calls and the Mountain Time from `TZ=America/Boise date`. Add your readings and one line on what in the words did not work and what you changed. Root files the pictures in the repo; you do not push.
