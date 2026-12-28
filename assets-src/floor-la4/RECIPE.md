# Scorched Wastes ground — Y16895

This is the first playable-material pass, not an approved or judged painting. No separate LA4 run floor was found on 37a1e829: the giant study uses a reference patch and is not a floor. The approved LA4 landscape and SC4 game view informed the palette, cracked clay, thin wind combs and interrupted paving. No pixels from those images are shipped. The 172 approved hashes passed before the build.

## Recipe

Run `python assets-src/floor-la4/scorched.py` with Pillow 13.0.0 and NumPy 2.5.5, the versions used here. It writes only the 15 source PNGs in `paint/` and `part.json`. Seeds: 16895 for both generators. No paid images, GPU or remote assets.

With no fresh model calls, use the named calm-field fallback in kit/03-METHOD.md, Floors and props. Keep the ground flat (LR230). The base is a periodic ochre wash with broken grain and patches of dry clay cells, not a projection of the tilted landscape. Three wind strokes have feathered ends to keep them unlike a solid Sand Ridge. Five flagstone clusters have shallow chipped edges and uneven sand cover. Six small grit and dry-grass pictures are culled by quality and omitted at the lord ring. No tall ruin, hazard, enemy, solid prop, shadow caster or gameplay obstacle is baked into this layer.

## Handoff

The game painter is `src/world/floors/scorched.ts`. The integrating owner must include `floor-la4` with the existing **la4** pack, not replace the giant sheets. After packing, import `paintScorched` from `./scorched` in `src/world/floors/index.ts` and add `paint('la4', 'ground', 'LA4', ANY, paintScorched);` in `paintFloors()`. Do not put LA4 in the Keep’s LANDS list. No shared registry, generated pack, memory ledger, game data, simulation or stored ride changed here.

The stock packer in memory on the floor alone yielded a repeatable 768 × 768 base (148,046 WebP bytes, quality 90) and 748 × 796 detail atlas (433,922 bytes). Total 581,968 WebP bytes excluding metadata, 4,740,928 decoded bytes. These are not measurements of the combined land.

## One computer check

LA4.1 from the ordinary start, firstRun false, configured wide aspect, computer cap, bed seed 20261202, EveryTickRider and buildModules. After 60 steps, SceneModel produced an LA4 ground item at (2.59735, 0.22859), measuring 18 × 10.125 L. With the isolated stock pack held in memory, the painter emitted 94 pictures. All frame names resolved and all four layers appeared. The underlay box is not counted.

The proof is a CPU composite of that item's pictures cropped from the decoded WebPs at the pack anchors, scaled to 1440 × 810 with the camera above. It shows the ground only, not a browser or GPU capture. The sand is deliberately subdued and some repeated wind shapes remain apparent. Ordinary automatic registration and the complete scene remain for the pack owner; no device matrix, danger sweep or approval claim.

![Ground-only CPU proof](proof/Dusk%20Knight%20-%20Work%20In%20Progress%20-%20Scorched%20Wastes%20ground%2016895%20-%201440x810.jpg)
