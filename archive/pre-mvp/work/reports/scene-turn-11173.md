# Frozen ground during a turn (LR515h)

The app keeps one opaque picture of the whole field. LevelView.turnGround supplies noninteractive ground behind it in physical pixels. The caller drops that tree before replacement or scene teardown. Drop leaves shared textures and shape contexts intact.

The scene remembers the drawn canvas size and the bound base sprite or stand-in land. It maps all four page corners through the held rectangle and the original world transform, including shake and roll. This preserves tile phase even after resize. For LA1, plain sprites repeat only floor-la1/base over its under-box without changing sheet sampling. For an actual stand-in, DRAW_TABLE.ground.parts extends that land's pattern. No actors, decals or marks are repeated. Acquisition needs no painter lookup, pack request or simulation step. Ordinary drawing adds no new per-frame allocation.

## Checks

Before implementation all three turn-ground-11173 cases failed: neither shaken bridge nor locked ring returned ground, and a fresh scene returned undefined instead of null. The unchanged tests then passed 3/3. They cover both orientations, repeated inset fits, tile positions and coverage, stand-in lands, missing base, reset, destruction and repeated drop. Existing tests passed 31/31: view 9, land-ground 7, ground-bounds 2, seam 11 and strike-shake 2. Plan values and TypeScript checks passed.

## Limits

Missing or unsupported ground, invalid geometry or a fit above the 4096-cell estimate returns null. The tests use the actual scene and painter with a substitute texture, not a rendered screen. The light layer, external dim and fading picture are not extended. Check lighting, filtering and clipped deck or decal edges on real screens in both orientations. App-level scene replacement and visual continuity remain unverified.
