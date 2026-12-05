# Recipe: the Powder-Badger's kegs in the world (`fx-keg`)

Kept by effects_painter (Q7). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI). ONE take, by the lead's ruling of Dec 5, 2026, 8:21 AM MT on the kegs sheet ("THE TAKE: YES, ONE (gpt_image_2_6_flare, transparent), as you list it: the Badgers own keg, 4 frames rolling from the games angle, 1 tumbling, 2 puffs of black smoke, 1 burst of staves and hoops"). A WORKING PICTURE: Brandon has not seen it. IN THE GAME: NO. No `part.json` stands here, so the packer leaves the folder out; the draft painter of the dev page (`src/world/effects/dev/kegs.ts`) is the only reader to come.

## The line between two painters (the lead, Dec 5, 2026, 8:24 AM MT)

The kegs IN THE WORLD (in the air, rolling, their blast, the smoke) are this part's. The kegs ON his body and the Great Barrel are the giants' painter's (`assets-src/body-la1-powder-badger`, `assets-src/body-la1-great-barrel` on agent/world-giants).

SAID PLAINLY: the lead's correction of 8:24 AM asked that the take pass in the giants' painter's kept key of the Badger with EN4-3, and that the two painters speak BEFORE the take. The take was made at 8:23 AM, a minute before that mail, on the lead's word of 8:21 AM, and so passed in the cut of approved EN4-3 and the pickup keg alone. Set beside his keys afterwards (lob-tell-2, roll-tell-2, lob-strike-1 of ad61b493): the same brown oak staves, two riveted grey iron hoops and flat oak lids; UNLIKE in three things: the fuse here sits on a round bung on the keg's SIDE and his comes out of the LID; here an ember alone, there a small flame; one rolling frame here carries a small iron patch plate. He was told at 8:25 AM with the take attached; a second take is asked of the lead only if he faults it.

## What is here

- `original/t1_badger_keg.png`: the picture as the tool handed it, bytes untouched (sha256 in the table of takes; never saved again by a program, so it still carries its content credentials block `caBX`). `original/prompts.json` holds the prompt whole.
- `cut.py`: cuts the eight pieces by the alpha (the haze of alpha 1 to 11 left out), writes `pieces/roll-1.png` to `roll-4.png` (ONE box about the barrel, so the four lie on each other), `tumble.png`, `puff-1.png`, `puff-2.png`, `burst.png` and `pieces/index.json` with what it measured.
- `pieces/splinter-1.png` to `splinter-10.png` and `pieces/index.json` (`splinters`, `ember`): cut by `cut.py` from the SAME take, no new take: the staves, hoops and lid halves of `burst`, each alone (parts nearer than 3 px joined, 19 found, the 10 largest of 900 px or more kept), so that a blast throws each its own way at the keg's own scale; and where the lit end of the fuse stands in each rolling frame and in `tumble` (the middle of its brightest orange; the third rolling frame has none). The eight pieces cut before are byte for byte as they were (MEASURED by sha256 before and after).
- `kegs2_proof.py`, `proof/kegs2-measured.json` and the sheet `... kegs SHEET 2 ...` (three parts): a REAL fight of land 1, level 5, before and after, on these pieces (the dev draft `src/world/effects/dev/kegs.ts`, draft 2; a scratch pack of the page's, in no pack of the game).
- `kegs_proof.py` and `proof/`: the sheet of 8:11 AM (drawn with KEPT pieces of other parts, before this take) and what was measured on its stills.

- `kegs3_proof.py`, `kegs3_words.json`, `proof/kegs3-measured.json` and the sheet `... kegs SHEET 3, THE VIEW AND THE FUSE ...` (four parts): the lead's two doubts
  of Dec 5, 8:51 AM MT on this take (the view: the four pieces read as standing kegs seen dead from the front, no lid; the fuse: his keg carries it on top),
  answered on the dev page alone (`still.mjs --level 1.5 --kegsview <ticks>`; `dev.ts`, `kegsView`; `dev/kegs.ts`, `kegView`, `KEG3`): the standing keg on the
  ground and in the air beside ONE key of the giants painter's Badger (agent/world-giants ad61b493, in a scratch pack alone) and land 1's crate and food barrel;
  the lying keg turned by code to four headings. Nothing built, no take. The take was KEPT by the lead (8:51 AM), no second take now.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace. Model named in the call: `model: "gpt_image_2_6_flare"`. MEASURED on the file, read from its own PNG chunk `caBX` (23,588 bytes): the version string `gpt-image-2.6-flare`.
- `aspect_ratio: "16:9"` and `background: "transparent"` were asked; the tool gave 1536x1024, RGBA (not 16:9).
- Passed in, two pictures: (1) a cut of `references/approved/Dusk Knight - Approved - EN4 - Borderland Keep bosses A - 1672x941.png` (git blob f76ea397), the box 1110,140 to 1672,880: the third figure, the Powder-Badger (EN4-3), alone; (2) `assets-src/props-la1/pickup_keg.png` (git blob 1876263e; a kept piece of land 1's props), for the size and detail of one keg alone: the prompt forbids its colours and its rope. Nothing rejected was passed in.
- The skills `media` and `user:reference-derby` were loaded in this job before the take.
- Date: Dec 5, 2026, 8:23 AM MT (the clock read after the tool answered).

## Takes: 1 made, 1 kept (the tripwire of 12: 1)

| Take | File | sha256 | Bytes | Size | Kept | Why |
|---|---|---|---|---|---|---|
| 1 | `original/t1_badger_keg.png` | `73477d44f11708a1181310a6b59ceffdb5fe8e3c64ecc0a9086b8e58e277f85a` | 1,921,654 | 1536x1024 RGBA | YES | all eight pieces asked, apart and whole: four frames of one keg on its side with the bung and fuse going round, the keg tumbling with a lid turned to the eye, a young and an old puff of black smoke, a burst of staves, two hoops and a cracked lid; no letter, no number, no figure, no pink |

## What was measured on the take

- The danger colour (`research/round6/tools/danger_check.py`): 380,313 px of body, 0 in the danger window, 0.000 percent: PASS.
- `cut.py`: the four rolling frames are 276x279 each; the barrel alone 181 to 184 px across and 274 to 275 px long (so the four differ by 3 px at most and lie on each other); tumble 237x274; puff-1 219x218; puff-2 307x331; burst 357x398. A haze of alpha 1 to 11, 138,153 px, is left out. The eight pieces weigh 913,361 B together.

## What a fresh eye would fault (kit/FAULTS.md; no picture gets a number)

- One thing reads as another: a keg lying on its side seen from straight above is the same shape as a keg STANDING seen from the side. It is asked so on purpose (a piece seen from above may be turned to any way of the roll), and the turning bung, the shadow and the roll itself must carry it; the sheet in the game's windows will say whether they do.
- Does not match (the giants' painter's keys): the fuse's place, as said above.
- Flat material: the puffs are painted, with a soft edge; laid large they may show their brush.

## The prompt, whole

`original/prompts.json`, the key `t1_badger_keg.png` (4,119 characters).
