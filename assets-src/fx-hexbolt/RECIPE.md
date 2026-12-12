# Recipe: the Elder Briar Witch's hex bolt, takes for a painted piece (`fx-hexbolt`)

Kept by effects_painter (Q7). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.

SINCE Dec 11, 2026, 10:20 PM MT (the lead's fx141: "YOUR THREE PICKS STAND as working looks under the guard: the thorn take 1 (the arrow), the hex bolt take 2 (the shard), the spit take 1 (the bile). Cut and build them; the other three stay as takes not kept"): TAKE 2 (the shard) IS KEPT AS A WORKING LOOK, CUT AND BUILT; the other take is not kept. The cut: `assets-src/fx-thorn/cut.py` (the three in one script) into `pieces/hexbolt.png` (1924x523, the tool's pixels, proved pixel for pixel by the script; 112,897 px of haze at an alpha of 11 or under set clear), `pieces/index.json` (MEASURED: painted length 1904 px, breadth 505 px, the outline in twenty stretches, the point 0.0198 of the breadth off the middle line) and `part.json` (pack common, the painted length stands for `shot_body_max_len_L`, anchor centre). The build: `src/world/effects/shots.ts` (THROWN names `enemy_la2_elder_briar_witch`; FIGURES, picks T1 to T5), held by `tests/world/effects/shot-thrown.test.ts`. IN THE GAME: NOT YET: the pack is the sheets builder's to commit; until it holds `fx-hexbolt/hexbolt` the game lays the arrow with the quarrel for this body. OWED before it is called more than a working look (fx141): shown on a floor of its own land once the pack holds one (UNKNOWN until then). What stands below was written before that word and is left as written, but for the table's last column.

TWO TAKES, NONE KEPT, NONE CUT, NONE BUILT. IN THE GAME: NO. In no pack of the game. Made on the lead's GO of Dec 11, 2026, 5:42 PM MT (fx135: "each model named, one sheet, shown to me before any is kept or built, a working look under the guard"). The tripwire of twelve takes a part: 2 of 12.

## What it is for

Blackwood Weald (Land 2), Named Elite 2. The plan's card Crossed Hex-Wands: "reusable hex-bolt sprite, wand-tip flare"; two fly at once. Today the shot flies as the Crossbowman's quarrel (the pack holds no other piece for a shot in a lane). In flight the CODE lays the danger lines and the tail round the painted missile (LR474 (8); game-plan/BALANCE-feel.md l.203: "a painted missile is at most `shot_body_max_len_L` long"); the painted body bears no danger colour, so each take was asked without the colour its approved picture shows there.

## What is here

- `original/`: the pictures as the tool handed them, bytes untouched (never saved again by a program: each carries its content credentials block `caBX`), and `prompts.json` (model, the pictures passed in by path and git blob, the prompt whole, sha256).
- The sheet and its script are in `assets-src/fx-thorn/` (`takes_sheet.py`; `assets-src/fx-thorn/proof/Dusk Knight - Six takes for three enemy missiles, the Thorn Archers thorn, the Elder Briar Witchs hex bolt, the Venom Toads spit, none kept - main c8fa7029 - 1998x2733.png`).

## The takes

Tool `generate_image`, 16:9 and a transparent ground asked; Dec 11, 2026, between 10:02 and 10:04 PM MT. Image 1: the approved picture of the creature, for the painted style and its materials alone; image 2: `assets-src/fx-quarrel/original/t1_quarrel.png`, for the layout alone. Nothing rejected was passed in.

| take | file | model named in the call | the file's own block says | size | bytes | sha256 | paint, px | danger colour | kept |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `t1_hexbolt_bramble.png` | `gpt_image_2_6_flare` | `gpt-image-2.6-flare` | 2172x724 RGBA | 975,669 | `43d454cf6b36e09d16f3b0081db1bec32bef4ae0520ef8636bc9d0d158b95ceb` | 2070 by 465 | 0 of 397,132 px: PASS | no |
| 2 | `t2_hexbolt_shard.png` | `gpt_image_2_6_sunburst` | `gpt-image` (the family alone: the model is STATED by the call) | 2172x724 RGBA | 1,183,582 | `bd699289ad748e9789aab98fa0f638f4662f7b8a19c2a08d60d61da69d316899` | 1908 by 507 | 0 of 473,117 px: PASS | YES, a working look (fx141) |

## Measures

By `python3 assets-src/fx-thorn/takes_sheet.py --main c8fa7029d88c70e47457b27133c6221084672c38` (exit 0). At the size drawn on the computer (0.5 L at 80 px a L, the scale read from `assets-src/fx-fireball/proof/e-fireball-over-the-knight-evolved-wide-dc47283e-leaf-1-of-2.measures.json`), on the dark ground, read back from the tile:

- `t1_hexbolt_bramble.png`: drawn 40 by 9 px; seen (more than 12 of 255 from the bare ground) 40 by 9 px.
- `t2_hexbolt_shard.png`: drawn 40 by 11 px; seen (more than 12 of 255 from the bare ground) 38 by 11 px.

`node tools/marks.mjs`: exit 0, PASS, 1246 pictures read; both takes read as "no row of ASSETS.md (a take not kept)".

NOT MEASURED: any floor of its land (none is in the pack of this tree); a still of the game; the upright phone.

## What a fresh eye would fault, and my pick

ALL SIX: blurry where it should be sharp: at the size drawn (40 px long) the thorns, the binding, the facets and the bubbles are lost; what is left of each is a silhouette and two or three tones. Does not match the approved picture's light: each is painted lit from above, and the light turns with the piece when it flies another way (as the quarrel's and the knife's does). Does not match the approved picture in the one colour the rule forbids on a weapon (the head of this sheet). THE THORN, take 1 (the arrow): one thing reads as another: beside the quarrel it is the same silhouette of vanes, shaft and head, told apart by its orange leaves alone; its head hooks to one side, so it is not the same flying up as flying down. Take 2 (the dart): one thing reads as another: a wooden stake or a root; and it does not match the approved picture, where the Archer nocks an arrow. THE HEX BOLT, take 1 (the bramble): one thing reads as another: a dark twig, dark on the dark ground; its pale core, the one thing that says witchcraft, is not seen at the size drawn. Take 2 (the shard): reads as a pale spearhead; its fibre tail is lost on the pale ground (seen 38 of 40 px); it is the broadest of the four darts (11 px). THE SPIT, take 1 (the bile): reads as what it is, a wet glob with a tail that tells its way; a tadpole to some eyes; UNKNOWN how its green stands on the Mire's floor. Take 2 (the froth): one thing reads as another: a capped acorn or a mushroom; at 22 px broad it is the broadest of the six; whether it then stands outside the disk that hits is UNKNOWN (not measured against the card here). MY PICKS, for the lead's word before any is kept or built: the thorn, take 1 (it is the arrow of the approved picture; the hook to be laid straight by the cut or lived with); the hex bolt, take 2 (it reads on a dark floor and is told from the thorn at a glance); the spit, take 1 (its way reads, and it is the slimmer of the two).

## The prompts, whole

### `t1_hexbolt_bramble.png` (`gpt_image_2_6_flare`)

Image 1 is an approved painting of four forest creatures from a hand-painted medieval fantasy top-down game. Use image 1 only for its painted style (dark painted outlines, visible brush strokes, rich but muted colours) and for the materials of the witch at the upper right (a skirt of thorny bramble, dead grey branches, ash-grey tatters, pale hair, twig wands wrapped in dark iron). Ignore the pink and crimson stones and glow on her wands in image 1 completely: that colour is not wanted. Do not draw any creature or wand from image 1.
Image 2 shows the layout wanted: one small object alone, lying perfectly level, pointing to the right, seen flat from directly above, on a transparent background. Use image 2 only for that layout and view; do not draw a crossbow bolt or any arrow.

Draw exactly one object, alone: a single witch's hex bolt: a short spindle of twisted thorny bramble wound tight about a core of pale witch-light, lying perfectly level with its point to the right and its tail to the left, seen flat from directly above with no perspective and no tilt, centred, filling about three quarters of the picture's width, on a fully transparent background. The picture is a wide landscape. Nothing else is in it: no wand, no hand, no witch, no creature, no arrow shaft, no feathers, no ground, no shadow, no glow, no halo, no trail, no motion streak, no sparks, no text, no letters, no numbers, no runes, no symbols, no frame.

The hex bolt, with its tail on the left and its point on the right:
- its body is a tight twist of three or four dark thorny briar twigs wound round each other like a rope, thickest in the middle and drawn to a sharp point of bare dark wood at the right; small hooked thorns stand off it all along;
- between the twigs, along the middle of the body, its core shows through in a few slits: a pale bone-white to pale amber light, painted as flat bright paint inside the object like an ember seen through a basket; nothing shines outside the outline;
- at the left the twigs fray apart into four or five short loose ends with two small dead grey leaves.
The whole bolt is about three times as long as it is broad at its widest, and nearly symmetrical about its long axis.

Painted in the style of image 1: painterly brush strokes, rich but muted colour, crisp readable shapes, a thin dark brown-black painted outline round the whole object, lit softly and evenly from above. Its colours are near-black and dark brown briar, ash grey, bone white and pale amber only. No red, no crimson, no magenta, no pink and no purple anywhere, and no glow of any colour outside the object.

### `t2_hexbolt_shard.png` (`gpt_image_2_6_sunburst`)

Image 1 is an approved painting of four forest creatures from a hand-painted medieval fantasy top-down game. Use image 1 only for its painted style (dark painted outlines, visible brush strokes, rich but muted colours) and for the materials of the witch at the upper right (a skirt of thorny bramble, dead grey branches, ash-grey tatters, pale hair, twig wands wrapped in dark iron). Ignore the pink and crimson stones and glow on her wands in image 1 completely: that colour is not wanted. Do not draw any creature or wand from image 1.
Image 2 shows the layout wanted: one small object alone, lying perfectly level, pointing to the right, seen flat from directly above, on a transparent background. Use image 2 only for that layout and view; do not draw a crossbow bolt or any arrow.

Draw exactly one object, alone: a single witch's hex bolt: a pointed shard of pale smoky crystal held in a small cage of twig and dark iron wire, lying perfectly level with its point to the right and its tail to the left, seen flat from directly above with no perspective and no tilt, centred, filling about three quarters of the picture's width, on a fully transparent background. The picture is a wide landscape. Nothing else is in it: no wand, no hand, no witch, no creature, no arrow shaft, no feathers, no ground, no shadow, no glow, no halo, no trail, no motion streak, no sparks, no text, no letters, no numbers, no runes, no symbols, no frame.

The hex bolt, with its butt on the left and its point on the right:
- its body is one long faceted shard of smoky crystal, broad at the left and cut to a sharp point at the right: bone white and pale ash-grey on its upper facets, warm thorn-amber in its depth, with crisp painted facet edges and one small white highlight;
- round its broad left half a cage of two thin grey twigs bound with three turns of dark iron wire grips it, with two small thorns raked back, one above and one below, mirror images of each other;
- behind the butt a short tuft of pale hair-like dry fibres, ash-grey.
The whole bolt is stout: about two and a half times as long as it is broad at its widest, and symmetrical about its long axis. The crystal is opaque paint, not transparent, and nothing shines outside the outline.

Painted in the style of image 1: painterly brush strokes, rich but muted colour, crisp readable shapes, a thin dark brown-black painted outline round the whole object, lit softly and evenly from above. Its colours are bone white, ash grey, thorn amber, grey-brown twig and dark iron only. No red, no crimson, no magenta, no pink and no purple anywhere, and no glow of any colour outside the object.
