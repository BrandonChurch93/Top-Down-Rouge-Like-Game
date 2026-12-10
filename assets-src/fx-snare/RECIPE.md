# Iron Snares, the trap on the ground: a cut of the weapon's own icon, no take

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.

Written Dec 9, 2026, 7:56 AM MT (the machine's clock). NO TAKE was made for this folder: the trap is the weapon's own icon (the catalogue's picture WE4-3, game-plan/GAME-PLAN-catalogue.md l.23: "Toothed iron traps left in the rider's wake."), cut by script. The Maw of the Pit's jaws are the part beside it, `assets-src/fx-maw/`.

## What is here

- `original/Rouge lite Game - Round 3 WE4 Icons - Clean - 1672x941.png`: a byte copy of `assets-src/items/original/`'s file of the same name, sha256 `75b2ab77973ddbf216968511e2d08524b34106f1c777c27eff9681183a3ce000`. Kept bytes, never written.
- `cut.py`: cuts the trap. It reads the box, the join and the sha256 by the id `iron_snares` from `assets-src/items/recipe.json` and types none of them; it dies if the file's sha256 is another, if the box cuts paint, or if any paint stands outside the part's circle. It writes `pieces/open.png`, `pieces/index.json` (the trap's own measures) and `part.json`. Its cut is read by `assets-src/fx-maw/cut.py` too.
- `pieces/open.png` (423x393): the trap, open, no pixel repainted or scaled. `pieces/index.json`: the middle of its solid paint (the point laid on the rules' place of the snare), the farthest solid paint from it (229.0 px; the farthest paint of any strength 229.8 px), the part's radius (238.55 px: the farthest solid paint stands a rim of 0.04 of it inside it), and the trap's own pale iron and dark iron (the middle colours of its pale and of its dark grey paint: `0xd5cfc8`, `0x3d3734`), in which the painter lays the strokes of a snap.
- `part.json`: the part `fx-snare` for the pack `common`, one frame `open`; its size is the trap's circle said as the radius of the circle that springs a snare (`w_snares_trigger_radius_L`, game-plan/BALANCE-weapons.md l.603 to l.640), with the word of the closer cut (`field_zoom_start`), as the hatchet's, the glaive's and the falcon's.
- `proof/`: the sheet of the look as the game draws it, and its measures.

## PICKS of the cut

- THE IRON STANDS INSIDE THE CIRCLE THAT SPRINGS IT: its farthest solid paint stands a rim of 0.04 of the trigger's radius inside it. The snap's own radius is the burst's, laid by code (src/world/effects/snares.ts).
- ONE FRAME: the trap open. Its jaws shut at the snap by code (the picture drawn lower than it is high); a picture of a shut trap would be a take (asked of the lead with the sheet).
- The strokes' two colours are the trap's own (measured, not chosen by eye): greys, never the danger colour (game-plan/BALANCE-weapons.md l.1212).

## How to make it again

`python3 assets-src/fx-snare/cut.py` (Python 3 with numpy, Pillow, scipy), then the pack (`npm run pack`, the sheets' builder's alone to commit).

## Rev 2, Dec 9, 2026, 6:03 PM MT: the look off the list of looks that wait, the sheet made anew

The look left the list in a3439b8733e72a3da395d7fc5deef5da6c61f581 (the painter is rev 1's, not touched). The scene lists the snares on the ground now, under every body, so the sheet of the morning (the trap drawn over the bodies, the twin with the scene's stand-in ring) is not this head's picture. Rev 2 was made from the same four rides (their sha256 the same as the morning's, read by the script from the record) and stands beside rev 1, which is untouched.

- The rides: `node assets-src/fx-falcon/falcon_ride.mjs --weapon iron_snares --name snare --level <LA1.1|LA1.5> --window <wide|phoneUpright> --kept --out out/work/snare/rides`.
- The moments: `python3 assets-src/fx-snare/snare_moments.py <scan> [--skip 1581 for LA1.1 on the computer] --open`. `--open` is rev 2's: the armed step is the one on which the nearest body, a foe or the knight, stands farthest from the trap (the trap lies under the bodies; the morning's pick did not need to care). 30 of the 161 steps moved against the morning's.
- The stills, twice at the same steps, `python3 assets-src/fx-falcon/falcon_stills.py out/work/snare/moments/*.json --cell 460x340 --out out/work/snare/cells/<with|without>`: WITH on the head as it is committed (66fe4a51217da5fee0b69518ca65f65cc3a1c47d, the page's record says not dirty; the frames from the shared pack of the tree); WITHOUT on a scratch that is never committed, in which the look's own line lays nothing (one line at the head of `ironSnare`), so that no snare and no stand-in is drawn and the difference of the two is the look's paint alone.
- The sheet: `python3 assets-src/fx-snare/snare_sheet.py out/work/snare/cells --main 988badfc --out assets-src/fx-snare/proof --rev 2 --head 66fe4a51`. It breaks if the stills WITH are not of the head named and clean, or if the twin is not of a scratch.

PICKS of rev 2's sheet, each with its reason:
- THE TWIN LAYS NOTHING. A first pass made the twin with the look's name back on the list: the scene then draws its stand-in (a pale disc on the rules' circle, faint while the snare waits, plainer when it has sprung: seen by me on four cells of that pass), and the measure read that disc as the look's paint (offsets of 10 to 25 px that were the stand-in's, not the trap's). That pass is on no leaf.
- A PLACE IS CLAIMED FOR THE OPEN TRAP THAT WAITS, and for no sprung step. A snare springs because a body stands in it, and the snare lies under the bodies: a sprung trap is covered by the rules' own doing. Each sprung cell says the iron's pixels seen in its circle and its raw offset, which claims nothing.

## The one leaf for Brandon, Dec 9, 2026, 7:42 PM MT: the iron at the plan's cap, as built, beside the offer

The lead's order of 6:26 PM: "make ONE leaf by script after the Mire, the Flail and the Cathedral, no take". The offer (the iron whole outside a foe's danger mark, back at the cap inside one) is a change of the plan (game-plan/BALANCE-weapons.md l.1211) and is BUILT BY NOBODY: no file of the game draws it. The leaf's right halves are made by script from the game's own two stills of the same step.

- The rides: `node assets-src/fx-falcon/falcon_ride.mjs --weapon iron_snares --name snare --level <LA1.1|LA1.5> --window <wide|phoneUpright> --kept --dangers --out out/work/snare/rides`. `--dangers` is new: each line of the scan names every foe's danger mark of that step with the rules' own shape of it (ring, sector, capsule, circle; tell or live) and the places of the things in view (gems, coins, pickups, chests, props). The four rides are rev 2's byte for byte (sha256 b33d60a3, 2c874b57, 85b0f31e, caef8bff).
- The steps: `python3 assets-src/fx-snare/snare_offer_moments.py <scan> > out/work/snare/moments/<level>-<window>.json`, its own pick and not rev 2's: a trap that WAITS, in view, no body within 5 of the radii that spring a snare where the ride holds such a step (the nearest otherwise), the knight far, no thing on the ground and no sprung snare over it; ALONE: no danger mark's shape within 4 of the iron's radii; IN A MARK: 0.3 to 0.7 of the iron's disc inside a mark's shape, so that one trap shows both halves of the offer (where a ride holds no such step, the trap with the most iron in a mark: LA1.5 on the computer, the base form, 0.10).
- The stills, twice at the same steps: `python3 assets-src/fx-falcon/falcon_stills.py out/work/snare/moments/*.json --cell 460x340 --cases alone,mark --out out/work/snare/cells/<with|without>`: WITH on the head as committed (9cc41419534651628b078e293efde5ff6b5f0c2c, the page's record says not dirty); WITHOUT on a scratch that is never committed (one line at the head of `ironSnare` that lays nothing for a shape).
- The leaf: `python3 assets-src/fx-snare/snare_offer.py out/work/snare/cells out/work/snare/rides --main 988badfc --head 9cc41419 --out <dir>`; it writes the leaf and `snares-offer.measures.json` (here: proof/).

How the offer is made, and why it is true to what the game would draw: the scene draws the ground looks' one layer once, at floor(most x 255)/255 of its paint (0.349), so the built still is twin + share x (the layer's paint - twin). The script takes offer = twin + (built - twin) / share on the pixels where a snare's iron lies (the pack's own picture of a waiting trap laid on the rules' place of it, both sides, one pixel about; the iron's own circle of a sprung one) and outside every danger mark's rule shape, and leaves the built still everywhere else. What it cannot know: the rounding of the built still's 8 bits (a step of one in the built is a step of about three in the offer), so the offer's iron is a little coarser than the game would draw it. SEEN IN THE READ-BACK: the trap is laid OVER a foe's danger mark where the two meet (inside a mark the built iron stands at the cap against a twin that holds the mark).

What the script proves before it writes (it breaks otherwise): the stills WITH are of the head named and clean and the twins of a scratch; built and twin of a step are the same ride, step and tick; offer and built are NOT equal pixel for pixel outside a mark and ARE equal on every pixel inside a mark's shape and wherever no iron lies; the iron's strength READ BACK from the pictures themselves (the middle of the shares, pixel by pixel, of the way from the twin to the pack's own picture of the trap, on its opaque pixels not covered by a body) stands within 0.03 of the plan's most as built and within 0.08 of whole in the offer.

PICKS of the leaf, each with its reason:
- CROP 300 by 220 of the window's own pixels, then the same crop with each pixel doubled, no smoothing: true size is the claim, the doubled crop is for a reader of a sheet who is not at the screen; nothing is invented by a filter.
- THE TRAP THAT WAITS ALONE is shown: a sprung trap lies under the foe that sprang it (rev 2's finding; the scene builder's 54d82d84 lists it over the bodies and is not on this tree).
- IN A MARK the trap is HALF in it: a trap wholly in a mark is the built still pixel for pixel and shows nothing; half in shows what the offer does at a mark's edge, its seam included.
- CLEAR 4, THING 2, BODY 5, KNIGHT 10, PART 0.3 to 0.7; OPAQUE 0.98, COVERED 12, FEW 150; the two bounds 0.03 and 0.08 of the read-back are picks of the script, not measures.
