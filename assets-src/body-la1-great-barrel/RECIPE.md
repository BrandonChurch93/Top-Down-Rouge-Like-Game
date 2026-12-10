# Recipe: THE GREAT BARREL of the stronger Powder-Badger, set on the ground, its three fuse states (EN9-3)

Kept by giants_painter (Q3B) by the lead's word of Dec 5, 2026, 5:11 AM MT: "The set barrel as a piece of the game's size with three states (three, two, one fuse lit), a sheet to me first, beside EN9-3 and on the floor of land 1 ... the barrel is yours because the body is." Every claim below is MEASURED on the files of this folder unless it says otherwise.

The picture of `original/` was generated, by the model `gpt_image_2_6_flare` (OpenAI), named in the call. Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

STATE, Dec 9, 2026, 6:03 PM MT: `part.json` STANDS (`make-part.py`): the three keys and, beside each, its dark edge, six frames, in the Powder-Badger's pack and at his scale, with no look (the barrel is no body of the rules) and no flash frame (nothing strikes it). The effects' painter lays it by the third of the tell, frame by name (`src/world/effects/great.ts`, `greatBarrel`; the lead's ruling of Dec 5, 2026, 4:07 PM MT: "THE STANDING BARREL: yours to lay from the giants painters three keys by the third of the tell, yes"); `tests/world/bodies/big/great-barrel.test.ts` holds the part to what he asks. NO PACK OF THE GAME HOLDS IT: the pack is the sheets' builder's alone, in the round the lead names, and until then the game lays a regular keg in its place and the pack's check names the part's files as missing. No edge file changed with it (`derive.py` run again on Dec 9 wrote the same bytes). A WORKING PICTURE: Brandon has not seen it.

STATE BEFORE, Dec 5, 2026, 8:28 AM MT: 3 KEYS cut from 1 kept sheet; the sheet for the lead made (`proof/`). A WORKING PICTURE: Brandon has not seen it. The dark edge and the flash are derived (`derive.py`: `edge/`, `flash/`, `marks.json`; the dark edge alone, no pale line, at the Powder-Badger's pixels a L), because tests/world/bodies/outline-guard.test.ts lets no part hold cut keys without baked outline frames. NO `part.json` stands, no pack holds it and no code lays it: that waits on the lead's word on the sheet.

## What it is in the plan and in the rules

- `game-plan/ENEMIES-bosses.md`, card Bo4, Great Barrel (stronger Bombardier): "Tell: one Landing ring of radius 3.5 L around the spot where the barrel is set; three fuse marks on its rim burn down one after another, 0.8 s each, so the rider can count"; "Wind-up, 0.8 s: it unshoulders the great barrel with both arms, sets it down and slaps the lid; then it runs away at Run"; "Strike, 0.2 s: the barrel bursts"; "Also to be drawn: the great barrel with its three fuse states."
- `game-plan/boss-cards/LA1-borderland-keep.md`, the Powder-Badger's table, the row Great Barrel (stronger form): the seven poses of the tell are the BODY's and are NOT DONE here (the stronger Badger's keys, EN9-3, come after).
- The rules: `src/sim/boss/bombardier.ts`, the attack `barrel` (a blast of the loop, not a body: "The kegs on its back, the ground keg and the great barrel ... are a picture of supply"); `kit.barrel.marks` and `markS` say how many fuse marks burn and how long each.

## Tool, model, pictures passed in

- Tool: `generate_image` of the workspace, `model: "gpt_image_2_6_flare"` named in the call, `background: "transparent"`, `aspect_ratio: "16:9"` (the tool gave 1672x941, RGBA). The file says `gpt-image-2.6-flare` in its own block of provenance.
- Passed in, in this order: (1) `passed-in/EN9-3-crop.png`, the approved figure cut off the approved sheet by the sheet's own alpha and laid on white with a margin (550x812; the paint is 502x764), by `cut-approved.py`; a crop of an approved picture, not a made one; (2) the approved sheet `references/approved/Dusk Knight - Approved - EN9 - Stronger forms of bosses A - 1672x941.png` (git blob 4fff96f75e7a391d2a109a0a008b08d56a90e137), whole.
- `passed-in/EN9-3-crop-alpha.png`: the same cut on nothing, for the proof.
- The prompt, whole: `original/prompts.json`, written by `make-prompts.py`; and under "The prompt, whole" below.

## Takes: 1 call, 1 picture (counted with the Powder-Badger's: 13 calls for this boss, 12 pictures kept, 1 refused by the tool; 25 for a boss is the lead's line, 12 a piece a tripwire, not a cap)

| File as asked | Piece | Take | Made | Model | sha256 of the tool's file | Kept, and why |
|---|---|---|---|---|---|---|
| `original/t1_barrel.png` | the great barrel set on the ground (the scale figure with it on his back; three fuses burning, two, one) | 1 | Dec 5, 2026, 7:28 to 7:29 AM MT | `gpt_image_2_6_flare`; the file says `gpt-image-2.6-flare` | `242351212301d062791e93f5e74678755690a5ba3c46219a1c0e5cd40a4c7834` | KEPT, IN USE: `fuse-3`, `fuse-2`, `fuse-1`. One factor for the sheet, 0.80556. Read well at its first take: one barrel three times, the fuses alone differing |

## The scripts, in the order they are run

1. `cut-approved.py <the approved sheet EN9>`: the approved figure off the sheet (`passed-in/`), with the flames that left their fuses.
2. `make-prompts.py`: `original/prompts.json`.
3. `cut-keys.py`: the Powder-Badger's script. The scale figure sets the sheet's factor; each key stands on its base, the middle of its base on one column. Writes `keys/` and `keys/index.json`. The keys' paint, width by height on the keys' canvas: `fuse-3` 219 by 385, `fuse-2` 219 by 371, `fuse-1` 211 by 354.
4. `first-sheet.py <window> <still> <px a L> <top strip's share> <the still in words>`: the sheet of `proof/`.
5. `derive.py`: `edge/` and `flash/` from `keys/`, and `marks.json`.
6. `make-part.py`: `part.json` from `keys.json` and `keys/index.json`; the size is read from the Powder-Badger's part.json, typed nowhere.

## PICKS

- ITS SIZE (mine): PICK: the approved sheets EN4 and EN9 are one size and draw the Badger at one scale, so EN9-3 keeps the factor the Powder-Badger's part keeps for EN4-3 (assets-src/body-la1-powder-badger/keys.json, reference.heightPx 512 for a paint 675 px tall): its paint, 764 px tall, stands 580 px tall. So the barrel stands in the game as large beside the Badger as EN9-3 shows it on his back. To undo: `reference.heightPx` of keys.json, and run cut-keys.py again.
- THE FUSES BURN DOWN LEFT TO RIGHT (mine): the card says "one after another" and names no order. A burnt fuse is a charred stub, no flame and no smoke (smoke is the effects').
- WHOLE KEYS, THE FLAMES BAKED IN (as the Badger's match): no layer flickers. A flicker is the effects' or a second key a state, NOT DONE.
- THE FOLDER'S NAME (mine): `body-la1-great-barrel`, among my bodies' folders because "the barrel is yours because the body is"; in the rules it is no body. Which pack it goes to and who lays it is the lead's.

## NOT DONE

- The pack (the sheets' builder's, in the round the lead names). The part and the code that lays it stand: `part.json` here, `src/world/effects/great.ts` the effects' painter's.
- The ring and the three fuse marks on the ground: the marks' painter's (the lead, 5:11 AM MT). The burst: the effects'.
- The barrel on the stronger Badger's back and his seven poses of the tell: with his keys (EN9-3).

## The prompt, whole

### `t1_barrel.png`

Image 1 is the character to draw, the stronger Powder-Badger: a stout, broad, heavy badger who walks upright on two short legs, hunched forward. He has grizzled grey-brown fur, a black and white striped badger face with a pink-brown nose, small orange-brown eyes and small white teeth, and he wears a brown riveted leather cap with iron bands, a dark red neckerchief, thick padded brown leather gauntlets with stitched bands on both forearms, a broad leather belt and harness, a ragged ochre-yellow leather apron that hangs from the belt to his knees, dark shaggy trousers and heavy brown leather boots. On the belt at his back hip hang a coil of pale rope and a hooked knife with a curved steel blade. Strapped upright on his back he carries ONE GREAT BARREL, as tall as his whole back and wider than his shoulders: a big bulging wooden barrel of brown staves bound by three broad riveted grey iron hoops, with one iron ring handle on its side, and a flat wooden lid from which three short twisted rope fuses stand up in a row, each in a small iron socket, each with a small orange flame at its tip. In his raised far-side paw he holds a short lit match cord, a stub of twisted rope with a small orange flame at its tip. Image 2 is the approved style sheet he comes from (he is the right-hand figure): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same soft top-left light.

Draw one wide landscape sprite sheet (16:9) holding exactly 4 figures: the character once, and then his great barrel three times, in a single horizontal row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps another and nothing touches the edge of the sheet. The boots of the character and the base of every barrel rest on the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, no smoke, no motion lines, no speed lines, no sound lines, no glow, no sparks, no explosion, no blood, no text, no letters, no numbers, no labels, no frames, no borders, no extra characters.

The figures, left to right:
1. The exact pose of image 1, copied unchanged (the reference pose): hunched forward in a wide stance, the great barrel upright on his back with its three lit fuses, the far-side paw holding the lit match cord up in front of his face, the near-side paw pressed down on the lid of a small keg that stands upright on the ground in front of him.
Figures 2 to 4 show THE GREAT BARREL ALONE, set down on the ground, without him: no character, no paw, no arm, no strap, no harness and no small keg in them. It is exactly the barrel of figure 1 at exactly its size, standing upright on its flat base on the ground line, seen from the same three-quarter side view as in figure 1, its lid and the three fuse sockets in view, its iron ring handle on the same side: the same brown staves, the same three broad riveted grey iron hoops, the same lid. The three barrels are the same barrel drawn three times, identical in shape, size, staves, hoops and handle; only the fuses differ.
2. Three fuses burning: all three rope fuses stand up from the lid at their full length, each with a small orange flame at its tip.
3. Two fuses burning: the left fuse has burnt down to nothing but a short blackened charred stub in its socket, with no flame; the middle fuse and the right fuse still stand, a little shorter than in figure 2, each with a small orange flame at its tip.
4. One fuse burning: the left fuse and the middle fuse are both short blackened charred stubs in their sockets, with no flame; the right fuse alone still burns, short now, less than half its first length, with one small orange flame at its tip.

The barrel, in figures 2 to 4: one barrel, one lid, three sockets, three fuses or their stubs, one iron ring handle; nothing else on it, beside it or under it. A flame is one small orange flame at a fuse's tip, as in image 1, with no smoke. Nothing carries a mark, a sign or a letter.

One scale: the barrel is exactly as tall and exactly as wide in figures 2 to 4 as the barrel on his back in figure 1; it is never drawn larger or smaller.
