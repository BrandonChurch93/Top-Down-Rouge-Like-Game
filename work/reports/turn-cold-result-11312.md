# Y11312 — Fitting the inert page between death and Defeat

The normal production route can leave the old tablet HUD clipped while Defeat loads. In the final death frame, resize from 1024×768 to 852×393 before the next gate. A warm HUD does not imply a warm Defeat. With Y11297 alone, the new field and canvas were native but the old page was still drawn one-to-one, leaving Pause outside the canvas. Fitting just that inert page at scale 0.51171875, x 164, y 0 keeps it whole until the first ready result.

## Reachability

- Production Ride waits for everyBar and the current family's ride forms (src/app/game.ts:1086–1088). The former includes HUD and boss bars, not Defeat (src/ui/hud-top.ts:42–57). After death, setWindow lays the new family immediately rather than starting a live turn's forms preload (src/app/core.ts:4230). A resize immediately before the last step of the death moment therefore leaves the prior HUD on screen while the first Defeat file arrives. The test explicitly warms the destination HUD and verifies cold destination Defeat; no rejected request is needed for this red.
- In stock SSR and dev, WHOLE in src/ui/hud-top.ts:31–57 bypasses the normal everyBar fill of the page's layout cache. A cold HUD can therefore retain Revive after FALL in those environments. The cold HUD, newer inset destination and rejected HUD request are development-path evidence, not claims of a cold HUD in a normal production Ride. The warm-HUD and no-turn controls passed before and after.
- A missing form leaves the previous composition inert (base game.ts:1448–1454, 1522–1539, 546). The ordinary submission still sends that page over the current field (2155–2163, 2215). Y11297 correctly retired the turn bridge by laying the new window. The retained page, not the field or borrowed turn picture, still had coordinates in the former window.

## Repair and proof

Base cc92963b210c35e3a17351b0b626ef07694c287d, tree c1c79fa7a74bee1781b47f2fcacd2bbba9d8943d. Applied the separately sealed Y11297 dependency unchanged in fresh private scratch. This delta excludes its three files. Only src/app/game.ts changes in production (+19 lines; 279645 to 281053 bytes; ace000826133ea0aa4d930c01bb9f1f1b1ca411b to 1fff335056ccf2025ab2b7e2892e34c2da5fdfdf).

Record original page, state and window together on normal page installation for HUD, boss bar and Revive. At the ordinary non-bridge submission only, require the identical page, same ended owner, death route, stale state and a different window. Apply wholeOf to the original window inside the current system insets, on painter.root only. Restore identity in finally. No new picture, layer, wait, input path, scheduling, core, global fit or lifecycle change. No fresh owner can inherit the fit. This is not a general fix for other stale menus or result-to-result resizes.

The clock game uses a memory save with the single Revive purchase and one HP-zero fixture; the guard, prompt and FALL action are real. The synthetic host records visible Pixi container transforms at non-target renderer calls before the first await, rejecting any borrowed target sprite. Assertions cover one page over a native field, original control geometry and bounds, blocked stale placements, identity after submit, legal death countdown and result, and Main exit. The upright case uses scale 0.3837890625 at (0, 278.625); a newer inset window uses 0.39453125 at (6, 304.5). The failure case rejects only the actual HUD file request once, then blocks the real retry until release. No browser, GPU pixel, natural combat, production-build or compiler verification. Boss-bar handling shares the guard but is not separately exercised.

## Stock verification

Fresh T5768, Node 20.20.2, npm 10.8.2, Vitest 5.1.2 (expected engine warning at install). Serial Check11260 STOCK commands, identical test SHA256 806e7d3d5de1f1effc183d9aceba5227bbaa80b006352a7bd4d38fe92755cec9 for red and green. Native file and assertion membership checked; pre/post seals matched. No pending, todo, marked exceptions, retries of test commands or timeouts. Passing stderr empty.

| Selection | Exit and assertions | Native JSON bytes and SHA256 |
| --- | --- | --- |
| Y11297 alone + new test | 1, 4 failed on fit or clipping, 2 passed | 13424 38c5ca00fce5245988f6f0bd7c67482a3e045ee654c34ca5fe512c8abcfea57b |
| Same test after repair | 0, 6 passed | 2351 a8a3efa0b8a3fd62fed6587ddd4e22f4190a828217a2418c0a412a092942efa7 |
| Y11297 | 0, 5 passed | 2057 72380a266ac3095bd47f458ac9a34320b402e5257dd91d7d47e79793d85a9f8c |
| 11212 / 11211 / 11227 / 11220 / 11226 | 0, 4 + 6 + 6 + 2 + 3 passed | 6458 067b61f864a76f636639103e40e7564cdfdd5192780c511ed02d64dc8897fb27 |
| since-end / run-screens / death-moment / results-rise / revive-guard-look / forms | 0, 6 + 12 + 6 + 11 + 4 + 16 passed | 27788 56224f90433dec75520f26084fa3a305dc2aa70d175c2e7353ae76a92566362e |
