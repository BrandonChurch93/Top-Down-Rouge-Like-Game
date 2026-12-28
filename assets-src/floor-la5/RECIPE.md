# Frostpeak Pass — first ground pass

Run `node assets-src/floor-la5/frostpeak.mjs` from the repository root with the approved LA5 PNG and `pipeline/art/lib/png.mjs` present. The recipe emits only this part's source files, not the packed sheets. No generator or network access is needed.

The source is `references/approved/Dusk Knight - Approved - LA5 - Land 5 Frostpeak Pass - 1672x941.png`, Git blob `17e3a3f81ab3e0ac19a5f89e5e4215b6b19931a3`. The manifest's `original/LA5.png` is the same blob, required inside the part for the packer's source mark. The recipe checks its SHA-256 before cutting.

## Ground plane

Use the land's colour and materials, not its tilt (kit/04-LOOK.md §4, LR230). The short diagonal of the painted paving is about half the long one. Reverse that compression on the snow and stone cuts. The cuts use coordinates on a 1429 × 804 view of LA5 and sample the native source directly.

- Scatter the snow cuts across the edges of a 1024 px periodic canvas, blending only the rims. A broad periodic shift in value gives the wind ridges; lift the isolated dark stones so the tile does not own the paving rhythm.
- Keep three patches of dark masonry, two gravel cuts and a drift separate. Preserve the snow between slabs. Flatten the cart ruts along their hand-traced centreline and feather their ends.
- Use the native field density from pipeline/art/PACK.md and the shared floor base scale. The first pass cools the reflected light with tint `#dce4ec` under the scene's lighting. Check alongside enemies and marks in the joined game before judging colour.

## Integration

`src/world/floors/frostpeak.ts` exports `paintFrostpeak` for pack `la5`, kind `ground`, look `LA5`, any form. The base is `floor-la5/base`. The rut bends and scatter are fixed to world coordinates. Quality thins small loose details, not coverage or tracks; dark paving stays out of the lord ring. No solid, collision, hazard, or standing prop is baked into the floor. Shared registration and packing belong to the lands join.
