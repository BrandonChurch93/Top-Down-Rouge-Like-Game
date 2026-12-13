# Recipe: the Crossbowman's quarrel in flight, a painted piece (`fx-quarrel`)

Kept by effects_painter (Q7). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). ONE take, by the lead's ruling of Dec 5, 2026, 4:27 AM MT on the sheet of O1398 ("THE PLAN'S LINE STANDS: the missile is PAINTED and the code lays two lines and a tail round it (game-plan/BALANCE-feel.md l.201) ... ONE take of fx-quarrel: the quarrel of approved FX6-1_m2 as a painted piece in its own colours (shaft, iron head, vanes), no longer than shot_body_max_len_L, laid inside your two lines and tail as built"). A WORKING PICTURE: Brandon has not seen it. IN THE GAME: NO. It is read by the dev page alone (`src/world/effects/dev/quarrel.ts`); the scene's seams for a shot are asked (kit/REQUESTS.md, by the lead) and the pack is the sheets builder's to commit.

## What it is for

The missile of an enemy's shot (`game-plan/BALANCE-feel.md` l.196 to l.216): the Crossbowman's quarrel first (`game-plan/ENEMIES-behaviours.md`, W3). The code lays the two rim lines and the tail round it; the piece carries no danger colour of its own.

## What is here

- `original/t1_quarrel.png`: the picture as the tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: cuts the piece by its alpha (the haze of alpha 1 to 11 left out), writes `pieces/quarrel.png`, its filled mask `pieces/quarrel-mask.png` (white where the piece is painted; the code's lines are laid with it) and `pieces/index.json` with what it measured.
- `part.json`: the part for the packer. Its length stands for the setting `shot_body_max_len_L`, read by name; no size is typed.
- `sheet_proof.py` and `proof/`: the sheets of O1398 and what was measured on their stills.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (C2PA, 21,815 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "transparent"` were asked; the tool gave 2172x724, RGBA.
- Passed in: `references/approved/Dusk Knight - Approved - FX6-1_m2 - Danger mark the bolt moment 2 of 3 - 1672x941.png` (git blob 8e655ba8), whole. Nothing rejected was passed in.
- The skills `media` and `user:reference-derby` were loaded before the take.
- Date: Dec 5, 2026, about 4:31 AM MT.

## Takes: 1 made, 1 kept (the tripwire of 12: 1)

| Take | File | sha256 | Bytes | Size | Kept | Why |
|---|---|---|---|---|---|---|
| 1 | `original/t1_quarrel.png` | `bcbe823a1b5275d6ff5ee09ba7439c17ee0a5787a2fb7db230872222fb51a843` | 674,567 | 2172x724 RGBA | YES | one quarrel alone, level, point to the right: wood shaft, grey iron leaf head, two tan feather vanes, a dark painted outline; no letter, no number, no glow, no pink |

## What was measured on the take

- The danger colour (`research/round6/tools/danger_check.py`): 315,430 px of body, 0 in the danger window, 0.000 percent: PASS.
- Alpha: the body stands at 236 to 254 (so `part.json` says `alpha: clean`); a haze of alpha 1 to 11 round it, 18,861 px, is left out by `cut.py`.
- `cut.py`: the quarrel is 1999 px long (that length stands for `shot_body_max_len_L`); its breadth is 331 px at the vanes (0.1656 of its length), 87 px at the shaft (0.0435) and 284 px at the head (0.1421); the piece is 2017x362.
- So the quarrel is SLIM beside the plan's disk: see THE FIT in `work/reports/effects_painter.md` and on the sheet.

## What a fresh eye would fault (the kinds of kit/FAULTS.md)

- blurry where it should be sharp: at the size it is drawn the shaft is under two pixels thick in the wide window; the grain, the ridge and the barbs of the take are not seen.
- one thing reads as another: at 100 percent the head and the vanes are a few pixels each; without the code's lines the piece is a dark dash.
- does not match the approved picture: FX6-1_m2's bolt is seen at a slant and far larger in its frame; this one is flat from above.

## The prompt, whole

`t1_quarrel.png`:

```
Image 1 is an approved painting from a hand-painted medieval fantasy top-down game; in it a crossbow bolt flies across grass. Use image 1 only for its painted style and for the form of the bolt (shaft, broad iron head, feather vanes). Ignore its pink and crimson glow, its pink rim and its red streak completely: none of that is wanted.

Draw exactly one object, alone: a single heavy crossbow quarrel (a short, stout war bolt), lying perfectly level and pointing to the right, seen flat from directly above with no perspective and no tilt, centred, filling about three quarters of the picture's width, on a fully transparent background. The picture is a wide landscape. Nothing else is in it: no crossbow, no hand, no ground, no grass, no shadow, no glow, no trail, no motion streak, no sparks, no text, no letters, no numbers, no symbols, no frame.

The quarrel, with its tail on the left and its point on the right:
- a short thick straight shaft of dark seasoned wood, about one sixth as thick as the quarrel is long, with a few painted grain strokes and a soft highlight along its upper edge;
- at the right a broad, heavy, leaf-shaped head of forged grey iron with a sharp point, a raised middle ridge, a bright worn edge and small dark hammer marks; it is about one third of the quarrel's length and nearly twice as broad as the shaft, and joins the shaft by a short iron socket;
- at the left two broad vanes of stiff tan-brown feather, one above and one below the shaft, mirror images of each other, each a long low swept-back triangle with painted barbs; together they cover the rear third of the quarrel and are as broad as the head; a short dark nock at the very end.
The whole quarrel is about three times as long as it is broad at its widest, and it is symmetrical about its long axis.

Painted in the style of image 1: painterly brush strokes, rich colour, crisp readable shapes, a thin dark brown-black painted outline round the whole object, lit softly and evenly from above. Its colours are dark wood brown, grey iron and tan feather only. No red, no crimson, no magenta, no pink and no purple anywhere, and no glow of any colour.
```

## The part waits (Dec 5, 2026, 5:09 AM MT)

- The packer's file is kept as `part.waits.json`, not `part.json`: the packer reads `part.json` alone, and with it `tests/world/sheets/held.test.ts` is red against the committed packs (MEASURED: six faults, "the source assets-src/fx-quarrel/part.json is not in pack.json; run npm run art" and five like it) until the sheets builder packs the part. The packs of the game are the sheets builder's to commit, and nothing of the quarrel is in the game before the scene's seams for a shot land. With the file renamed: `held.test.ts` and `pack.test.ts`, 23 passed (MEASURED).
- To make the sheets' pack (a trial pack outside the repository): copy the file to `part.json` in a side tree and run the packer there.
- It is renamed to `part.json` in the rev that lays the quarrel in the game, with the sheets builder's count of land 1's room after it.

## The stout round: takes 2 to 4 (Dec 5, 2026, 5:12 AM MT; the tripwire of 12: 4)

By the lead's ruling of Dec 5, 2026, 5:11 AM MT on the sheet of the painted quarrel ("ONE MORE ROUND OF TAKES, three at most of your twelve, by 5:55 AM: a STOUT quarrel, as a crossbow's bolt is: the shaft about 0.05 L across, a broad four-sided iron head about 0.12 L across, two tall vanes about 0.12 L across at the tail, 0.50 L long at most ... the fit holds with NO ring at mid-shaft: measure it"). Three takes, made at once, each with `model: "gpt_image_2_6_flare"` named in the call, `aspect_ratio: "16:9"`, `background: "transparent"`. MEASURED on each file's own `caBX` block: `gpt-image-2.6-flare`. Passed in: approved FX6-1_m2 (whole) in all three; take 3 also `original/t1_quarrel.png` (this folder's own kept take, to be painted stouter). Nothing rejected was passed in. WORKING PICTURES: Brandon has not seen them. IN THE GAME: NO.

| Take | File | sha256 | Bytes | Size | Breadth of its length: vanes / shaft / head (MEASURED, alpha over half) | Kept | Why |
|---|---|---|---|---|---|---|---|
| 2 | `original/t2_quarrel_stout.png` | `36ebe726e5caf2d556e553130101614bcfb322b4bbc14b0820dfaa1c04986c00` | 826,185 | 2061x763 RGBA | 0.2584 / 0.058 / 0.165 | NO | the vanes far broader than the head (a club more than a bolt), the shaft still slim |
| 3 | `original/t3_quarrel_stout.png` | `ed1c003e3a27e7c8e3953da162d31656bf2dc392bf27947e237d39d9b8756d04` | 1,499,591 | 2048x768 RGBA | 0.2451 / 0.0691 / 0.1956 | YES, for the sheet | the stoutest of the round: thick shaft, a squat four-sided head with square shoulders, tall vanes |
| 4 | `original/t4_quarrel_stout.png` | `620daa6950813fc33e58dbdc3a314bcd90f736356a38214de49cbfbb6b28cad3` | 712,352 | 2172x724 RGBA | 0.212 / 0.051 / 0.14 | NO | the slimmest of the round: its head no broader than take 1's |

- The lead asked, of the length: shaft 0.10, head 0.24, vanes 0.24 (0.05, 0.12 and 0.12 L of 0.50 L). Take 1 stands at 0.166 / 0.044 / 0.142. No take reached the asked shaft or head; take 3 is nearest.
- The danger colour (`research/round6/tools/danger_check.py`): take 2: 418,988 px of body, 0 in the window; take 3: 463,663 px, 0; take 4: 356,617 px, 0. PASS, all three.
- `python3 assets-src/fx-quarrel/cut.py stout` cuts take 3 into `pieces/quarrel-stout.png` and `pieces/quarrel-stout-mask.png` (1956x506; the quarrel 1938 px long, that length standing for `shot_body_max_len_L`), writes `pieces/index-stout.json` and `part-stout.waits.json` (a part `fx-quarrel-stout` for the sheets' own trial pack; the packer does not read it in the repository).
- The sheet and its measures: `stout_proof.py`, `proof/quarrel-stout-measured.json`, `proof/Dusk Knight - O1398 STOUT quarrel beside fitted and the code arrow, palest and darkest floor, four windows at 100 and a row at 300 percent - main 739c642a - 2800x1032.png`.
- What a fresh eye would fault (kit/FAULTS.md): one thing reads as another (at 100 percent, in its two lines, the stout quarrel is a pink club, its tail broader than its head; no arrow); blurry where it should be sharp (head and vanes are a few pixels each; the facets and barbs are lost).

### The prompts of the stout round, whole

`t2_quarrel_stout.png`:

```
Image 1 is an approved painting from a hand-painted medieval fantasy top-down game; in it a crossbow bolt flies across grass. Use image 1 only for its painted style. Ignore its pink and crimson glow, its pink rim and its red streak completely: none of that is wanted. Do not copy the slim proportions of its bolt.

Draw exactly one object, alone: a single STOUT crossbow bolt (a short, thick, heavy war quarrel with chunky, exaggerated game-piece proportions), lying perfectly level and pointing to the right, seen flat from directly above with no perspective and no tilt, centred, filling about three quarters of the picture's width, on a fully transparent background. The picture is a wide landscape. Nothing else is in it: no crossbow, no hand, no ground, no grass, no shadow, no glow, no trail, no motion streak, no sparks, no text, no letters, no numbers, no symbols, no frame.

Its proportions matter most. The whole bolt is only about four times as long as it is broad at its widest. It must read as an arrow shape even when shrunk to the size of a fingernail:
- THE SHAFT: a short, very thick, straight bar of dark seasoned wood, one tenth as thick as the whole bolt is long (as thick as a broom handle, never a thin stick), the same thickness along its whole length, with a few painted grain strokes and a soft highlight along its upper edge;
- THE HEAD, at the right: a broad, heavy, four-sided head of forged grey iron, a squat pyramid seen from above as a wide triangle with four flat facets meeting at a raised middle ridge; at its rear its two square shoulders step out sharply from the shaft, so the head is almost two and a half times as broad as the shaft (about one quarter of the bolt's length across); it is about one quarter of the bolt's length long and ends in a sharp point; a bright worn edge and small dark hammer marks;
- THE VANES, at the left: two tall, stiff vanes of tan-brown feather, one above and one below the shaft, mirror images of each other, each standing out from the shaft as far as the head's shoulders do, so the tail is exactly as broad as the head; each is a tall swept-back triangle with a straight rear edge and painted barbs, about one quarter of the bolt's length long; a short dark nock at the very end.
The middle of the bolt, between vanes and head, shows the thick bare shaft. The bolt is symmetrical about its long axis.

Painted in the style of image 1: painterly brush strokes, rich colour, crisp readable shapes, a thin dark brown-black painted outline round the whole object, lit softly and evenly from above. Its colours are dark wood brown, grey iron and tan feather only. No red, no crimson, no magenta, no pink and no purple anywhere, and no glow of any colour.
```

`t3_quarrel_stout.png`:

```
Image 1 is an approved painting from a hand-painted medieval fantasy top-down game; in it a crossbow bolt flies across grass. Use image 1 only for its painted style. Ignore its pink and crimson glow, its pink rim and its red streak completely: none of that is wanted. Do not copy the slim proportions of its bolt.

Image 2 is a quarrel painted earlier for the same game. It is far too slim: its shaft is a needle. Paint it again as a STOUT crossbow bolt with the same painted look, the same colours and the same pose (perfectly level, pointing to the right, seen flat from directly above, centred), but with every part much thicker:
- the wooden shaft two and a half times as thick as in image 2: one tenth as thick as the whole bolt is long, a thick straight bar of the same thickness along its whole length;
- the iron head broader and blunter: a squat four-sided head, seen from above as a wide triangle with four flat facets and a raised middle ridge, its two square shoulders stepping out sharply from the shaft, about one quarter of the bolt's length across and one quarter of its length long, sharp at the point;
- the two feather vanes taller: each standing out from the shaft as far as the head's shoulders, so the tail is as broad as the head, each a tall swept-back triangle about one quarter of the bolt's length long, with a short dark nock at the end.
The whole bolt is only about four times as long as it is broad at its widest, fills about three quarters of the picture's width, and is symmetrical about its long axis. It must read as an arrow shape even when shrunk to the size of a fingernail.

Exactly one object, alone, on a fully transparent background. The picture is a wide landscape. Nothing else is in it: no crossbow, no hand, no ground, no grass, no shadow, no glow, no trail, no motion streak, no sparks, no text, no letters, no numbers, no symbols, no frame.

Painted in the style of image 1: painterly brush strokes, rich colour, crisp readable shapes, a thin dark brown-black painted outline round the whole object, lit softly and evenly from above. Its colours are dark wood brown, grey iron and tan feather only. No red, no crimson, no magenta, no pink and no purple anywhere, and no glow of any colour.
```

`t4_quarrel_stout.png`:

```
Image 1 is an approved painting from a hand-painted medieval fantasy top-down game; in it a crossbow bolt flies across grass. Use image 1 only for its painted style. Ignore its pink and crimson glow, its pink rim and its red streak completely: none of that is wanted. Do not copy the slim proportions of its bolt.

Draw exactly one object, alone: a chunky crossbow quarrel as a bold game piece, lying perfectly level and pointing to the right, seen flat from directly above with no perspective and no tilt, centred, filling about three quarters of the picture's width, on a fully transparent background. The picture is a wide landscape. Nothing else is in it: no crossbow, no hand, no ground, no grass, no shadow, no glow, no trail, no motion streak, no sparks, no text, no letters, no numbers, no symbols, no frame.

Think of the bold silhouette of an arrow on a road sign, made of wood, iron and feather: a thick bar with a broad arrowhead at one end and two tall fins at the other. Measured against the bolt's whole length taken as 100 parts:
- the wooden shaft is 10 parts thick everywhere: a thick, straight, dark seasoned wood bar with painted grain and a soft highlight along its upper edge;
- the forged grey iron head at the right is 24 parts across at its square rear shoulders and 26 parts long: a heavy four-sided bodkin, a squat pyramid whose four flat facets meet at a raised ridge, with a sharp point, a bright worn edge and dark hammer marks; the shoulders stand out 7 parts beyond the shaft on each side, with a clear step;
- the two tan-brown feather vanes at the left, one above and one below the shaft, mirror images, each stand 7 parts out from the shaft, so the tail is 24 parts across like the head; each is 26 parts long, a tall swept-back triangle with a straight upright rear edge and painted barbs; a short dark nock ends the shaft;
- between vanes and head about 45 parts of thick bare shaft show.
The whole is about four times as long as it is broad and symmetrical about its long axis.

Painted in the style of image 1: painterly brush strokes, rich colour, crisp readable shapes, a thin dark brown-black painted outline round the whole object, lit softly and evenly from above. Its colours are dark wood brown, grey iron and tan feather only. No red, no crimson, no magenta, no pink and no purple anywhere, and no glow of any colour.
```

## The stout round DROPPED (the lead, Dec 5, 2026, 5:45 AM MT)

"FITTED STANDS, by the rule I gave: the stout one is not plainly better. FX 36 takes fitted. The stout takes t2, t3, t4 are dropped; nothing of them goes into a pack." The three files stay under `original/` (bytes untouched, their rows in ASSETS.md and a note row after them). Removed from this folder at 5:50 AM MT: `pieces/quarrel-stout.png`, `pieces/quarrel-stout-mask.png`, `pieces/index-stout.json`, `part-stout.waits.json` (`python3 cut.py stout` makes them again; `stout_proof.py` is the record of the mailed sheet and needs them in a trial pack). The dev painter's looks `stout` and `stoutfitted` fall back to the code arrow where the pack holds no such piece.

## The paint inside the code arrow's lines: a sheet (the lead, Dec 5, 2026, 5:45 AM MT)

"YES, a sheet first ...: the painted quarrel laid INSIDE the code arrow's own two lines, the grey fill giving way to the paint, the lines keeping the arrow's corners. No take." Look `arrowed` of `src/world/effects/dev/quarrel.ts` (the kept slim piece of take 1 at its true size over the arrow's own dark paint; `arrowedwide`: the piece's breadth grown to the arrow's, measured, not shown). `arrowed_proof.py` makes the sheet and `proof/quarrel-arrowed-measured.json`. No new take, no new piece, no byte of any pack.

## In the game: arrowed (the lead, Dec 5, 2026, 6:15 AM MT)

"YES, build arrowed. Why: it reads as an arrow where fitted reads as a pill; it keeps the paint inside the two lines and free of danger colour; the fit and the gauge pass in the four windows ... Built in your own part with what the scene hands a shot today." No take. Written Dec 5, 2026, 6:43 AM MT.

- The painter stands in `src/world/effects/shots.ts` (it stood as `src/world/effects/dev/quarrel.ts`, which now hands its names on); `shotPainter` is named by `src/world/effects/index.ts` for the kind `shot`.
- `part.json` (it waited as `part.waits.json`) holds ONE frame, `quarrel` (`pieces/quarrel.png`, cut from take 1 by `cut.py`). `pieces/quarrel-mask.png` stays in the folder and is in no pack: the outline that hugged the piece (looks `hugged`, `fitted`) is not the game's.
- The sheets' builder's count with that one frame (its mail of Dec 5, 2026, 6:42 AM MT, MEASURED by its packer on its tree of main 5c604899): the common pack 231 frames (230 before), one sheet 2048x1692, 13,860,864 bytes of picture memory, 0 bytes more; the sheet's file 3,736 bytes more; the ledger 279.3 MB of 300, unmoved; land 1's pack untouched.
- `sheet_proof.py` and `arrowed_proof.py` read the arrow's length and paints from `src/world/effects/shots.ts` now (one path each; no sheet was made again).

## ADDED: the tail of a bolt of several pieces, a sheet and a film (the lead, Dec 6, 2026, 3:19 and 3:38 PM MT)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

"NEXT as you say: the bolt of several pieces, red first." and "Next as you say: the sheet of the bolt of several pieces." No take. Written Dec 6, 2026, 4:07 PM MT (clock read 4:07:21 PM).

- THE BUILD (`src/world/effects/shots.ts`, 86450f72, red first at c3a6d4fb and 6506e7bc): where the shot's item carries `boltPath` and `flown` (the contract's 1a9e8d12, the scene's 2533cafe), the tail is walked back along the listed line from the length flown; a joint of up to `QUARREL.tailTurnMost` is turned by one round part about the bend's inner corner; over it the straight parts stand as they are. With no list the tail is main's, pixel for pixel.
- THE STAND-IN (`src/world/effects/dev/dev.ts`, `quarrelsHere(points, { bolt })`; in no game): no main lists a bolt of several pieces yet, so the dev page hands the game's own painter of the kind `shot` the item the scene will list. Its lengths and bends are the page's own; its breadth is card M1's by name; its marks are this tree's (each piece a lane of its own), NOT the one mark of MARKS 72.
- THE STILLS (not committed; thrown away once measured): `node src/world/effects/dev/still.mjs --windows wide --level <1.5|1.1> --zoom 0.75 --out <out> --bolt 300 --boltat <dx,dy> --boltways <a,b,c> --boltlongs <l,m,n> --boltflown <f,g,...> --packed out/work/pack_t53/assets` writes for each length flown the stills `after` (with the list), `before` (without it), `bare` (no tail's twin: the missile alone), `none` (no shot), `over` and `overBare` (every piece's mark laid, the shot over them and the marks alone). Line A: `--boltat -5.5,-3.5 --boltways 0.12,-0.5,1.3 --boltlongs 3,2.2,2.4 --boltflown 3.1,3.3,3.45,3.6,3.75,5.3,5.5,5.65,5.8,5.95` (levels 1.5 and 1.1). Line B: `--boltat -4.5,-4.2 --boltways 0.3,2.3,0.03 --boltlongs 2.5,2,2 --boltflown 2.6,2.8,2.95,3.1,3.25,4.6,4.8,4.95,5.1,5.25` (level 1.5). The pack `out/work/pack_t53/assets` holds land 1's and the common pack of T53's first head 1d699623, read by gh api.
- THE SHEET: `python3 assets-src/fx-quarrel/bolt_sheet.py 7e5612b0fc7f53c9d56addfdd78797b7e3e184ee <the marks painter's read-through.mjs of 8be4552e> "line A=<out>:the palest paving" "line B=<out>:the palest paving" "line A again=<out>:the darkest floor"` proves the stills differ before it lays a page and dies where a claim does not hold; it writes `proof/bolt-pieces-measures.json` and three pages, `proof/Dusk Knight - The tail of a bolt of several pieces, before beside after, <line>, <floor>, computer, 100 and 300 percent - main 7e5612b0 - 2592x<2892|2890|2882>.png`. My faults stand in `faults/bolt-pieces.txt` and on each page.
- HOW THE TAIL IS READ FROM THE DRAWN PICTURE: a pixel is the tail's where it is a blend of its twin with no shot toward the palette's core colour (read by name from src/data), at a strength of 0.04 or more and within 14 of such a blend; the missile's own box is left out; ground nearer than 90 to the core colour is not counted.
- MEASURED by the script on the 30 sets of stills (the computer 1920x1080, 106.67 px a L, tick 300, seed 20261202; line A bends 35.5 and 103.1 degrees, line B 114.6 and 130.1 degrees, the last over the most and not turned): AFTER differs from BEFORE in 75 to 795 px while a joint lies between the tail's far end and the head, and is EQUAL pixel for pixel where the tail lies whole on the head's piece. The tail's paint farthest from the laid line: AFTER 5.5 to 7.95 px (a straight tail's half breadth 7.2 to 7.4 px), BEFORE 7.2 to 58.7 px while across a joint (the least where only the tail's far end is past the joint). The mean to one side of the line (0 wanted): straight -0.06 to +0.05 px; across a joint mostly within 0.9 px, the worst +2.25 px (103 degrees, 5.5 L), +1.54 px (114.6 degrees, 2.8 L), -2.16 px (130 degrees, 4.8 L), each where the bend lies half under the missile. Strength along the tail's middle 0.09 to 0.50 on 28 of the 30 (the first piece by the plan 0.567; the least is the far end's own: no hole); the two others are the next two lines. Painted twice at the bend NOT turned (130 degrees, 4.95 L): 0.60. Stronger than 0.61 anywhere: 4 of the 30 stills (line A at 3.3, 3.6 and 5.95 L, line A again at 5.8 L), 0.64 to 0.72, in BEFORE and AFTER alike to 0.001 (single pixels where two of the tail's pieces share an edge: main's, not this build's); on line A at 3.3 L one of them lies on the middle line itself. 0 pixels of the tail in the palette's rim or bright colour. The marks painter's count of the marks' edge read through the shot (this tree's lanes): 98.7 to 100.0, the longest unread run 0.0: PASS on all 30.
- THE FILM (not committed; mailed): the same command with `--boltfilm 1.6,7.2` in place of `--boltflown` writes one picture a tick of the rules of `after` and of `before`, the head flown at the step of the page's stand-in flights (the Skirmisher's bolt by name, 0.128 L a tick: the speed of a bolt of several pieces is on no main); 44 pictures each of line A, level 1.5. Set side by side (a cut 960x1080 of each at its own pixels, x from 190) by ffmpeg, true speed three times then a quarter twice, libx264 in two passes at 2400k, bt709 written and named: `Dusk Knight - The tail of a bolt of several pieces, before beside after, line A on the palest paving, true speed three times then a quarter twice, computer - main 7e5612b0 - 1920x1080.mp4`, 2,419,856 B, 8.03 s. MEASURED on its pictures: AFTER differs from BEFORE on 6 pictures at the first joint and 5 at the second, on no other.
- NOT RUN: the iPad, the upright phone, the sideways phone; the one mark of MARKS 72 under the tail; a bolt listed by the scene.

## ADDED: a bolt of the Tracking Burst over the next line's mark, tick by tick (e-bolt-mark of the look sample's list, the keeper's row O1612)

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.

No take; nothing of the game moved. Written Dec 11, 2026, 7:16 PM MT (clock read).

- THE QUESTION (the lead, Dec 5: it stays on the look list): does a bolt of the Brigand Quarrelmaster's Tracking Burst keep its outline where it flies over the mark of the line after it? By the plan (game-plan/BALANCE-feel.md l.200) a shot carries a dark rim and a bright line round it; a mark's edge carries the same two colours.
- THE STILLS (not committed; removed once the leaf was made): on the clean tree of bbc46171 over main c8fa7029, the dev page's own rider on Borderland Keep level 4, seed 20261202, the computer 1920x1080 (80 px a L). `node src/world/effects/dev/still.mjs --windows wide --packed public/assets --level 1.4 --shotscan 600,30000 --out <scan>` names the burst (missiles 186, 187, 188, first live at ticks 13074, 13104, 13134); then `--level 1.4 --slowed 13072..13083,13102..13113,13132..13143 --bareonly --noshots --out <stills>`: 72 stills, each tick `bare` (the game as it is) and `noshots` (the page leaves the missile out, and the mark of its own line goes with it; the other lines' marks stay).
- THE LEAF: `python3 assets-src/fx-quarrel/bolt_mark_strip.py --dir <stills under out/work> --main c8fa7029d88c70e47457b27133c6221084672c38 --faults "<my list>"` (`--look` makes a trial leaf beside the stills and writes nothing here). It dies where a proof fails. `proof/Dusk Knight - A bolt of the Tracking Burst over the next lines mark, every tick, with the shot and without, Borderland Keep level 4 from tick 13072, the computer, the page of bbc46171 - main c8fa7029 - 3530x2659.png` (2,095,763 B); `proof/bolt-mark-wide-bbc46171.measures.json`.
- HOW THE BOLT IS READ FROM THE DRAWN PICTURE (never from the state): near the ground point the page states, the pixels of the head's colour (shots.ts, QUARREL.head, by name); the two colours most often found about them are its two lines' (read: dark (36, 8, 18), bright (255, 158, 181)); its bright line is the connected piece of the bright colour against the head. The twin without the shot holds no pixel of the head's colour in that box. Its outline is every piece of the dark colour that lies against that bright line; JOINED = one of them runs on to the edge of a field 24 px wider than the cut.
- MEASURED by the script (30 ticks; every cut with the bolt differs from its twin; no two cuts of a flight are equal): THE FIRST BOLT: JOINED on 2 of its first 10 ticks (13074: one piece of 489 px; 13075: 759 px), 260 px of another mark's dark edge under its outline's box at the most; from its third tick a line of its own of 208 to 214 px, the next dark line 3.0 px off at the nearest. THE SECOND: JOINED on 2 of 10 (13104: 451 px; 13105: 787 px), 182 px under at the most (15 px still on its third tick); then its own, 207 to 219 px, the next dark line 2.0 px off. THE THIRD (no line after it): JOINED on 0 of 10, 0 px under, 204 to 217 px. The dark line is in ONE piece on 2 of 8, 2 of 8 and 6 of 10 free ticks; on the others it is open at a corner of the arrow. THE PLACE: the bolt's middle stands 0.5 to 1.0 px across and 30.4 to 31.5 px above the ground point the page states (its height over the ground), the same to within 0.7, 1.3 and 0.7 px on every tick where its outline is its own; on a joined tick the bright line is read only in part (the release tick: a box of 44x11 and 42x9 px against 44x17 after) and no place is claimed.
- WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): the leaf's own list. In short: one thing reads as another and parts pass through each other for two ticks at the mouth (the bolt's lower lines are one with the next mark's edge: half an arrow growing out of the line); the dark line open at a corner at 4 times; on its own red mark the bright line carries little and the bolt reads as an arrow sign on the lane.
- MY PICK: nothing cured before the look sample. After it, on my list: a shot's two lines kept apart from a mark's edge, a test first; the open corners with it. Whether the next line's mark should begin clear of the mouth is the scene's.
- NOT DONE: a film (whether an eye catches two ticks in motion); the end of a flight and the hit; the doubled rim of the setting that highlights enemy attacks; the iPad, the upright phone, the sideways phone; another burst than this one.
