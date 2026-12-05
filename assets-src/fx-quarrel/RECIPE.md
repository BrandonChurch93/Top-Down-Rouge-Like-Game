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
