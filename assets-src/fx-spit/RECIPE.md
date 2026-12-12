# Recipe: the Venom Toad's spit, takes for a painted piece (`fx-spit`)

Kept by effects_painter (Q7). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.

SINCE Dec 11, 2026, 10:20 PM MT (the lead's fx141: "YOUR THREE PICKS STAND as working looks under the guard: the thorn take 1 (the arrow), the hex bolt take 2 (the shard), the spit take 1 (the bile). Cut and build them; the other three stay as takes not kept"): TAKE 1 (the bile) IS KEPT AS A WORKING LOOK, CUT AND BUILT; the other take is not kept. The cut: `assets-src/fx-thorn/cut.py` (the three in one script) into `pieces/spit.png` (1505x556, the tool's pixels, proved pixel for pixel by the script; 7,105 px of haze at an alpha of 11 or under set clear), `pieces/index.json` (MEASURED: painted length 1488 px, breadth 539 px, the outline in twenty stretches, the point 0.0046 of the breadth off the middle line) and `part.json` (pack common, the painted length stands for `shot_body_max_len_L`, anchor centre). The build: `src/world/effects/shots.ts` (THROWN names `enemy_la3_venom_toad`; FIGURES, picks T1 to T5), held by `tests/world/effects/shot-thrown.test.ts`. IN THE GAME: NOT YET: the pack is the sheets builder's to commit; until it holds `fx-spit/spit` the game lays the arrow with the quarrel for this body. OWED before it is called more than a working look (fx141): shown on a floor of its own land once the pack holds one (UNKNOWN until then). What stands below was written before that word and is left as written, but for the table's last column.

TWO TAKES, NONE KEPT, NONE CUT, NONE BUILT. IN THE GAME: NO. In no pack of the game. Made on the lead's GO of Dec 11, 2026, 5:42 PM MT (fx135: "each model named, one sheet, shown to me before any is kept or built, a working look under the guard"). The tripwire of twelve takes a part: 2 of 12.

## What it is for

Blighted Mire: LAND 3 (STATED from src/data/rosters.json), not Land 2 as my mail fx134 and so the lead's GO say: a slip of mine. The plan's card Acid Glob and Puddle: "One separate glob". Today the shot flies as the Crossbowman's quarrel (the pack holds no other piece for a shot in a lane). In flight the CODE lays the danger lines and the tail round the painted missile (LR474 (8); game-plan/BALANCE-feel.md l.203: "a painted missile is at most `shot_body_max_len_L` long"); the painted body bears no danger colour, so each take was asked without the colour its approved picture shows there.

## What is here

- `original/`: the pictures as the tool handed them, bytes untouched (never saved again by a program: each carries its content credentials block `caBX`), and `prompts.json` (model, the pictures passed in by path and git blob, the prompt whole, sha256).
- The sheet and its script are in `assets-src/fx-thorn/` (`takes_sheet.py`; `assets-src/fx-thorn/proof/Dusk Knight - Six takes for three enemy missiles, the Thorn Archers thorn, the Elder Briar Witchs hex bolt, the Venom Toads spit, none kept - main c8fa7029 - 1998x2733.png`).

## The takes

Tool `generate_image`, 16:9 and a transparent ground asked; Dec 11, 2026, between 10:02 and 10:04 PM MT. Image 1: the approved picture of the creature, for the painted style and its materials alone; image 2: `assets-src/fx-quarrel/original/t1_quarrel.png`, for the layout alone. Nothing rejected was passed in.

| take | file | model named in the call | the file's own block says | size | bytes | sha256 | paint, px | danger colour | kept |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `t1_spit_bile.png` | `gpt_image_2_6_flare` | `gpt-image-2.6-flare` | 1774x887 RGBA | 888,437 | `f99ba7c2a1a7ec1855a03a191a96f543b925e4f66cd6a38caefca22dee1744f0` | 1489 by 540 | 0 of 417,278 px: PASS | YES, a working look (fx141) |
| 2 | `t2_spit_froth.png` | `gpt_image_2_6_sunburst` | `gpt-image` (the family alone: the model is STATED by the call) | 1536x1024 RGBA | 1,687,768 | `2a16cc7b84e8549cfdd7ef65477f2a8309fb174e4ba75df6633535b0e7f61451` | 1073 by 593 | 0 of 344,167 px: PASS | no |

## Measures

By `python3 assets-src/fx-thorn/takes_sheet.py --main c8fa7029d88c70e47457b27133c6221084672c38` (exit 0). At the size drawn on the computer (0.5 L at 80 px a L, the scale read from `assets-src/fx-fireball/proof/e-fireball-over-the-knight-evolved-wide-dc47283e-leaf-1-of-2.measures.json`), on the dark ground, read back from the tile:

- `t1_spit_bile.png`: drawn 40 by 15 px; seen (more than 12 of 255 from the bare ground) 40 by 15 px.
- `t2_spit_froth.png`: drawn 40 by 22 px; seen (more than 12 of 255 from the bare ground) 40 by 22 px.

`node tools/marks.mjs`: exit 0, PASS, 1246 pictures read; both takes read as "no row of ASSETS.md (a take not kept)".

NOT MEASURED: any floor of its land (none is in the pack of this tree); a still of the game; the upright phone.

## What a fresh eye would fault, and my pick

ALL SIX: blurry where it should be sharp: at the size drawn (40 px long) the thorns, the binding, the facets and the bubbles are lost; what is left of each is a silhouette and two or three tones. Does not match the approved picture's light: each is painted lit from above, and the light turns with the piece when it flies another way (as the quarrel's and the knife's does). Does not match the approved picture in the one colour the rule forbids on a weapon (the head of this sheet). THE THORN, take 1 (the arrow): one thing reads as another: beside the quarrel it is the same silhouette of vanes, shaft and head, told apart by its orange leaves alone; its head hooks to one side, so it is not the same flying up as flying down. Take 2 (the dart): one thing reads as another: a wooden stake or a root; and it does not match the approved picture, where the Archer nocks an arrow. THE HEX BOLT, take 1 (the bramble): one thing reads as another: a dark twig, dark on the dark ground; its pale core, the one thing that says witchcraft, is not seen at the size drawn. Take 2 (the shard): reads as a pale spearhead; its fibre tail is lost on the pale ground (seen 38 of 40 px); it is the broadest of the four darts (11 px). THE SPIT, take 1 (the bile): reads as what it is, a wet glob with a tail that tells its way; a tadpole to some eyes; UNKNOWN how its green stands on the Mire's floor. Take 2 (the froth): one thing reads as another: a capped acorn or a mushroom; at 22 px broad it is the broadest of the six; whether it then stands outside the disk that hits is UNKNOWN (not measured against the card here). MY PICKS, for the lead's word before any is kept or built: the thorn, take 1 (it is the arrow of the approved picture; the hook to be laid straight by the cut or lived with); the hex bolt, take 2 (it reads on a dark floor and is told from the thorn at a glance); the spit, take 1 (its way reads, and it is the slimmer of the two).

## The prompts, whole

### `t1_spit_bile.png` (`gpt_image_2_6_flare`)

Image 1 is an approved painting of five swamp creatures from a hand-painted medieval fantasy top-down game. Use image 1 only for its painted style (dark painted outlines, visible brush strokes, rich but muted colours) and for the swamp colours of the toad at the lower left (warty ochre and orange skin, a pale throat) and of the sickly yellow-green fumes on the fat figure beside it. Ignore the pink and crimson glob at the toad's mouth in image 1 completely: that colour is not wanted. Do not draw any creature from image 1.
Image 2 shows the layout wanted: one small object alone, lying perfectly level, pointing to the right, seen flat from directly above, on a transparent background. Use image 2 only for that layout and view; do not draw a crossbow bolt or any arrow.

Draw exactly one object, alone: a single glob of thick toad venom spat through the air, flying to the right, lying perfectly level with its point to the right and its tail to the left, seen flat from directly above with no perspective and no tilt, centred, filling about three quarters of the picture's width, on a fully transparent background. The picture is a wide landscape. Nothing else is in it: no toad, no mouth, no tongue, no creature, no puddle, no splash on a floor, no ground, no shadow, no glow, no halo, no trail, no motion streak, no sparks, no text, no letters, no numbers, no runes, no symbols, no frame.

The glob, with its tail on the left and its round head on the right:
- at the right a heavy, round, wet head of thick bile, about as tall as one half of the whole glob's length;
- it is drawn back toward the left into a short thick tapering tail, like a tadpole's, and behind the tail's end two or three small round droplets have broken off, the last the smallest;
- the bile is a sickly yellow-green: olive in its depth, chartreuse and mustard-yellow toward its upper side, with a few small pale bubbles inside it, one curved pale yellow-white wet highlight on the upper side of the head and a darker olive underside.
The whole glob with its droplets is about twice as long as it is tall. It is opaque and solid in colour, not transparent, not glowing.

Painted in the style of image 1: painterly brush strokes, rich but muted colour, crisp readable shapes, a thin dark brown-black painted outline round the whole object, lit softly and evenly from above. Its colours are olive green, chartreuse, mustard yellow, pale yellow-white and dark olive-brown only. No red, no crimson, no magenta, no pink and no purple anywhere, and no glow of any colour outside the object.

### `t2_spit_froth.png` (`gpt_image_2_6_sunburst`)

Image 1 is an approved painting of five swamp creatures from a hand-painted medieval fantasy top-down game. Use image 1 only for its painted style (dark painted outlines, visible brush strokes, rich but muted colours) and for the swamp colours of the toad at the lower left (warty ochre and orange skin, a pale throat) and of the sickly yellow-green fumes on the fat figure beside it. Ignore the pink and crimson glob at the toad's mouth in image 1 completely: that colour is not wanted. Do not draw any creature from image 1.
Image 2 shows the layout wanted: one small object alone, lying perfectly level, pointing to the right, seen flat from directly above, on a transparent background. Use image 2 only for that layout and view; do not draw a crossbow bolt or any arrow.

Draw exactly one object, alone: a single clot of frothing swamp slime spat through the air by a great toad, flying to the right, lying perfectly level with its point to the right and its tail to the left, seen flat from directly above with no perspective and no tilt, centred, filling about three quarters of the picture's width, on a fully transparent background. The picture is a wide landscape. Nothing else is in it: no toad, no mouth, no tongue, no creature, no puddle, no splash on a floor, no ground, no shadow, no glow, no halo, no trail, no motion streak, no sparks, no text, no letters, no numbers, no runes, no symbols, no frame.

The clot, with its tail on the left and its round head on the right:
- at the right a nearly round, heavy ball of murky slime, dark amber-brown in its depth and warm ochre-mustard toward its upper side;
- the ball's front and upper side are capped with a thick crust of pale cream froth: many small round foam bubbles of different sizes packed together, each with a tiny dark rim;
- at the left the ball is pulled into two short ragged strings of slime that end in a few loose froth bubbles and one small droplet.
The whole clot with its strings is about one and a half times as long as it is tall: rounder and stouter than a teardrop. It is opaque and solid in colour, not transparent, not glowing.

Painted in the style of image 1: painterly brush strokes, rich but muted colour, crisp readable shapes, a thin dark brown-black painted outline round the whole object, lit softly and evenly from above. Its colours are dark amber-brown, ochre, mustard, pale cream froth and dark brown only. No red, no crimson, no magenta, no pink and no purple anywhere, and no glow of any colour outside the object.
