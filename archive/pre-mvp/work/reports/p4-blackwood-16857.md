# Blackwood Weald — LA2 candidate, Y16857

Working art, not approval. Do not land alone: pair the three giant groups with Y16864 (`a4a3a5ed8de669cf4435a5fb2e0eda709fe79300` and its pack test), regenerate the shared tables and recover the size budget first. No WAITING change. No change to saves, collisions or the simulation.

![Upper row: 1ac669f1; lower: combined LA2 candidate. Wide left, phone upright right.](p4-blackwood-16857.webp)

The same stock level rider reaches the north wall in LA2.3 on seed 20261202. Both rows use the built game, UI on, Chromium 156 software drawing, not a painter page or an illustrated mock. The original and candidate per-window FACTS entries differ only in image SHA-256: wide tick 262, upright tick 261, 13 enemies in both. The comparison reduces the entire images, without cropping play. Reproduce on the original and candidate builds with:

```sh
SHOWCASE_BROWSER=/usr/bin/chromium node tests/world/floors/dev/game-still.mjs --level LA2.3 --windows wide,phoneUpright --in 1.2 --along 5 --out out/work/blackwood
```

The old grass marks and pale capsule give way to painted earth, fallen leaves, moss, worn stone, roots, violet flowers and a timber barrier. The crossed rail comes from the project's walls-la1 barred gate, with the same original copied for pack provenance, and the flanking stones from the Weald corner. Only a present gate draws the barrier. The ordinary red enemies in these stills are still stand-ins. No physical-device run, full-level completion or giant fight is inferred from these views.

## Inputs and registration

- From the root, `python assets-src/floor-la2/blackwood.py` uses the existing fourth-sheet helpers, the LA1 quilt helper and the Weald wall cuts to write two part manifests, their PNGs and the list of paving offsets. No approved reference pixels are packed.
- `paintFloors` registers `ground/LA2` on la2. `paintSolids` registers that pack's gate, wall and wall foot, reusing edge geometry and keeping non-edge walls separate. The floor is camera-culled in world coordinates. The integrator can retire the specific `level.ground.LA2` stand-in in parts/PARTS.json; do not retire generic wall or gate fallbacks for other lands.
- Only the three LA2 giant entries leave `passed` in pipeline/art/held.json. The five pack inputs are floor-la2 (164 frames), walls-la2 (21), body-la2-giant-barkskin-treant (74), body-la2-giant-briar-thrall (74) and body-la2-giant-dire-wolf (84). Do not list la2 without all five. There was no prior la2 pack. Preserve every other name when joining src/world/sheets/packs.json.

## Measurements and integration

On 1ac669f1 plus this change, `npm run build` succeeded: 202,152,445 B with six replays (1,230,808 B), 2,152,445 B above 200,000,000 B. Delta from 190,919,191 B: +11,233,254 B, including 11,218,222 B on disk for la2 (11,035,892 B in 13 WebPs plus pack.json). No budget increase. The decoded base is 20,845,008 B; LA2.1 with wolf 27,339,408 B, LA2.2 with thrall 29,029,968 B and LA2.4 with treant 31,862,224 B. Other levels take the base. All sheets together are 46,541,584 B. The game picture ledger reported a 291.4 MB peak against 300 MB.

The stock packer passed --check on a private projection of these five parts, byte-identical to the public LA2 files. Typecheck and plan-values --check passed. The five targeted files below excluding groups passed 32 tests, including the previously failing missing-giant coverage on the floor-only draft. Three filtered LA1 painter/ownership checks passed. Broader walls, solids and block-shadow source-art checks require omitted LA1 PNGs in this sparse checkout; rerun on the full tree.

Shared outputs are the integrator's. After joining sources in a complete asset tree, use:

```sh
npm run art
npm run art -- --check
node pipeline/art/dev/levels.mjs --write
node src/app/doorways/picture-memory.mjs
node_modules/.bin/vitest run tests/world/floors/blackwood-16857.test.ts tests/world/floors/gate-way.test.ts tests/world/floors/frames-first-load.test.ts tests/world/bodies/big/packed.test.ts tests/world/sheets/pack-sums.test.ts tests/world/sheets/groups.test.ts
npm run build
```

Review LEVELS.tsv, STAGES.tsv, the picture ledger, pack list, paired route tests and actual dist bytes before integration. Do not run the default whole pack writer against a sparse source tree.
