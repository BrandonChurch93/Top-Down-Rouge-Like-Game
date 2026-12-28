# Blackwood giants — Y16864

The three paintings, clips, giant painters and game look IDs already exist. Shipping needs the **full LA2 pack from Y16857**, not just its floor: the world registers the pack’s painters by name and an omitted body can disappear. No WAITING entries or changes to spawns, rules, parts, timing or pack data here. The pack is held for size review, not cleared for main. No art approval is claimed.

## What changed

The scene dropped the Dire Wolf’s zero-based Pounce Chain lane. On a real LA2.1 ride the first impact keys were 1, 1, 1 before the change. Now the fight’s living wolf alone carries its own lane on Pounce Chain strikes, and the scene clears that field whenever it takes an item from its pool.

- `tests/scenes/level/blackwood-pounce.test.ts` runs real modules from the first step with the bed’s first seed and EveryTickRider. No clock jump, forced spawn or refill. It reads the first strike pose on each lane through SceneModel, asWorldItem, bigMomentOf and bigPoseAt. The Dire Wolf shows 1, 2, 3; the Keep’s Giant Gargoyle Hound still shows 1, 1, 1. A previously struck wolf item must be seen again with no lane, by object identity.
- Single-worker Vitest on that file and `tests/world/bodies/big/land2.test.ts`: 22 passed. Single-threaded TypeScript passed. Two serial Vite production builds in memory, same checkout with and without the patch on 1ac669f1, measured 667 JS chunks, 86,407,828 → 86,408,019 bytes (+191). Not a measurement of the finished site.

## Pack trial and sheet

Local stock packer trial using only the three existing LA2 body folders and omitting their three passed exclusions in memory. No source pixels changed. The companion `tests/world/bodies/big/blackwood-play.test.ts` belongs with the completed LA2 pack: without LA2 all three cases failed at level entry. They passed with the trial sheets. It exercises the ordinary level door, frame table and painters, substituting local file reads for network and texture stubs for the GPU. Synthetic items drive both cards through tell and strike. Each must emit body and edge frames, including all three wolf impacts, and unloading must remove the painter.

| Encounter | Part suffix | Frames including edges | Trial WebP bytes | Cards shown by prefix |
|---|---|---:|---:|---|
| LA2.1 | dire-wolf | 84 | 1,339,336 | cutin, pounce |
| LA2.2 | briar-thrall | 74 | 1,728,960 | hook, cry |
| LA2.4 | barkskin-treant | 74 | 2,597,986 | shove, slam |

The three trial WebPs total 5,666,282 bytes excluding metadata. The contact sheet below is decoded pack art, not a gameplay screenshot. For each row, read `body-la2-giant-<suffix>/<prefix>-tell-4` then `-strike-1` for both cards from the trial pack.json; for the last row use pounce-tell-4 and pounce-strike-1 through 3. Crop the indexed WebP at x, y, w, h, retain alpha, fit within 278 × 214 without enlargement and bottom-align on dark green. No baked edge, arena, effects or game-scale claim. The three wolf landings differ in head and foreleg extension; the small differences are easier to see side by side.

![Blackwood giants, decoded trial frames](Dusk%20Knight%20-%20Work%20In%20Progress%20-%20Blackwood%20giants%2016864%20-%201440x1320.png)
