# Recipe: the Thorn Archer's thorn, takes for a painted piece (`fx-thorn`)

Kept by effects_painter (Q7). Newest take last. Every claim below is MEASURED on the files of this folder unless it says otherwise.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.

SINCE Dec 11, 2026, 10:20 PM MT (the lead's fx141: "YOUR THREE PICKS STAND as working looks under the guard: the thorn take 1 (the arrow), the hex bolt take 2 (the shard), the spit take 1 (the bile). Cut and build them; the other three stay as takes not kept"): TAKE 1 (the arrow) IS KEPT AS A WORKING LOOK, CUT AND BUILT; the other take is not kept. The cut: `assets-src/fx-thorn/cut.py` (the three in one script) into `pieces/thorn.png` (2048x453, the tool's pixels, proved pixel for pixel by the script; 14,642 px of haze at an alpha of 11 or under set clear), `pieces/index.json` (MEASURED: painted length 2030 px, breadth 435 px, the outline in twenty stretches, the point 0.0414 of the breadth off the middle line) and `part.json` (pack common, the painted length stands for `shot_body_max_len_L`, anchor centre). The build: `src/world/effects/shots.ts` (THROWN names `enemy_la2_thorn_archer`; FIGURES, picks T1 to T5), held by `tests/world/effects/shot-thrown.test.ts`. IN THE GAME: NOT YET: the pack is the sheets builder's to commit; until it holds `fx-thorn/thorn` the game lays the arrow with the quarrel for this body. OWED before it is called more than a working look (fx141): shown on a floor of its own land once the pack holds one (UNKNOWN until then). THE ARROW'S HEAD (fx141: "the arrow with its head straight if the cut can do it without a new take"): THE CUT CANNOT. The horn head is painted curved; a cut that keeps the tool's pixels can move or turn the whole piece and no more, and a warp would be a repaint. MEASURED: the point's end lies 0.041 of the breadth off the piece's middle line, the butt 0.025 to the other side: at the 40 px the computer draws the arrow long (breadth 9 px) that is under half a pixel. OWED: a new take (on a line to the lead first) if the hook is still seen in the lane. What stands below was written before that word and is left as written, but for the table's last column.

TWO TAKES, NONE KEPT, NONE CUT, NONE BUILT. IN THE GAME: NO. In no pack of the game. Made on the lead's GO of Dec 11, 2026, 5:42 PM MT (fx135: "each model named, one sheet, shown to me before any is kept or built, a working look under the guard"). The tripwire of twelve takes a part: 2 of 12.

## What it is for

Blackwood Weald (Land 2), a regular. The plan's card Single Bolt: "Paint one bolt body and one glint; shadow and flight are moved by the game". Today the shot flies as the Crossbowman's quarrel (the pack holds no other piece for a shot in a lane). In flight the CODE lays the danger lines and the tail round the painted missile (LR474 (8); game-plan/BALANCE-feel.md l.203: "a painted missile is at most `shot_body_max_len_L` long"); the painted body bears no danger colour, so each take was asked without the colour its approved picture shows there.

## What is here

- `original/`: the pictures as the tool handed them, bytes untouched (never saved again by a program: each carries its content credentials block `caBX`), and `prompts.json` (model, the pictures passed in by path and git blob, the prompt whole, sha256).
- `takes_sheet.py`: the sheet of the six takes of the three parts (`fx-thorn`, `fx-hexbolt`, `fx-spit`); it writes no take and stops unless its checks hold (its head says which). `takes_faults.txt`: what a fresh eye would fault, laid on the sheet.
- `proof/`: the sheet (`Dusk Knight - Six takes for three enemy missiles, the Thorn Archers thorn, the Elder Briar Witchs hex bolt, the Venom Toads spit, none kept - main c8fa7029 - 1998x2733.png`, 1,336,122 B) and `takes-sheet.measures.json`.

## The takes

Tool `generate_image`, 16:9 and a transparent ground asked; Dec 11, 2026, between 10:02 and 10:04 PM MT. Image 1: the approved picture of the creature, for the painted style and its materials alone; image 2: `assets-src/fx-quarrel/original/t1_quarrel.png`, for the layout alone. Nothing rejected was passed in.

| take | file | model named in the call | the file's own block says | size | bytes | sha256 | paint, px | danger colour | kept |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `t1_thorn_arrow.png` | `gpt_image_2_6_flare` | `gpt-image-2.6-flare` | 2172x724 RGBA | 674,801 | `7d5276e10df7b1847ee3f43faf5cebfbbd701de13d5184b35c5d70fc48d57c4f` | 2032 by 437 | 0 of 277,684 px: PASS | YES, a working look (fx141) |
| 2 | `t2_thorn_dart.png` | `gpt_image_2_6_sunburst` | `gpt-image` (the family alone: the model is STATED by the call) | 2172x724 RGBA | 724,188 | `5213576a2c209918d594f7973e3638262cce4d2db50d99d9f74aad865413a7fb` | 1850 by 416 | 0 of 304,875 px: PASS | no |

## Measures

By `python3 assets-src/fx-thorn/takes_sheet.py --main c8fa7029d88c70e47457b27133c6221084672c38` (exit 0). At the size drawn on the computer (0.5 L at 80 px a L, the scale read from `assets-src/fx-fireball/proof/e-fireball-over-the-knight-evolved-wide-dc47283e-leaf-1-of-2.measures.json`), on the dark ground, read back from the tile:

- `t1_thorn_arrow.png`: drawn 40 by 9 px; seen (more than 12 of 255 from the bare ground) 40 by 9 px.
- `t2_thorn_dart.png`: drawn 40 by 9 px; seen (more than 12 of 255 from the bare ground) 39 by 9 px.

`node tools/marks.mjs`: exit 0, PASS, 1246 pictures read; both takes read as "no row of ASSETS.md (a take not kept)".

NOT MEASURED: any floor of its land (none is in the pack of this tree); a still of the game; the upright phone.

## What a fresh eye would fault, and my pick

ALL SIX: blurry where it should be sharp: at the size drawn (40 px long) the thorns, the binding, the facets and the bubbles are lost; what is left of each is a silhouette and two or three tones. Does not match the approved picture's light: each is painted lit from above, and the light turns with the piece when it flies another way (as the quarrel's and the knife's does). Does not match the approved picture in the one colour the rule forbids on a weapon (the head of this sheet). THE THORN, take 1 (the arrow): one thing reads as another: beside the quarrel it is the same silhouette of vanes, shaft and head, told apart by its orange leaves alone; its head hooks to one side, so it is not the same flying up as flying down. Take 2 (the dart): one thing reads as another: a wooden stake or a root; and it does not match the approved picture, where the Archer nocks an arrow. THE HEX BOLT, take 1 (the bramble): one thing reads as another: a dark twig, dark on the dark ground; its pale core, the one thing that says witchcraft, is not seen at the size drawn. Take 2 (the shard): reads as a pale spearhead; its fibre tail is lost on the pale ground (seen 38 of 40 px); it is the broadest of the four darts (11 px). THE SPIT, take 1 (the bile): reads as what it is, a wet glob with a tail that tells its way; a tadpole to some eyes; UNKNOWN how its green stands on the Mire's floor. Take 2 (the froth): one thing reads as another: a capped acorn or a mushroom; at 22 px broad it is the broadest of the six; whether it then stands outside the disk that hits is UNKNOWN (not measured against the card here). MY PICKS, for the lead's word before any is kept or built: the thorn, take 1 (it is the arrow of the approved picture; the hook to be laid straight by the cut or lived with); the hex bolt, take 2 (it reads on a dark floor and is told from the thorn at a glance); the spit, take 1 (its way reads, and it is the slimmer of the two).

## The prompts, whole

### `t1_thorn_arrow.png` (`gpt_image_2_6_flare`)

Image 1 is an approved painting of five forest creatures from a hand-painted medieval fantasy top-down game. Use image 1 only for its painted style (dark painted outlines, visible brush strokes, rich but muted colours) and for the materials of the archer at the lower left (grey-brown bark, dark thorns, a skirt of dry russet and ochre leaves). Ignore the pink and crimson arrow tip in image 1 completely: that colour is not wanted. Do not draw any creature, bow or quiver from image 1.
Image 2 shows the layout wanted: one small object alone, lying perfectly level, pointing to the right, seen flat from directly above, on a transparent background. Use image 2 only for that layout and view; do not draw a crossbow bolt.

Draw exactly one object, alone: a single arrow that was grown and not forged, the arrow of a forest archer made of briar, lying perfectly level with its point to the right and its tail to the left, seen flat from directly above with no perspective and no tilt, centred, filling about three quarters of the picture's width, on a fully transparent background. The picture is a wide landscape. Nothing else is in it: no bow, no string, no hand, no quiver, no creature, no ground, no shadow, no glow, no halo, no trail, no motion streak, no sparks, no text, no letters, no numbers, no runes, no symbols, no frame.

The arrow, with its tail on the left and its point on the right:
- a slender shaft of dark briar wood, very slightly crooked like a real twig, about one eighth as thick as the arrow is long, with three or four small sharp thorns standing off it along its length and a few painted bark strokes;
- at the right its head is one long, hard, slightly curved thorn of dark horn-brown that pales to an ivory point; it is about one quarter of the arrow's length and twice as broad as the shaft where it joins it, bound on with a few turns of pale sinew;
- at the left two fletchings that are dry autumn oak leaves, russet-orange and ochre with dark veins, one above and one below the shaft, mirror images of each other, swept back; together they cover the rear third of the arrow and are about as broad as a third of the arrow's length; a short dark nock at the very end.
The whole arrow is about three and a half times as long as it is broad at its widest.

Painted in the style of image 1: painterly brush strokes, rich but muted colour, crisp readable shapes, a thin dark brown-black painted outline round the whole object, lit softly and evenly from above. Its colours are dark bark brown, horn brown, ivory, pale sinew, russet and ochre leaf only. No red, no crimson, no magenta, no pink and no purple anywhere, and no glow of any colour outside the object.

### `t2_thorn_dart.png` (`gpt_image_2_6_sunburst`)

Image 1 is an approved painting of five forest creatures from a hand-painted medieval fantasy top-down game. Use image 1 only for its painted style (dark painted outlines, visible brush strokes, rich but muted colours) and for the materials of the archer at the lower left (grey-brown bark, dark thorns, a skirt of dry russet and ochre leaves). Ignore the pink and crimson arrow tip in image 1 completely: that colour is not wanted. Do not draw any creature, bow or quiver from image 1.
Image 2 shows the layout wanted: one small object alone, lying perfectly level, pointing to the right, seen flat from directly above, on a transparent background. Use image 2 only for that layout and view; do not draw a crossbow bolt.

Draw exactly one object, alone: a single great thorn broken from a giant briar and shot as a dart, lying perfectly level with its point to the right and its tail to the left, seen flat from directly above with no perspective and no tilt, centred, filling about three quarters of the picture's width, on a fully transparent background. The picture is a wide landscape. Nothing else is in it: no bow, no string, no hand, no quiver, no creature, no arrow shaft, no feathers, no ground, no shadow, no glow, no halo, no trail, no motion streak, no sparks, no text, no letters, no numbers, no runes, no symbols, no frame.

The thorn dart, with its butt on the left and its point on the right:
- its body is one stout, hard, straight thorn that tapers evenly from a broad butt to a needle point: pale wood-ivory along its upper side, warm horn-brown along its lower side, darkening to a near-black hard tip at the right; a few fine painted grain lines run along it and a soft highlight lies on its upper edge;
- at the left the thorn sits in a short torn stub of grey-brown briar stem with rough bark and two small side thorns, one above and one below, mirror images of each other, raked back like barbs;
- behind the stub a small tuft of two dry curled leaves, russet-orange and ochre, one above and one below, as its only fletching.
The whole dart is stout: about three times as long as it is broad at its widest, and symmetrical about its long axis.

Painted in the style of image 1: painterly brush strokes, rich but muted colour, crisp readable shapes, a thin dark brown-black painted outline round the whole object, lit softly and evenly from above. Its colours are wood-ivory, horn brown, near-black, grey-brown bark, russet and ochre leaf only. No red, no crimson, no magenta, no pink and no purple anywhere, and no glow of any colour outside the object.
