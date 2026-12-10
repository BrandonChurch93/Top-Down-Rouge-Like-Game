# Recipe: the Knight's Lance's thrust (`fx-lance`)

Kept by effects_painter (Q7, P11 of `work/SAMPLE-MAP.md`, section 3.2: the other three starters). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

The pictures of `original/` were generated, both by the model `gpt_image_2_6_flare` (OpenAI). Generated pictures are in the game by Partner's ruling of Dec 4, 2026 (the hold on whether they may ship ended with it; the rest of Decision 132 stands). Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

## What is here

- `original/t2_lance.png`: the sheet the pieces are cut from since take 2 (Dec 3, 2026, 5:08 AM MT), as the picture tool handed it, bytes untouched (`cmp` against the tool's output; sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/t1_lance.png`: take 1's sheet, untouched, kept as the record of what FX 5 laid (cut by `cut.py` as it stood at 5a1c581a); no piece is made from it now. `original/prompts.json` holds both prompts whole.
- `cut.py`: makes the pieces and paints nothing. The alpha of each pixel is made from the painted light (its brightest channel, the floor of 6 cleared), as the Greatsword's cut has it. The upper streak is parted 540 pixels behind the flare's heart (the column with the most white-hot paint), where the burst's flame ends and the even band begins: in front `thrust-tip`, the burst (painted 641 pixels long and 149 tall, laid 260 long, its height untouched), behind it `thrust-body` (painted 989 long, laid 480 long, its height untouched: the code stretches it to the lane). The lower streak is `after` (painted 1,545 long, laid 480 long). Each lies on a 1024 canvas with its foremost point on the middle row at the canvas's middle.
- `pieces/`: `thrust-tip`, `thrust-body`, `after` and `index.json` (the sheet, its sha256, the boxes and lengths the script found).
- `part.json`: what the pack takes (`npm run art`, /root/sheets_builder's): the frames `thrust-tip`, `thrust-body`, `after`, each with `from`, the tool's untouched file; pack `common` (the weapon is the same in every land); `size`: 149 px stand for `w_lance_lane_width_L` (MEASURED by `cut.py`, `burstPx` of `pieces/index.json`: the burst is 149 px at its tallest, so its outermost paint lies on the lane's edge; the band behind it is 65 px, under half the lane); `anchor` the canvas's middle; `alpha: asis`.
- The code that lays the pieces: `lanceThrust` of `src/world/effects/starters.ts`, joined as `lancePainter(book)` in `src/world/effects/index.ts`; its tests: `tests/world/effects/starters.test.ts`. The proof: `proof/Dusk Knight - The Knight's Lance thrust on the lane of the data beside FX7-1 at the game size - 3944x3382.jpg`, made by `node src/world/effects/dev/still.mjs --starters` and `python3 assets-src/fx-lance/starters_proof.py` (one script for the three starters).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 23,588 bytes): `digitalSourceType` trainedAlgorithmicMedia, version `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "opaque"` were asked; the tool gave 1672x941, RGB, the black ground opaque.
- Take 2: the same tool and model, `aspect_ratio: "16:9"`, `background: "opaque"`; the tool gave 1774x887, RGB. MEASURED on the file: `caBX` present, version `gpt-image-2.6-flare`. The same two pictures passed in, in the same order. Date: Dec 3, 2026, 5:08 AM MT.
- Passed in, in this order: (1) `references/approved/Dusk Knight - Approved - FX4-1 - Steel attack - 1672x941.png` (git blob 20b20372); (2) `references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png` (blob 4462123b). Nothing rejected was passed in.
- Date: Dec 3, 2026, about 4:26 AM MT.

## PICKS

- PICK (`kit/03-METHOD.md` l.107 and l.109; `game-plan/BALANCE-weapons.md` l.125, the Lance's lane): the painted streak is one length; the lane of the data is many (`w_lance_jab_length_L`, `w_lance_couch_length_L`, the evolved 12 L). The point keeps its painted shape and the streak behind it is stretched along the lane by code, so the picture is as long as what hits at every rank. The point's foremost paint lies on the foremost point of the rules' capsule (the lane's far end plus its half width; `src/sim/weapons/knight_lance.ts` l.69 to l.76 tests a capsule).
- PICK (`part.json`, size 149 px to `w_lance_lane_width_L`; the lead's order of Dec 3, 2026, 5:07 AM MT, "the lance's warm burst and width first"): the burst at the point is as wide as the lane that hurts, so a body grazed at the lane's edge near the point is struck by paint. The streak behind the burst stays under half the lane: a lance is thin, and a streak as wide as the lane read as a beam. Take 1 was laid at two thirds of the lane in all its length.
- PICK (`starters.ts`, `LANCE`): the point starts at 0.35 of the lane and is out by 0.3 of the thrust's life (fast, then standing); from 0.55 of the life the thrust thins to 0.3 of its light while the afterimage shows to 0.7; never dark while the hit is live. Laid twice as the Greatsword's cut is (paint at 0.75, then light, added, at 0.3). Every one a share; no length or time of the game is typed.
- PICK (`cut.py`, `TIP_BACK = 540`, `TIP_LEN = 260`): the burst is everything from where its flame begins; it is drawn at about four tenths of its painted length (its height untouched), or the burst alone would be as long as the jab's whole lane. So its flame tongues stand steeper than painted: a burst at the point, not a flame's tail.
- PICK (what the painter reads of its item): the scene lists no item for a weapon's shape yet (CONTRACT 3's `state.shapes`; the lead granted the ask at 4:18 AM MT for SCENE 18). The fields the painter reads are said at the painter in `starters.ts` and asked of the lead for `kit/REQUESTS.md`.

## Takes: 2 made, 2 kept, the second in the place of the first (the tripwire's count: 2 of 12)

| File as asked | Piece | Take | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|
| `original/t1_lance.png` | `thrust-tip`, `thrust-body`, `after` | 1 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `e94c3177f90393563979884a9acccc0ac435a7858d44f8e768eed4c0ef5ca574` | KEPT. First take, so no take before it lacked anything. Looked at whole at its full size (1672x941): two straight streaks, one above the other, each alone in its half; white and pale silver only; a spearhead of light with a four-pointed flare on the upper; separate faint lines on the lower; no letter, no number, no shaft, no ground. |
| `original/t2_lance.png` | `thrust-tip`, `thrust-body`, `after` | 2 | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `78eaaa52d616b343a4e2888c1891fd08af1449510ff69353afc3fcd8a7e6015c` | KEPT, and the pieces are cut from it now. What take 1 lacked: warmth and a burst (FX7-1's lance point is a white-hot heart in gold and orange; take 1 was a cool white and silver streak with a small flare) and width (take 1's light was two thirds of the lane). Another way than take 1: the prompt names the warm burst of Image 2 and asks flame tongues about a white-hot heart and an amber band, and forbids silver-grey. Looked at whole at its full size (1774x887) and in three cuts at 100 percent: two straight streaks, one above the other; a white-hot spearhead heart with a six-pointed flare, golden-orange flame tongues swept back, small gold sparks; an even band of warm white, gold and amber behind; the afterimage separate fine amber lines with glints; no letter, no number, no shaft, no ground, no red. |

## What a fresh eye would fault (no number until the comparison sets exist)

By the kinds of `kit/FAULTS.md`, on the sheet of `proof/` (the piece on the data's shape at the wide window's pixels a L, FX7-1 beside it scaled to the wide window's width, one figure and the same part of FX7-1 at 400 percent). Take 2:

- Reads as another thing: the burst and its band are a saturated orange flame; beside the Fireball's fire it may be taken for fire and not for a Steel lance's strike. FX7-1's point is whiter, with less flame.
- Does not match the approved picture: FX7-1's burst sits on a red lance held by the knight and is short; here there is no lance in the picture (the lance is the rider's painter's) and the band runs the whole lane.
- Covers what must be read: a Boar Raider in the lane is crossed by the orange band for the thrust's life; its outline still shows.
- The burst's flame is drawn at four tenths of its painted length: its tongues stand steeper than a brush would paint them.
- Stretch shows on the long lanes: at the evolved 12 L the band is pulled into long even stripes.
- The first key is a short burst at the rider, part under his body's disc on the proof.
- Not yet seen in the level: the scene lists no item for a weapon's shape, so the proof is a page of this folder's own on a flat ground, the rider a dark disc.
- Cured from take 1: the cool white streak with no burst; the light narrower than the lane at the point.

## The prompt, whole

### `t1_lance.png`

```
Image 1 is an approved effect painting from a hand-painted medieval fantasy top-down game: a knight's steel attack, a silver-white slash with a crisp white-hot leading edge, translucent pale silver streaks and thin bright speed lines. Image 2 shows the same game at the small size things have in play: the mounted knight's lance point glows white-hot where it strikes. Match that painted style exactly: painterly brush strokes, dark outlines on solid things, white and pale silver-grey steel light only.

Draw one wide landscape sheet of exactly 2 separate effect pieces, one above the other, each centred in its own half with wide empty margins, so that neither touches the other or the picture's edge. The background is pure flat black (#000000) everywhere and nothing else: no ground, no knight, no horse, no lance shaft, no weapon, no enemies, no orange sparks, no dust, no text, no letters, no numbers, no labels, no frames, no line between the halves.

Both pieces are seen flat from directly above, like a mark lying on a floor, with no perspective and no tilt, and both are perfectly straight and horizontal, pointing to the right, about five times as long as they are tall.

Upper piece, a lance thrust made of light: a long straight narrow streak of white steel light flying to the right. Its right end is a sharp white-hot point shaped like a slim spearhead, with a small four-pointed white flare on the very tip. Behind the point the streak is a straight even band of translucent pale silver lines that all run exactly left to right, brightest along the middle line, thinning and fading to nothing at the left end. No curve anywhere. No orange, no blue, no gold, no red.

Lower piece, the afterimage of the same thrust a moment later: the same length and place, but faint: only four or five separate fine straight silver-grey lines with gaps between them and a few tiny white glints near the right end; no bright point, no flare.

Each piece glows against the black and its light falls off softly to pure black.
```

### `t2_lance.png`

```
Image 1 is an approved effect painting from a hand-painted medieval fantasy top-down game: a knight's steel attack, a slash of light with a crisp white-hot leading edge, translucent streaks and thin bright speed lines. Image 2 shows the same game at the small size things have in play: where the mounted knight's lance point strikes there is a warm burst, a white-hot heart with golden-orange flame streaming back along the thrust and small gold sparks. Match that painted style and that warm burst exactly: painterly brush strokes, white-hot at the heart, warm gold and orange around it.

Draw one wide landscape sheet of exactly 2 separate effect pieces, one above the other, each centred in its own half with wide empty margins, so that neither touches the other or the picture's edge. The background is pure flat black (#000000) everywhere and nothing else: no ground, no knight, no horse, no lance shaft, no weapon, no enemies, no dust, no smoke, no text, no letters, no numbers, no labels, no frames, no line between the halves.

Both pieces are seen flat from directly above, like a mark lying on a floor, with no perspective and no tilt, and both are perfectly straight and horizontal, pointing to the right, about five times as long as they are tall.

Upper piece, a lance thrust made of warm light: a long straight streak flying to the right. Its right end is a bold warm burst: a white-hot heart shaped like a slim spearhead, wrapped in short golden-orange flame tongues that sweep back to the left, with a bright six-pointed warm white flare on the very tip and a few tiny gold sparks close around it. Behind the burst the streak is a straight even band, as tall as the burst's heart, of translucent lines that all run exactly left to right: warm white along the middle line, pale gold beside it, amber-orange at its two edges, thinning and fading to nothing at the left end. No curve anywhere. No red, no crimson, no pink, no blue, no green, no silver-grey.

Lower piece, the afterimage of the same thrust a moment later: the same length and place, but faint: only four or five separate fine straight lines of dim amber and pale gold with gaps between them and a few tiny warm glints near the right end; no bright heart, no flare, no flame.

Each piece glows against the black and its light falls off softly to pure black.
```

## The tell of WEAPONS 12 is not painted (FX 18), Dec 3, 2026

- WEAPONS 12 27f3970b lists the Lance's lane and the Bulwark's circle as shapes whose `state` is `tell` before the blow. PICK, ordered to be one of two by the lead (2:35 PM MT: "drawn as a tell or not at all"): NOT AT ALL (`src/world/effects/weapons.ts`, `notTell`, on the lines of `knight_lance` and `iron_bulwark`). The plan gives the wind-up a time and no picture (`game-plan/BALANCE-weapons.md` l.125, l.133); a shape on the floor before a blow is danger's language (`game-plan/LEAD-RULINGS.md` l.377, LR290 (1)). To undo: take the wrapper off the two lines.
- No take, no new piece. THE SHEET (`assets-src/fx-rings/pair_proof.py`): `proof/Dusk Knight - The tells of the Lance and the Bulwark are not painted the thrust begins with the blow wide 100 and 400 percent - 2400x1534.jpg` (the Lance on the page's own ride; the Bulwark by `tests/world/effects/weapons.test.ts` alone: no ride of the page carries one).

## The band's near end at the hooves, before and after, Dec 10, 2026 (a seam's cure, no take)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing. A working look under the guard.

1. The cells BEFORE: the tree of the page before the cure checked out and clean; `assets-src/fx-curse/rooted_stills.py <moments of the Lance, land 1 level 1, a window> --replay <its ride> --out <before>` for the four windows. Read the page's name in the job's last line: the page is rebuilt from the tree checked out when the job runs.
2. The cells AFTER: the tree with the cure checked out and clean; the same moments and rides, `--out <after>`.
3. `python3 assets-src/fx-lance/band_near_sheet.py --before <before>[,<before>] --after <after> --before-head <sha> --after-head <sha> --main <sha> --page "<what the two pages are>" --out assets-src/fx-lance/proof`. It breaks where a pair is equal, is not of the same step, tick and cut, is not of the pages named clean, or where a pixel differs outside the rules' lane or further along it than the soft band from its near end (REACH.bandSoft, read by name from src/world/effects/reach.ts).

PICKS: NEAR 104, TIMES 3, SLACK 2.0, LABEL 600, GAP 6 (band_near_sheet.py l.40 to 44).

