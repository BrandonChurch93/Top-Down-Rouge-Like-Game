# Dusk Knight: held kit pictures on context return

The played page sent the land again but released Resume without resending the kit. A picture held for a ride but not drawn by the pause cannot rely on the pause to upload it.

## Join scope

Base: `trial/phase2-15803` at `1ac669f1e848b70f1469d8f3e23cd1042a5eeeaf`, tree `a4ebe4ac1025b250ff91ae056d8f2138d05fcf6c`. The fix branch is `agent/kit-restore-16489`; main was checked separately at `40919ba5005996b1f85b0218f126c685e028b74e`, not merged. Only the stage wiring in `src/app/game.ts`, the new test below and this note belong to the change.

Boot and return use the same picture sender. After WorldBoot finishes sending sheets, only its newest answer on a live page calls Kit.card again, synchronously before core.contextBack. Kit.card already walks the current held pictures; there is no new hold, load, frame, timer, draw or control change. No driven listener was added. No data, art, tests already present, thresholds or evidence changed.

## Reproduction and checks

Node 26.15.1, Vitest 5.1.2, sparse checkout with the configured replay inputs. Run from the root:

```sh
node node_modules/vitest/vitest.mjs run tests/app/kit-restore-16489.test.ts --maxWorkers=1 --no-cache
node node_modules/vitest/vitest.mjs run tests/app/kit-restore-16489.test.ts tests/app/context-lost.test.ts tests/app/world-back.test.ts --maxWorkers=1 --no-cache
```

- Red on untouched game blob `f4308b1fcfa503815792a05f8a3369509c11d8d9`: 1/1 failed at line 98. Initial send was [world, unused]; return was [world, back], expected [world, unused, back].
- Green on game blob `76e9401c19b85776876571120e5dbaf8051bda0e`: 1/1 passed alone; 15/15 passed across three files. Test SHA-256 both runs: `60c6cb1ae677579803271054caf763727380cf453f531b407aa798b53c270965`.
- The real app listener, WorldBoot and kitOf use a controlled door and fake renderer. A synthetic 264×264 run picture is never painted. The test checks no send before the answer, no extra hold, no kit or release from a superseded return or one answered after destruction, and exactly one kit resend for the live return.
- Strict TypeScript 7.0.2 no-emit check with project options and explicit roots src/env.d.ts, src/app/game.ts and the new test passed. Unrestricted sparse type-check was not clean before or after: absent unrelated fixtures (including tests/world/marks/raster) and existing diagnostics in other files. No browser, GPU count, full gate, candidate or deployment claim.

## Input checks

All 172 approved files passed the manifest before and after. The judged tree is `b346f3246e86bef04afb879f6fb166753c1e0107`; src/data tree `fc1cdd7f62a2b26ff36ad695f3d2b5d391d73689`.

- Approved manifest SHA-256: `27d66ebc0cfa541eb1887aa96bb1cbd0793250a3a270e62ad1741543d1e28178`
- Kit register SHA-256: `467d80826a3a8142ff3a73c40fca41eb88bfb4e1c89491023696d56d4a378242`
- Package lock SHA-256: `b88af435931a0ee8758056a0f7cb3e5c627cab3d298ed520b4a43ab7a784bbc1`
