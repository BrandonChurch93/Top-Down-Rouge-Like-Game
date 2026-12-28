# Seated recoil: level scene

The level view can bend a painted layer while keeping its seat fixed (G1, LR69).
This is the drawing side of the contract, not a change to which layers ask for it.
It does not move the rider, change the camera, select a recoil distance or alter the flash colour.

## Drawing decisions

- Clip in the original frame, intersect the trim and split at the two signed hinge rows. Each nonempty band uses a pooled texture window. Adjacent bands share their source edge and the same displaced world edge. The affine map leaves the horizontal column unchanged and adds the world displacement slope to the vertical column, expressed through Pixi scale and skew. A left-facing sprite therefore does not reverse the direction of a hit.
- A flat shape uses the same windows. Replay keeps the four bend values, not the painter's mutable object. Lighting and the table's opacity and clipping wrappers pass the bend through. A pooled sprite loses any prior skew before reuse. A plain whole picture uses the original texture as before.
- The draw records both transformed ends of each strip in the clearance boxes. Preflight measures the full frame, including hinge extrema. A turned standing box conservatively includes both untranslated and fully translated corners; a bent standing strip uses an enclosing rectangle instead of a straight top profile.
- The existing exception for an atlas entry stored rotated in its sheet still draws that entry whole and unbent. This is distinct from a sprite's lean, which is supported. No rotated atlas entry was used in these tests.

## Development checks

The first attempt stopped at Vite configuration before collection because the sparse checkout lacked the boot-list import. The sparse projection was extended with pipeline/art and judged, without changing the configuration. The pinned install completed with a Vitest engine-range warning on Node 20.20.2.

Before implementation, the three original cases in tests/scenes/level/picture-bend.test.ts failed at line 64: one FlatPicture instead of three. After integration of the optional contract, the final command passed 59 tests in eight files, with no skips or todos:

```sh
./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism tests/scenes/level/{picture-bend,cut-foot,cut-foot-wrapped,flat-picture,dim-view,light-more,mark-edges-view}.test.ts tests/no-clock.test.ts
```

Eight of those checks are new. They inspect real LevelView sprite transforms with a synthetic trimmed texture, including both seam edges to nine decimal places, both facings, lean, vertical inversion, hinges outside the trim, part and foot clipping, mask and light geometry, dim replay after mutating the argument, pool reuse, table forwarding and clearance. These are display-list checks, not raster, performance or visual approval.

The scoped TypeScript check initially lacked the Vite ambient declarations and produced missing glob and consequent unknown-type diagnostics in transitive body sources. With those declarations included the following check passed:

```sh
./node_modules/.bin/tsc --ignoreConfig --noEmit --singleThreaded --strict --target ES2022 --module ESNext --moduleResolution bundler --lib ES2022,DOM,DOM.Iterable --types node,vite/client --noUnusedLocals --noUnusedParameters --noFallthroughCasesInSwitch --noImplicitOverride --allowJs --checkJs false --resolveJsonModule --isolatedModules --verbatimModuleSyntax --skipLibCheck src/env.d.ts src/scenes/level/{bend,body-box,measure,table,view}.ts tests/contracts/picture-bend.types.ts tests/scenes/level/picture-bend.test.ts
```

The full project, the joined rider painter and actual on-screen hits remain separate checks.
