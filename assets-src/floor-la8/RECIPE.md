# Highdawn Terrace ground · LA8

2026-12-28, Y16901, first working paint. No new image generation, prompt, model,
downloaded stock, paid take or audio. All art inputs are existing project working
paintings, from the planning record at 37a1e829. The originals below are byte
copies, not new takes. Their original creation terms are unchanged; this recipe
does not establish account, model or licence information for the planning round.

## Inputs

- Visual target only, never sampled: `references/approved/Dusk Knight - Approved - LA8 - Land 8 the heavenly land - 1672x941.png`,
  SHA-256 `3af5f5324a16895f1cddb837baab813c7f822004a6b82e2b273b6ab72bd81f59`.
- `original/pr8-5.webp` = `references/drafts/round-5/clean/Rouge lite Game - Round 5 PR8-5 - Clean - 1536x1024.webp`,
  SHA-256 `9d3fdc4057a951885f290d4e6e5bdbd58e447ee5fd9cd39ea35173259c1a7405`.
  The fallen column supplies a strip of marble and a loose birch leaf, not a new obstacle.
- `original/pr8-6.webp` = `references/drafts/round-5/clean/Rouge lite Game - Round 5 PR8-6 - Clean - 1536x1024.webp`,
  SHA-256 `3b5a26613ee9b32022176b171811b84ed67a063c12fd85331bf2dc2e69809173`.
  Split the gold arc, star and constellation. PR20-1 informs the arrangement only.

## Rebuild

From the repository root, with CPython 3.12, Pillow 13.0.0 and NumPy 2.5.5:

```sh
python -IB assets-src/floor-la8/terrace.py
```

Keep the five PNGs beside `part.json`. The packer takes them as `floor-la8/`
frames of `la8`. The painter is `paintHighdawn` in `src/world/floors/highdawn.ts`.
Shared registration and pack builds belong to the lands join.

## Paint choices

- `base.png`: 100 px/L, 10 L square. Fifty diamond slabs per repeat keep the
  approved diagonal joints but remove the painting's perspective (kit/04-LOOK.md:185).
  Index blocks by their wrapped centres. Layer warped painted grain with periodic
  blue-grey washes, quartz, mica and thin lit bevels. Seed 16901. One dense tile
  rather than a field of individual blocks; world coordinates keep it still.
- `arc.png`: unbend the lowest opaque run in each column of PR8-6 and bend the
  gilt ribbon around a 350 px radius at fourfold sampling. Anchor the quadrant
  at (4,4) to survive trim. Keep dim partial pairs offset across the field, not
  four-star compasses everywhere. The 1.31 outer scale leaves a band for the chains.
- `chain.png`, `star.png`, `leaf.png`: retain the original alpha, excluding
  adjacent art. The first cut treated transparent pixels as white backing; rejected
  for stray paint. Keep the alpha cut and the arc with the chain excluded.
  Leaves fall in small fixed drifts; graphics quality thins these, not bearings.
- `game-plan/BALANCE-feel.md:353,381` and `game-plan/boss-cards/LA8-dawnreach-terrace.md:9–11`:
  a neutral 3.5 L circle with 0.05 L stroke, cardinal 0.25 L stars and 0.50 × 0.30 L
  constellations. No attack mark, glow cycle, collision or simulated state. The
  ground contract provides only a locked living lord's centre (`item.lordRing`);
  other encounters need their own lock information to show the Compass.

One ordinary isolated 1920 × 1080 CPU view used the real painter and frame reader
with source PNG dimensions, 24 × 13.5 L at (3.5,1.5), high quality and the lord
radius setting. Six tiles covered the view, four stars lay 3.5 L from the centre.
This was not a compiled-atlas, integrated gameplay or device-matrix check.
