# Recipe: the Skull-Banner Warchief's standard (the part of `enemy_la1_skull_banner_warchief`, form `part`; EN5-2)

Kept by giants_painter (Q3B) by the lead's word of Dec 5, 2026, 3:44 AM MT, with the Warchief's body (`assets-src/body-la1-skull-banner-warchief/`, whose RECIPE.md holds the picks of both). Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI), named in the call. Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

STATE, Dec 5, 2026, 11:23 AM MT: 4 KEYS cut from 1 kept sheet, their dark edges and white shapes derived, the part written (`part.json`: 8 frames, 2 sets: `stand` 3, `lie` 1). Good at its first take.

## What it is in the plan and in the rules

- The card (`game-plan/boss-cards/LA1-borderland-keep.md`, Skull-Banner Warchief): "a tall standard topped by a horned ox skull, a teal and white banner hanging from a crossbar"; "Painted apart: the standard (its own layer, planted or carried); the banner cloth"; "At rest the banner ripples and the skull's jaw rattles"; Strike the Standard: "the planted standard is a target with its own small bar under the skull", "1, the standard topples, the skull bouncing".
- The rules: `src/sim/boss/warlord.ts`, `tend` (a part of the boss, form `part`, his own look; at the banner's place while planted, at his place while held up), `src/sim/boss/warlord-la1.ts` (its target circle and its bar).

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in the call, `background: "transparent"`, `aspect_ratio: "16:9"` (the tool gave 1672x941, RGBA). The files say `gpt-image-2.6-flare` in their own block of provenance.
- Passed in, in this order: (1) `passed-in/EN5-2-crop.png`, the approved figure cut off the approved sheet by the sheet's own alpha and laid on white with a margin (557x803; the paint is 509x755), by `cut-approved.py` of the body's folder; a crop of an approved picture, not a made one; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN5 - Borderland Keep bosses B - 1672x941.png` (git blob 7bac9d2f6652796691093d3d663d726818642a08), whole.
- `passed-in/EN5-2-crop-alpha.png`: the same cut on nothing, for the proof.
- The prompt, whole: under "The prompt, whole" below; it is `t1_standard.png` of `assets-src/body-la1-skull-banner-warchief/original/prompts.json`, written by that folder's `make-prompts.py`.

## Takes: 1 call, 1 picture (counted with the Warchief's: 12 for this boss)

| File as asked | Piece | Take | Made | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|---|
| `original/t1_standard.png` | the standard alone (the scale figure with it in hand; planted, three states of the banner and the jaw; toppled) | 1 | Dec 5, 2026, 6:02 to 6:03 AM MT | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `5ea0025bd5e3ebf112c64b908d66beea0349e9c291c02a426089a28c81c43da5` | KEPT, IN USE: `stand-1`, `stand-2`, `stand-3`, `lie-1`. One factor for the sheet, 1.161 |

## The scripts, in the order they are run

1. `cut-keys.py`: the Warchief's script. The scale figure (the Warchief with the standard in hand) sets the sheet's factor by his BODY's height, so the standard is cut at his own scale and stands as tall beside him as on EN5-2. A planted key stands on the foot of its pole; the toppled key's foot is its left end (`stance` in keys.json), so the foot stays where it was planted. Writes `keys/` and `keys/index.json`.
2. `make-part.py`: `part.json` (8 frames: 4 keys and their 4 edges). `derive.py`: `edge/`, `flash/`, `marks.json`.

## PICKS

- A PART OF ITS OWN, AT HIS SCALE (mine): `part.json` names the Warchief's look with the form `part`, the rules' own word, and carries his size (the px his body stands tall, the class's drawn length): the standard is drawn at the scale of his keys, not by its target circle.
- THREE PLANTED KEYS (the banner hanging, rippling out, rippling back with the jaw open) and ONE TOPPLED (lying to the right of its foot). The stronger form's three-tier standard (EN10-2) is NOT DONE.
- WHERE THE POLE IS DRAWN (mine; `src/world/bodies/big/standard.ts`, `standardPainter`): the rules plant the standard on the very spot the Warchief stands on and hold it at his place through the Roar; drawn on that spot the pole stood through his middle and the banner hid his head (SEEN on the clips of his fight, Dec 5, 2026, where the standard was drawn on the rules' place: the pole on the line of his place). So the pole's foot is drawn on the rim of the standard's own target circle (the data's `warchief.standard_radius_L`), on the side the item faces, mirrored with it: before his boots, where the entry's planted keys hold it (the skull's middle 0.43 to 0.53 L before the mark of his feet, MEASURED on entry-3 and entry-4), and inside its own target. WHAT A FRESH EYE WOULD FAULT: a standing body faces the rider, so the planted pole changes sides when the knight rides past it. The cure is the rules' word (the part told to face the way he faced when he planted it), asked of the lead. To undo: `side` 0 in the painter.

## The prompt, whole

### `t1_standard.png`

Image 1 is the character to draw, the Skull-Banner Warchief: a heavy, broad boar-man who walks upright on two legs, hunched forward. He has grey-brown bristly hide, a boar's head with a pink snout, two short white tusks, small red-orange eyes and pointed ears. He wears a great shaggy cream-white fur mantle over his shoulders and back, fastened on his chest with two round gold clasps; a dark coat of scale mail to the thighs with leather straps and gold studs; leather bracers; a broad belt with a square buckle; a ragged teal cloak with cream-white stripes that hangs behind him to his calves; fur-trimmed trousers and heavy brown leather boots. In his near-side hand, the hand on the viewer's side, he holds a curved steel scimitar with a broad notched blade and a brown grip. In his far-side hand he holds his standard upright in front of him: a tall straight wooden pole wrapped with leather bands, taller than he is, topped by a horned ox skull with two curved horns, with a short wooden crossbar just under the skull from which hangs a ragged teal cloth banner with broad cream-white diagonal stripes and a torn lower edge. Image 2 is the approved style sheet he comes from (he is the middle figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (16:9) holding exactly 5 figures: the character once, and then his standard four times in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another and nothing touches the edge of the sheet. Every figure of him is the same boar-man at the same scale, with the same fur mantle, gold clasps, scale mail, bracers, belt, teal striped cloak, trousers and boots and the same colours as image 1, facing right in the same three-quarter side view as image 1, with the boots of every figure resting on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no smoke, no motion lines, no speed lines, no sound lines, no glow, no sparks, no blood, no text, no letters, no numbers, no labels, no frames, no borders, no extra characters.

The figures, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose): striding to the right, hunched forward, the scimitar held low in the near-side hand with its blade pointing forward, the standard held upright in the far-side hand in front of him, its skull high above his head.
Figures 2 to 5 show THE STANDARD ALONE, without him: no character, no hand, no arm in them. It is exactly the standard of figure 1 at exactly its size: the same pole with its leather bands, the same horned ox skull, the same one crossbar, the same teal banner with cream-white diagonal stripes and a torn lower edge.
2. Planted: the standard stands alone, exactly upright, the foot of its pole on the ground line, the banner hanging straight down and still, the skull's jaw shut.
3. Planted, the banner stirring: the same standard standing exactly upright in the same way, the banner's lower half lifted a little to the left in a soft wave, the skull's lower jaw hanging a little open.
4. Planted, the banner rippling: the same standard standing exactly upright in the same way, the banner blown out further to the left in two soft folds, the skull's lower jaw shut again.
5. Toppled: the same standard lying flat along the ground line, its foot to the left and its skull to the right, the pole level on the ground, the skull resting on one horn, the banner spread flat on the ground under the crossbar. The whole of it is low and long.

The standard, in every figure: one pole, one skull, one crossbar, one banner, the same length and the same colours as in figure 1. Nothing carries a mark, a sign or a letter. No blood.

One scale: the pole is exactly as long, the skull exactly as large and the banner exactly as wide in figures 2 to 5 as in figure 1.
