# Knight recoil: picture contract

Base: 40919ba5005996b1f85b0218f126c685e028b74e. G1 and LR69 allow the knight's paint to recoil, not his horse or steering. This is a type-only dependency, not a visible fix.

The optional final PictureBend follows cutFoot on WorldSink.picture (index 12) and add on WorldSink.shapeOf (index 11). A flash has no cutFoot. The signed height is local; the displacement is in world axes after mirroring and lean. The scene owns PictureSink.part in src/scenes/level/table.ts:128, not WorldSink. Its corresponding slot follows cutFoot at index 16. No painter, scene, data, timing, rules or stored rides changed here.

## Strict compile check

With the locked TypeScript compiler, before and after the contract edit:

```sh
node_modules/.bin/tsc --ignoreConfig --strict --noEmit --singleThreaded --target es2022 --module esnext --moduleResolution bundler --skipLibCheck --noUnusedLocals --noUnusedParameters --verbatimModuleSyntax tests/contracts/picture-bend.types.ts
```

- RED: exit 1. Missing export at line 2 (TS2305); record and argument checks at lines 12–14 failed (TS2344).
- GREEN: exit 0, no diagnostics. Four checks cover the required readonly numeric fields, both exact argument tuples including legacy optional arguments, and shapeOf remaining optional. No runtime test, skip or todo added.

## Separate startup failure

`node_modules/.bin/vitest run tests/no-clock.test.ts --maxWorkers=1 --no-file-parallelism` exited 1 before collection. At vite.config.ts:5:35: `[UNRESOLVED_IMPORT] Could not resolve './pipeline/art/boot-list.mjs' in vite.config.ts`. The initial sparse checkout did not include pipeline/art. No assertion ran; this is neither the contract RED nor test credit. No retry here. The no-clock guard and visual integration remain separate checks.
